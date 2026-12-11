import { handle } from "@hono/vercel";
import { Hono } from "hono";
import { httpError, httpNotFound, httpMethods } from "@/middlewares/http";
import { authBackchannelRoutes } from "@/routes/auth";

const router = new Hono();
router.onError(httpError);
router.notFound(httpNotFound);
router.use(httpMethods(router));
router.route("/auth", authBackchannelRoutes);

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const POST = handle(router);
export const OPTIONS = handle(router);
