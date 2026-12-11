import { Hono } from "hono";
import { appUrl, authUrl } from "@/utils/environment";

export const sharedRoutes = new Hono();
sharedRoutes.get("/health", (context) => context.json({ status: "ok" }));

export const metadataRoutes = new Hono();
metadataRoutes.get("/.well-known/oauth-protected-resource", (context) => {
  if (!appUrl || !authUrl)
    return context.json({ error: "metadata_not_configured" }, 503);
  return context.json({
    resource: new URL(appUrl).origin,
    authorization_servers: [new URL("/auth", authUrl).href],
    scopes_supported: ["hospitality:read", "hospitality:write"],
    bearer_methods_supported: ["header"],
  });
});
