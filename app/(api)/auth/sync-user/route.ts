import { handle } from "@hono/vercel";
import { Hono } from "hono";
import type { SessionEnv } from "@/middlewares/session";
import { http, httpError, httpNotFound, httpMethods } from "@/middlewares/http";
import { authSyncRoutes } from "@/routes/auth";

const router = new Hono<SessionEnv>();
router.use(http);
router.onError(httpError);
router.notFound(httpNotFound);
router.use(httpMethods(router));
router.route("/auth", authSyncRoutes);

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const POST = handle(router);
export const OPTIONS = handle(router);
