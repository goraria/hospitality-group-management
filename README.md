# hospitality-group-management

## Database

`database/schema.ts` exports the PostgreSQL schema for local Better Auth sessions, platform configuration, properties, room inventory, reservations, stays, operations and folios.

The initial Drizzle migration is in `database/drizzle`. Run `bun run db:migrate` to apply pending migrations to the configured Hospitality database. The migration runner also applies the `btree_gist` constraint that prevents overlapping room allocations. Use `bun run db:generate` after changing the schema.

## Application pages

The public site uses `app/(shared)`. The `/dashboard` entry checks the local Hospitality role and opens `/admin`, `/user` or `/vice`. A local `master` can access all three. The `/settings` section includes account, privacy and a connection check for each of the eight services.

Open `/demo` to fetch the eight service health checks or read your bookings after signing in. The demo starts checks on demand. Health checks go through `/external/<service>/health` and use the configured audience or the SSO health proxy.

The Hospitality API currently exposes `GET /internal/user/me`, `GET /internal/reservation`, `GET /internal/reservation/:id` and `GET /internal/property`. Reservation reads are limited to the signed-in primary guest. Property reads use live organization administration grants from SSO.

## Gorth SSO

Register a separate confidential Generic OAuth client for each environment. The local callback is `http://localhost:3037/auth/callback/gorth`. Set the homepage to the app origin, the namespace to `hospitality`, and the Commerce application to Hospitality. Enable authorization code with PKCE and refresh tokens. Publish `hospitality:read` and `hospitality:write` in SSO and allow them on the app resource and the eight selected service resources. Add a client binding for each of those nine audiences.

SSO owns organization and team membership. The existing SSO organization bridge uses the Commerce audience and checks the caller's delegated user token and live membership. The local `property_team` table maps each property to SSO teams.

The application uses Better Auth's local session and the Gorth Generic OAuth provider. Configure `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_AUTH_URL`, `NEXT_OAUTH_CLIENT_ID`, `NEXT_OAUTH_CLIENT_SECRET` and `NEXT_SESSION_SECRET` in the intended environment. Register `/auth/callback/gorth` for that app origin and `/auth/sign-out/back-channel` when configuring SSO back-channel logout.

Service audiences come from the corresponding `NEXT_OAUTH_*_AUDIENCE` variables. To debug a single service, change that value to its registered local resource and make sure the local client has the matching binding.
