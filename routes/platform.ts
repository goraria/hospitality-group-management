import { Hono } from "hono";
import { actCheckServiceHealth } from "@/controllers/service-health";
import { actForwardPlatform } from "@/controllers/platform";
import { requireAppSession, type SessionEnv } from "@/middlewares/session";

export const platformRoutes = new Hono<SessionEnv>();
platformRoutes.get("/:endpoint/health", actCheckServiceHealth);
platformRoutes.on(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"], "/:endpoint/*",
  requireAppSession(), actForwardPlatform);
