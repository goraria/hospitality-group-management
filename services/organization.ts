import "server-only";
import { z } from "@gorth-com/structure/cores/zod";
import { unwrapResponseData } from "@gorth-com/structure/utils/formatter";
import { requester } from "@gorth-com/structure/utils/requester";
import { isResourceServerOrigin } from "@gorth-com/principle/utils/formatter";
import { resolvePlatformOrigin } from "@/services/platform-service";
import { authUrl, isProduction } from "@/utils/environment";

const authorization = z.object({
  subject: z.string(),
  audience: z.string(),
  authorization_details: z.array(z.object({
    organization_id: z.uuid(), type: z.literal("commerce"), team_id: z.uuid().optional(),
    actions: z.array(z.string()),
  })).max(2000),
});

export async function listOrganizationAdminIds(token: string, subject: string) {
  const issuer = new URL(authUrl);
  const commerceOrigin = await resolvePlatformOrigin("commerce");
  if (!commerceOrigin) throw new Error("organization_not_configured");
  const audience = new URL(commerceOrigin);
  if (![issuer, audience].every((url) => isResourceServerOrigin(url, !isProduction))) throw new Error("invalid_organization_configuration");
  const { data } = await requester({
    url: new URL("/external/organization/authorization", issuer),
    method: "GET",
    headers: { Authorization: "Bearer " + token },
    timeout: 5000, redirect: "error", cache: "no-store",
  });
  const result = authorization.parse(unwrapResponseData(data, true));
  if (result.subject !== subject || result.audience !== audience.origin) throw new Error("invalid_organization_response");
  return [...new Set(result.authorization_details.filter((detail) =>
    !detail.team_id && detail.actions.includes("*")).map((detail) => detail.organization_id))];
}
