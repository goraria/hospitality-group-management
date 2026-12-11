import "server-only";
import { Hono } from "hono";
import type { Env, ErrorHandler, NotFoundHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import { methodNotAllowed } from "hono/method-not-allowed";
import { every } from "hono/combine";
import { configureHono } from "@gorth-com/principle/configs/hono";
import { ZodError } from "@gorth-com/structure/cores/zod";
import { appUrl, isProduction } from "@/utils/environment";

const policies = new Hono();
configureHono(policies, {
  development: !isProduction,
  logger: false,
  cors: false,
  csrf: { origin: (origin) => Boolean(appUrl) && origin === new URL(appUrl).origin },
  bodyLimit: { maxSize: 1024 * 1024 },
  rateLimit: false,
  compress: false,
  etag: false,
});

export const http = every(...policies.routes.map((route) => route.handler), async (context, next) => {
  await next();
  context.header("Cache-Control", "no-store");
});

export const httpError: ErrorHandler = (error, context) => {
  if (error instanceof HTTPException) return error.getResponse();
  if (error instanceof ZodError) return context.json({ error: "validation_failed", issues: error.issues }, 422);
  if (error instanceof SyntaxError) return context.json({ error: "invalid_json" }, 400);
  return context.json({ error: "internal_server_error" }, 500);
};

export const httpNotFound: NotFoundHandler = (context) => context.json({ error: "not_found" }, 404);

export function httpMethods<E extends Env>(app: Hono<E>) {
  return methodNotAllowed({ app, onMethodNotAllowed: (context, methods) =>
    context.json({ error: "method_not_allowed" }, 405, { Allow: methods.join(", ") }),
  });
}
