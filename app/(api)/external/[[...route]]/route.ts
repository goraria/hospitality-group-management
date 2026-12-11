import { handle } from "@hono/vercel";
import { Hono } from "hono";
import type { SessionEnv } from "@/middlewares/session";
import { http, httpError, httpNotFound, httpMethods } from "@/middlewares/http";
import { platformRoutes } from "@/routes/platform";

const router = new Hono<SessionEnv>();
router.use(http);
router.onError(httpError);
router.notFound(httpNotFound);
router.use(httpMethods(router));
router.route("/external", platformRoutes);

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = handle(router);
export const HEAD = handle(router);
export const POST = handle(router);
export const PUT = handle(router);
export const PATCH = handle(router);
export const DELETE = handle(router);
export const OPTIONS = handle(router);
