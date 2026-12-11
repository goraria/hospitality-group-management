import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { actBackchannelLogout, actNativeAuth, actSyncUser } from "@/controllers/auth";
import { requireAppSession, type SessionEnv } from "@/middlewares/session";

export const authRoutes = new Hono();
authRoutes.get("/", actNativeAuth);
authRoutes.post("/", actNativeAuth);
authRoutes.get("/*", actNativeAuth);
authRoutes.post("/*", actNativeAuth);

export const authSyncRoutes = new Hono<SessionEnv>();
authSyncRoutes.post("/sync-user", requireAppSession(), actSyncUser);
export const authBackchannelRoutes = new Hono();
authBackchannelRoutes.post("/sign-out/back-channel", bodyLimit({ maxSize: 32768 }), actBackchannelLogout);
