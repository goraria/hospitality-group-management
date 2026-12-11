import "server-only";
import { isResourceServerOrigin } from "@gorth-com/principle/utils/formatter";
import { unwrapResponseData } from "@gorth-com/structure/utils/formatter";
import { requester } from "@gorth-com/structure/utils/requester";
import { resolvePlatformOrigin } from "@/services/platform-service";
import type { SettingsService } from "@/utils/constant";
import { isProduction } from "@/utils/environment";

export async function checkServiceHealth(service: SettingsService) {
  try {
    const audience = await resolvePlatformOrigin(service);
    if (!audience) return "unconfigured";
    const origin = new URL(audience);
    if (!isResourceServerOrigin(origin, !isProduction)) return "unconfigured";
    const { data } = await requester({
      url: new URL("/health", origin),
      method: "GET",
      timeout: 5000,
      maxResponseBytes: 8192,
      redirect: "error",
      cache: "no-store",
    });
    const result = unwrapResponseData<{ status?: string } | null>(data, true);
    return result?.status === "ok" ? "ok" : "unavailable";
  } catch {
    return "unavailable";
  }
}
