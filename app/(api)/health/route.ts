import { handle } from "@hono/vercel";
import { Hono } from "hono";
import { sharedRoutes } from "@/routes/shared";

const router = new Hono();
router.route("/", sharedRoutes);

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = handle(router);
export const HEAD = handle(router);
