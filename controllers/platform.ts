import type { SessionContext } from "@/middlewares/session";
import { isResourceServerOrigin } from "@gorth-com/principle/utils/formatter";
import { transport } from "@gorth-com/structure/utils/transport";
import { rawReadAppCredentials } from "@/models/session";
import { isProduction } from "@/utils/environment";
import { resolvePlatformOrigin } from "@/services/platform-service";
import { healthServices } from "@/utils/service-health";

export async function actForwardPlatform(context: SessionContext) {
  const endpoint = context.req.param("endpoint");
  const service = healthServices.find((current) => current === (endpoint === "notify" ? "notification" : endpoint));
  if (!service) return context.notFound();
  const audience = await resolvePlatformOrigin(service);
  if (!audience) return context.json({ error: "service_not_configured" }, 503);

  const source = new URL(context.req.url);
  const path = source.pathname.slice(("/external/" + endpoint).length);
  // Keep the upstream path within the selected service namespace.
  if (!path.startsWith("/") || /%(?:25|2e|2f|5c)|\\/i.test(path)) return context.notFound();

  try {
    const target = new URL(audience);
    if (!isResourceServerOrigin(target, !isProduction))
      return context.json({ error: "service_not_configured" }, 503);
    target.pathname = "/" + service + path;
    target.search = source.search;
    if (service === "discovery") target.searchParams.set("application", "hospitality");

    const session = await rawReadAppCredentials(context.req.raw.headers);
    const token = session?.credentials.accessToken;
    if (!token) return context.json({ error: "provider_session_required" }, 401);

    const headers = new Headers({ Authorization: "Bearer " + token });
    for (const name of ["accept", "content-type", "if-match", "if-none-match", "idempotency-key"]) {
      const value = context.req.header(name);
      if (value) headers.set(name, value);
    }

    const method = context.req.method;
    const upstream = await transport({
      url: target, method, headers, redirect: "error", cache: "no-store", timeout: 10000,
      signal: context.req.raw.signal,
      maxResponseBytes: 2 * 1024 * 1024,
      body: method === "GET" || method === "HEAD" ? undefined : await context.req.arrayBuffer(),
    });
    const responseHeaders = new Headers({
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    for (const name of ["retry-after", "www-authenticate"]) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    const type = upstream.headers.get("content-type") ?? "";
    if (upstream.body && !/^application\/(?:json|[\w.+-]+\+json)(?:;|$)/i.test(type)) {
      await upstream.body.cancel();
      return context.json({ error: "unsupported_service_response" }, 502);
    }
    if (type && upstream.body) responseHeaders.set("Content-Type", type);
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return context.json({ error: "service_unavailable" }, 502);
  }
}
