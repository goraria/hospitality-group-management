import { handle } from "@hono/vercel";
import { Hono } from "hono";
import { metadataRoutes } from "@/routes/shared";

const router = new Hono();
router.route("/", metadataRoutes);

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = handle(router);
export const HEAD = handle(router);
