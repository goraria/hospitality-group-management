import "server-only";
import { listOAuthPlatformResources } from "@/services/platform-service";
import { APIError, betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getAuthConfig } from "@/lib/auth/config";
import { gorthProvider, validateGorthUser } from "@gorth-com/structure/modules/auth/server/gorth-provider";
import { decodeJwt } from "@gorth-com/structure/cores/jose";
import { getDatabase } from "@/database";
import { accountTable, rateLimitTable, sessionTable, userTable, verificationTable } from "@/database/auth";
import { rawGetGorthAccountByUserId } from "@/models/account";
import { rawGetUserById } from "@/models/user";
import { rawIsSsoSessionRevoked } from "@/models/revocation";
import { authConfigured, isProduction, oauthCookiePrefix, rateLimitEnabled, sessionMaxAgeSeconds } from "@/utils/environment";

function createAuth(platformResources: string[] = []) {
  const config = getAuthConfig();
  return betterAuth({
    appName: "Gorth Hospitality",
    baseURL: config.origin,
    basePath: "/auth",
    secret: config.secret,
    trustedOrigins: [config.origin],
    disabledPaths: [
      "/get-access-token",
      "/refresh-token",
      "/account-info",
      "/link-social",
      "/unlink-account",
      "/update-user",
      "/delete-user",
      "/sign-up/email",
      "/sign-in/email",
    ],
    emailAndPassword: { enabled: false },
    database: drizzleAdapter(getDatabase(), {
      provider: "pg",
      schema: { user: userTable, session: sessionTable, account: accountTable, verification: verificationTable, rateLimit: rateLimitTable },
    }),
    plugins: [
      gorthProvider(config.ssoOrigin, config.clientId, config.clientSecret, {
        resources: [...new Set([config.origin, ...platformResources])],
        scopes: ["hospitality:read", "hospitality:write"],
      }),
    ],
    user: {
      additionalFields: {
        externalUserId: { type: "string", required: true },
        username: { type: "string", required: false },
        ssoStatus: { type: "string", required: false },
      },
      validateUserInfo: validateGorthUser,
    },
    account: {
      encryptOAuthTokens: true,
      accountLinking: { enabled: false },
      additionalFields: { ssoSessionId: { type: "string", required: false, input: false, returned: false } },
    },
    session: {
      expiresIn: sessionMaxAgeSeconds,
      cookieCache: { enabled: true, maxAge: 120 },
      additionalFields: { ssoSessionId: { type: "string", required: false, input: false, returned: false } },
    },
    rateLimit: { enabled: isProduction || rateLimitEnabled, storage: "database" },
    advanced: {
      disableOriginCheck: false,
      cookiePrefix: oauthCookiePrefix,
      useSecureCookies: false,
      defaultCookieAttributes: { secure: isProduction || new URL(config.origin).protocol === "https:" },
      database: { generateId: false },
    },
    databaseHooks: {
      account: {
        create: { before: async (account) => ({
          data: { ...account, ssoSessionId: account.idToken ? readVerifiedSessionId(account.idToken) : null },
        }) },
        update: { before: async (account) => ({
          data: { ...account, ...(account.idToken ? { ssoSessionId: readVerifiedSessionId(account.idToken) } : {}) },
        }) },
      },
      session: {
        create: { before: async (session) => {
          const [user, account] = await Promise.all([
            rawGetUserById(session.userId), rawGetGorthAccountByUserId(session.userId),
          ]);
          if (!user || user.status !== "active" || user.ssoStatus !== "active" || user.deletedAt ||
            (user.bannedAt && (!user.banExpires || user.banExpires > new Date())))
            throw new APIError("FORBIDDEN");
          if (!account?.ssoSessionId || await rawIsSsoSessionRevoked({
            subject: user.externalUserId, sid: account.ssoSessionId,
            issuedAt: session.createdAt.getTime(), now: Date.now(),
          })) throw new APIError("UNAUTHORIZED");
          return { data: { ...session, ssoSessionId: account.ssoSessionId } };
        } },
      },
    },
  });
}

function readVerifiedSessionId(idToken: string) {
  // The Generic OAuth provider verifies the ID token before persisting the account.
  const { sid } = decodeJwt(idToken);
  return typeof sid === "string" && sid ? sid : null;
}

let signInInstance: { key: string; auth: ReturnType<typeof createAuth> } | undefined;
let instance: ReturnType<typeof createAuth> | undefined;

export type AuthServer = ReturnType<typeof createAuth>;

export const authServer = {
  get api() {
    return (instance ??= createAuth()).api;
  },
  async handler(request: Request) {
    if (!authConfigured)
      return Response.json({ error: "auth_unavailable" }, { status: 503 });
    const pathname = new URL(request.url).pathname.replace(/\/+$/, "");
    if (request.method === "POST" && (pathname === "/auth/sign-in/social" || pathname === "/auth/sign-in/oauth2")) {
      try {
        const resources = await listOAuthPlatformResources();
        const key = JSON.stringify(resources);
        if (signInInstance?.key !== key) signInInstance = { key, auth: createAuth(resources) };
        return signInInstance.auth.handler(request);
      } catch {
        return Response.json({ error: "platform_configuration_unavailable" }, { status: 503 });
      }
    }
    return (instance ??= createAuth()).handler(request);
  },
};
