import type { Context, MiddlewareHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import { readRequestIdentity } from "@/lib/auth/dal";
import { assertSameOrigin } from "@/lib/auth/config";

type SessionVariables = { identity: NonNullable<Awaited<ReturnType<typeof readRequestIdentity>>> };
export type SessionEnv = { Variables: SessionVariables };
export type SessionContext = Context<SessionEnv>;

export function requireAppSession(): MiddlewareHandler<SessionEnv> {
  return async (context, next) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(context.req.method)) {
      try {
        assertSameOrigin(context.req.raw);
      } catch {
        return context.json({ error: "forbidden_origin" }, 403);
      }
    }
    const identity = await readRequestIdentity(context.req.raw.headers);
    if (!identity) throw new HTTPException(401, { res: Response.json({ error: "unauthorized" }, { status: 401 }) });
    context.set("identity", identity);
    await next();
  };
}
