import "server-only";
import { isResourceServerOrigin } from "@gorth-com/principle/utils/formatter";
import {
  AuthError,
  assertMutationOrigin,
} from "@gorth-com/structure/modules/auth/server";
import {
  appUrl,
  authConfigured,
  authUrl,
  oauthClientId,
  oauthClientSecret,
  sessionSecret,
  isProduction,
} from "@/utils/environment";

export function getAuthConfig() {
  if (!authConfigured) throw new AuthError("invalid_configuration");
  function origin(value: string) {
    const url = URL.parse(value);
    if (!url || !isResourceServerOrigin(url, !isProduction))
      throw new AuthError("invalid_configuration");
    return url.origin;
  }
  const appOrigin = origin(appUrl),
    ssoOrigin = origin(authUrl);
  return {
    origin: appOrigin,
    ssoOrigin,
    issuer: ssoOrigin + "/auth",
    clientId: oauthClientId,
    clientSecret: oauthClientSecret,
    secret: sessionSecret,
    redirectUri: appOrigin + "/auth/callback/gorth",
  };
}
export function assertSameOrigin(request: Request) {
  assertMutationOrigin(request.headers, [getAuthConfig().origin]);
}
