export const databaseUrl = process.env.DATABASE_URL ?? ""
export const pgPoolMax = process.env.PG_POOL_MAX ?? "5"
export const oauthCookiePrefix = process.env.NEXT_OAUTH_COOKIE_PREFIX ?? "gorth"
export const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ""
export const authUrl = process.env.NEXT_PUBLIC_AUTH_URL ?? ""
export const oauthClientId = process.env.NEXT_OAUTH_CLIENT_ID ?? ""
export const oauthClientSecret = process.env.NEXT_OAUTH_CLIENT_SECRET ?? ""
export const sessionSecret = process.env.NEXT_SESSION_SECRET ?? ""
export const sessionMaxAgeSeconds = Number(process.env.NEXT_SESSION_MAX_AGE_SECONDS ?? 2592000)
export const rateLimitEnabled = process.env.RATE_LIMIT_ENABLED === "true"
export const isProduction = process.env.NODE_ENV === "production"
export const authConfigured = Boolean(
  appUrl && authUrl && oauthClientId && oauthClientSecret &&
  new TextEncoder().encode(sessionSecret).length >= 32 &&
  oauthCookiePrefix === "gorth" &&
  Number.isSafeInteger(sessionMaxAgeSeconds) &&
  sessionMaxAgeSeconds >= 120 && sessionMaxAgeSeconds <= 2592000
)


export const vercelTelemetryEnabled =
  process.env.VERCEL === "1" &&
  !process.env.OTEL_EXPORTER_OTLP_ENDPOINT &&
  !process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT &&
  !process.env.OTEL_EXPORTER_OTLP_HEADERS &&
  !process.env.OTEL_EXPORTER_OTLP_TRACES_HEADERS
