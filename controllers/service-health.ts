import type { Context } from "hono";
import { isResourceServerOrigin } from "@gorth-com/principle/utils/formatter";
import { transport } from "@gorth-com/structure/utils/transport";
import { readResponseBody } from "@gorth-com/structure/utils/formatter";
import { platformServiceKey, resolvePlatformResource } from "@/services/platform-service";
import { healthServices, serviceHealthPath } from "@/utils/service-health";
import { authUrl, isProduction } from "@/utils/environment";

export async function actCheckServiceHealth(context: Context) {
  const endpoint = context.req.param("endpoint");
  const service = healthServices.find((current) => current === (endpoint === "notify" ? "notification" : endpoint));
  if (!service) return context.notFound();

  try {
    const resource = await resolvePlatformResource(service);
    if (resource === null || (resource && resource.key !== platformServiceKey(service))) return context.notFound();
    const audience = resource?.origin;
    const base = new URL(audience || authUrl);
    if (!isResourceServerOrigin(base, !isProduction))
      return context.json({ error: "service_health_not_configured" }, 503);
    const target = new URL(audience ? "/health" : serviceHealthPath(service), base);
    const response = await transport({
      url: target,
      method: "GET",
      timeout: audience ? 5_000 : 12_000,
      signal: context.req.raw.signal,
      redirect: "manual",
      maxResponseBytes: 64 * 1024,
      cache: "no-store",
    });
    const { status } = response;
    const noBody = [204, 205, 304].includes(status);
    const data = await readResponseBody(response, "content-type");
    const body = noBody ? null : data instanceof Blob ? await data.text() : data;
    return Response.json({ source: audience ? "app" : "sso", status, body }, {
      status: noBody ? 200 : status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return context.json({ error: "service_health_unreachable" }, 502);
  }
}
