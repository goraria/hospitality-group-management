import type { Context } from "hono";
import type { SessionContext } from "@/middlewares/session";
import { AuthError } from "@gorth-com/structure/modules/auth/server";
import { rawEndSsoSessions, rawVerifyBackchannelLogoutToken } from "@/models/revocation";
import { rawSyncUserProfile } from "@/models/user";
import { rawReadAppCredentials } from "@/models/session";
import { authServer } from "@/lib/auth/server";
import { authConfigured } from "@/utils/environment";

export async function actBackchannelLogout(context: Context) {
  context.header("Cache-Control", "no-store");
  if (!authConfigured) return context.json({ error: "auth_unavailable" }, 503);
  const type = context.req.header("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/x-www-form-urlencoded")
    return context.json({ error: "invalid_request" }, 415);
  const [token, duplicate] = new URLSearchParams(await context.req.text()).getAll("logout_token");
  if (!token || duplicate !== undefined) return context.json({ error: "invalid_request" }, 400);
  try {
    await rawEndSsoSessions(await rawVerifyBackchannelLogoutToken(token));
    return context.body(null, 200);
  } catch (error) {
    const invalid = error instanceof AuthError && !["unavailable", "invalid_configuration"].includes(error.code);
    return invalid
      ? context.json({ error: "invalid_logout_token" }, 400)
      : context.json({ error: "auth_unavailable" }, 503);
  }
}

export async function actSyncUser(context: SessionContext) {
  const identity = context.get("identity");
  try {
    const session = await rawReadAppCredentials(context.req.raw.headers, true);
    if (!session?.profile) return context.json({ error: "provider_session_required" }, 401);
    return context.json({ data: await rawSyncUserProfile(identity.id, session.profile) });
  } catch {
    return context.json({ error: "profile_unavailable" }, 503);
  }
}

export function actNativeAuth(context: Context) {
  return authServer.handler(context.req.raw);
}
