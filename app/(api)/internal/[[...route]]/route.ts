import { handle } from "@hono/vercel";
import { Hono } from "hono";
import type { SessionEnv } from "@/middlewares/session";
import { http, httpError, httpNotFound, httpMethods } from "@/middlewares/http";
import { hospitalityRoutes } from "@/routes/hospitality";
import { sharedRoutes } from "@/routes/shared";

const router = new Hono<SessionEnv>();
router.use(http);
router.onError(httpError);
router.notFound(httpNotFound);
router.use(httpMethods(router));
router.route("/internal", hospitalityRoutes);
router.route("/internal", sharedRoutes);

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = handle(router);
export const HEAD = handle(router);
export const OPTIONS = handle(router);
