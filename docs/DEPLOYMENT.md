# Deployment — Wearly

Production stack: Vercel (web + API) + Supabase (Postgres) + EAS (Android preview). No Docker. Mobile talks directly to the API host; web proxies `/api/*` to it so the Better Auth session cookie stays on the web origin (no custom domain required).

## 0. Prerequisites

Accounts: GitHub, Vercel, Supabase, Expo, Resend. Local: Bun 1.3.14, Node >=22, `bunx eas-cli`, `bunx vercel`. Branch: latest work is on `dev`; merge `dev` → `main` first or explicitly deploy `dev`.

Secrets to prepare: Supabase session pooler URI (port 5432), fresh `BETTER_AUTH_SECRET` (`openssl rand -base64 32`), `RESEND_API_KEY`, `EMAIL_FROM`, optional Google/Facebook OAuth IDs, `ADMIN_EMAIL`/`ADMIN_PASSWORD` (seed only).

## 1. Supabase

1. Create the project (or reuse). Copy the **Session pooler** URI, port `5432`, append `?sslmode=require`.
   - Use the **pooler** host (`*.pooler.supabase.com`), not the direct `db.<ref>.supabase.co` host. Serverless outbound networks are often IPv4-only; the direct host resolves to IPv6 and fails with `ENETUNREACH ... :5432` (`cause: connect ENETUNREACH 2406:...`). The pooler is IPv4-capable.
   - `packages/db/src/client.ts` also sets `dns.setDefaultResultOrder("ipv4first")` so hosts publishing both A and AAAA records are dialled over IPv4.
2. Apply migrations before the first API deploy:
   ```bash
   DATABASE_URL='postgresql://...:5432/postgres?sslmode=require' \
     bun run --cwd packages/db db:migrate
   ```
3. Verify tables: `user`, `session`, `account`, `verification`, `admin_invites`.
4. Enable PITR/backups.

## 2. Vercel — API

Project: root directory = `apps/api`, enable "include files outside root", **Framework Preset = NestJS** (also pinned as `"framework": "nestjs"` in `apps/api/vercel.json`). Install: `cd ../.. && bun install --frozen-lockfile`. Build: `cd ../.. && bun run build --filter=@wearly/api...` (builds `@wearly/db` and `@wearly/shared` first, which the API imports from their `dist`). Node 26.x (pinned via `engines.node` in the repo-root `package.json`; in a monorepo Vercel resolves `engines` from the **root** `package.json`, not `apps/api`'s).

Vercel's NestJS preset compiles `apps/api/src/main.ts` into a **single Function** and routes every request to it; NestJS's own router (global prefix `api`) matches the path. That is why `src/main.ts` must import and call `NestFactory` from `@nestjs/core` itself — the preset detects the entrypoint by that import. Do not add a catch-all rewrite (`/(.*)` → `/api`): it rewrites the path the Function receives, so every route 404s. No Output Directory is involved.

Do not select the **Other** preset here: it expects a static output (`public` or `.`) and fails with `Error: [STATIC_BUILD_NO_OUT_DIR] No Output Directory named "public" found after the Build completed`, while the NestJS preset failed with `[BUILD_FAILED] No entrypoint found which imports nestjs` only because `main.ts` did not import `@nestjs/core` directly.

Env vars (Production):
- `NODE_ENV=production`
- `DATABASE_URL` = Supabase session pooler URI
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (image uploads; server-only)
- Create a public Storage bucket named `listing-photos` (10 MB limit, image/* MIME types)
- `BETTER_AUTH_SECRET` = fresh 32-byte secret
- `BETTER_AUTH_URL` = `https://<web>.vercel.app`
- `WEB_ORIGIN` = `https://<web>.vercel.app`
- `RESEND_API_KEY`, `EMAIL_FROM`, optional `RESEND_REPLY_TO`
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` if Google is used
- `FACEBOOK_CLIENT_ID` / `FACEBOOK_CLIENT_SECRET` optional
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` for seeding only

Notes: `BETTER_AUTH_URL` points at the web origin because browser auth traffic is proxied through Vercel. `WEB_ORIGIN` drives CORS, trusted origins and invite links. Remove `ADMIN_PASSWORD` after seeding. Health check: `/api/health`. Vercel Hobby caps function duration at 10s — watch for `FUNCTION_INVOCATION_TIMEOUT` on cold starts.

**Region and runtime:** `apps/api/vercel.json` pins `"regions": ["bom1"]` (Mumbai) so the function runs in the same city as the Supabase session pooler (`aws-0-ap-south-1`). Without it Vercel defaults to `iad1` (Washington DC), which adds two transatlantic hops per request (~500–700 ms on `/api/listings/public`). Hobby allows a single region; Pro can add more.

**Latency profile (observed):** a cold function instance takes ~3.5s for its first response; warm public listing, detail, discover, session and health requests settle around 120–230ms. That gap is Vercel scale-to-zero, not a slow query or a client bug. The API already caches `GET /api/listings/public` and `GET /api/listings/:id` at the edge and the mobile client keeps browsing feeds fresh for 60s, so repeat views do not depend on a cold start. To remove the first-open spike, keep one instance warm with an uptime monitor or the existing scheduled notifications tick; Vercel Hobby's own cron is once-a-day and cannot do this. Compare `/api/health` before blaming an endpoint: if health is also slow, the function was cold; if health is fast and one endpoint is slow, the problem is in that handler or its query.

Do **not** set a `functions.<path>.runtime` — the NestJS preset builds `src/main.ts` on the officially supported Node.js runtime, and the Vercel project setting decides the version. If a runtime is ever required (a community runtime, not Node), the value must be a package plus a **full** semver version, e.g. `"@vercel/node@31.0.2"`. A range such as `"@vercel/node@5"` fails the build with `invalid_function_runtime: Function Runtimes must have a valid version, for example now-php@1.0.0`, because Vercel validates the part after the last `@` with strict semver.

**Node.js version:** pinned with `"engines": { "node": "26.x" }` in the **repo-root** `package.json`. In a monorepo Vercel reads `engines` from the root `package.json` even when the project's Root Directory is `apps/api`, and only major versions exist on Vercel (`22.x`/`24.x`/`26.x`, 26.x is the default). A floor like `">=22"` is **not** a pin — Vercel resolves it to the latest matching major, so the app silently moves to each new Node LTS.

## 3. Vercel — Web

Project: root directory `apps/web`, enable "include files outside root". Install: `cd ../.. && bun install --frozen-lockfile`. Build: `cd ../.. && bun run build --filter=@wearly/web...`. Output `.next`, Node 26.x.

Env vars (Production):
- `NEXT_PUBLIC_API_URL` = `https://<web>.vercel.app` (the web origin, NOT the API URL)
- `API_PROXY_URL` = `https://<api>.vercel.app`

Why: the browser auth client calls `/api/*` on the web origin; the rewrite forwards to the API host; the cookie is set on the Vercel host, so `hasSessionCookie()` and the `/admin` gate work without a custom domain. Local dev is unaffected (`API_PROXY_URL` unset, `NEXT_PUBLIC_API_URL=http://localhost:4000`).

`apps/web/vercel.json` also rewrites `/api/:path*` to the production API. Vercel applies `vercel.json` routes before Next.js routes, so this is the authoritative production proxy: it is committed with the code and cannot be silently dropped by a missing/misspelled `API_PROXY_URL` at build time. `next.config.ts` keeps the env-driven rewrite for previews. Current production: web `https://wearly-beige.vercel.app`, API `https://wearly-xni7.vercel.app`.

## 4. Seed the super admin

Fix the seed imports first (`apps/api/scripts/seed-super-admin.ts`), then run locally with the production `DATABASE_URL`:

```bash
DATABASE_URL='postgresql://...:5432/postgres?sslmode=require' \
  bun run --cwd apps/api db:seed:super-admin
```

Log in once, rotate `ADMIN_PASSWORD`, then remove it from the Vercel API project.

## 5. Android preview (EAS)

1. `cd apps/mobile && bunx eas-cli login`
2. `.easignore`/`.gitignore` exclude `.env`, so set EAS env vars directly:
   ```bash
   bunx eas-cli env:set --environment preview \
     --name EXPO_PUBLIC_API_URL \
     --value https://<api>.vercel.app --visibility plaintext
   bunx eas-cli env:set --environment preview \
     --name EXPO_PUBLIC_GOOGLE_CLIENT_ID \
     --value <google web client id> --visibility plaintext
   ```
3. `bunx eas-cli build --platform android --profile preview` (APK, internal distribution).
4. For Google sign-in to work in the preview: register the EAS-managed keystore SHA-1 (from `bunx eas-cli credentials`) on the Google Cloud Android OAuth client for `com.parthpatel25.wearly`. The debug SHA-1 in the docs does not cover EAS builds.
5. `EXPO_PUBLIC_*` is baked at build time; changing the API URL requires a rebuild. No `expo-updates` config exists, so no OTA updates. Uninstall the old app before installing the preview APK (different signing key).

Mobile talks directly to the API host (not through the web proxy); native has no same-origin requirement and stores the session in SecureStore. Redeploy the API before building a preview: `EXPO_PUBLIC_*` is baked into the APK, and a stale API deployment surfaces as 404s on newer routes.

## 6. Verification

- [ ] `GET https://<api>.vercel.app/api/health` → 200
- [ ] `GET https://<web>.vercel.app/api/health` → 200 (via rewrite)
- [ ] `GET https://<web>.vercel.app/api/auth/get-session` → 200 JSON (`null` when signed out)
- [ ] Web sign-up → OTP email → verify → session cookie on the Vercel host
- [ ] `/admin` loads after sign-in, redirects to `/sign-in` when signed out
- [ ] Admin invite create/accept works; invite links use the web origin
- [ ] Android preview: sign-up/sign-in, session survives app restart
- [ ] No CORS/cookie/DB errors in Vercel logs
- [ ] Supabase tables populated

### `/api/*` returns 404 on the web origin

`x-matched-path: /404` and `content-type: text/html` mean the request never
reached the API: Next.js served its own 404 page. Check, in order:

1. `apps/web/vercel.json` exists and its rewrite destination is the current API host (committed, so a redeploy picks it up).
2. `API_PROXY_URL` is set in **this** project (`<web>`, not `<api>`) under the **Production** environment, with no trailing slash. Env changes only apply to a *new* deployment, and the 404 page is a static file from the previous build (`last-modified` shows the build time).
3. The deployment currently aliased to the domain is the new one: the 404's `etag`/`last-modified` must change after a redeploy.

If the API answers `403 {"code":"INVALID_ORIGIN"}` instead of 404, the proxy
works but the API does not trust the web origin: set `BETTER_AUTH_URL` and
`WEB_ORIGIN` to the web origin on the API project and redeploy it.

If the proxied `Set-Cookie` misbehaves, the fallback is a custom domain later (`app.example.com` + `api.example.com`) with Better Auth `crossSubDomainCookies`, or serving the API inside the Vercel project.

## 7. Operations

- Apply DB migrations before each API deploy; never `db:push` in production.
- Keep the API and web Vercel projects' env in sync with the deployed web URL.
- Rotating `BETTER_AUTH_SECRET` invalidates all sessions; use `BETTER_AUTH_SECRETS` for rollover.
- Rollback: Vercel instant rollback. DB migrations are forward-only — back up first.
- Monitor `/api/health` externally.
