import "server-only";
import { transport } from "@gorth-com/structure/utils/transport";
import type { IdentityCacheInput } from "@gorth-com/structure/modules/auth/server";
import { createSsoUserInfoCache } from "@gorth-com/structure/modules/auth/server/sso-userinfo";
import { authUrl } from "@/utils/environment";
import { oauthUserInfoSchema, type OAuthUserInfo } from "@gorth-com/structure/modules/auth/server";

const profiles = createSsoUserInfoCache<OAuthUserInfo>({
  authUrl,
  async loadProfile(url, accessToken) {
    const response = await transport({
      url,
      method: "GET",
      headers: { Authorization: "Bearer " + accessToken, Accept: "application/json" },
      redirect: "error",
      cache: "no-store",
      timeout: 10_000,
      maxResponseBytes: 64 * 1024,
    });
    return { status: response.status, data: response.ok ? await response.json() : null };
  },
  parse: (value) => oauthUserInfoSchema.parse(value),
  allowed: (profile) => !profile.status || profile.status === "active",
});

export async function rawGetSsoUserInfo(
  accessToken: string,
  options: IdentityCacheInput = {},
): Promise<OAuthUserInfo> {
  return await profiles.get(accessToken, options);
}
