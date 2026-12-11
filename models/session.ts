import "server-only";
import { getSessionCookie } from "better-auth/cookies";
import { and, eq, gt } from "drizzle-orm";
import { AuthError, assertTokenContinuity } from "@gorth-com/structure/modules/auth/server";
import { logAuthFailure } from "@gorth-com/structure/modules/auth/server/diagnostics";
import { requestToResourceInput, verifyAccessTokenRequest } from "better-auth/oauth2";
import { authServer } from "@/lib/auth/server";
import { getAuthConfig } from "@/lib/auth/config";
import { getDatabase } from "@/database";
import { sessionTable } from "@/database/auth";
import { rawGetGorthAccountByUserId } from "@/models/account";
import { rawGetUserById, rawMarkUserSynced } from "@/models/user";
import { rawIsSsoSessionRevoked } from "@/models/revocation";
import { rawGetSsoUserInfo } from "@/services/sso-userinfo";
import { authConfigured, oauthCookiePrefix } from "@/utils/environment";

export async function rawReadAppIdentity(incoming: Headers) {
  if (!authConfigured || !getSessionCookie(incoming, { cookiePrefix: oauthCookiePrefix }))
    return null;
  let stage = "native-session";
  try {
    const session = await authServer.api.getSession({
      headers: incoming,
      query: { disableCookieCache: true },
    });
    if (!session) return null;
    stage = "local-user";
    const [user, sid] = await Promise.all([
      rawGetUserById(session.user.id),
      rawGetSessionSsoId(session.session.id, session.user.id),
    ]);
    if (!user || user.ssoStatus !== "active" || user.status !== "active" || user.deletedAt ||
      (user.bannedAt && (!user.banExpires || user.banExpires > new Date())) || !sid)
      return null;
    const identity = {
      id: session.session.id,
      user,
      subject: user.externalUserId,
      sid,
      createdAt: session.session.createdAt.getTime(),
      expiresAt: session.session.expiresAt.getTime(),
    };
    stage = "revocation";
    if (await isRevoked(identity)) return null;
    return identity;
  } catch (error) {
    logAuthFailure(error, stage);
    throw error;
  }
}

async function isRevoked(identity: { subject: string; sid: string; createdAt: number }) {
  return rawIsSsoSessionRevoked({
    subject: identity.subject, sid: identity.sid, issuedAt: identity.createdAt, now: Date.now(),
  });
}

export async function rawReadAppCredentials(incoming: Headers, fresh = false) {
  const identity = await rawReadAppIdentity(incoming);
  if (!identity) return null;
  let stage = "provider-account";
  try {
    const account = await rawGetGorthAccountByUserId(identity.user.id);
    if (!account) return null;
    const config = getAuthConfig();
    stage = "provider-token";
    const token = await authServer.api.getAccessToken({
      headers: incoming,
      body: { accountId: account.id },
    });
    stage = "access-token-verification";
    const input = requestToResourceInput(new Request(config.origin + "/auth"));
    input.authorizationHeader = "Bearer " + token.accessToken;
    const claims = await verifyAccessTokenRequest(
      input,
      {
        jwksUrl: new URL("/auth/jwks", config.ssoOrigin).href,
        verifyOptions: {
          issuer: config.issuer,
          audience: config.origin,
          typ: "at+jwt",
          algorithms: ["RS256", "ES256", "EdDSA"],
          requiredClaims: ["iss", "aud", "sub", "iat", "exp"],
        },
      },
    );
    assertTokenContinuity(claims, identity);
    let profile;
    if (fresh || identity.user.syncedAt.getTime() <= Date.now() - 120_000) {
      stage = "sso-userinfo";
      profile = await rawGetSsoUserInfo(token.accessToken, { fresh: true });
      if (profile.sub !== identity.subject) throw new AuthError("rejected");
    }
    stage = "session-fence";
    if (await rawGetSessionSsoId(identity.id, identity.user.id) !== identity.sid ||
      await isRevoked(identity)) return null;
    if (profile) await rawMarkUserSynced(identity.user.id);
    return { ...identity, profile, credentials: { accessToken: token.accessToken } };
  } catch (error) {
    logAuthFailure(error, stage);
    throw error;
  }
}

async function rawGetSessionSsoId(id: string, userId: string) {
  const [session] = await getDatabase().select({ sid: sessionTable.ssoSessionId }).from(sessionTable)
    .where(and(eq(sessionTable.id, id), eq(sessionTable.userId, userId), gt(sessionTable.expiresAt, new Date()))).limit(1);
  return session?.sid;
}
