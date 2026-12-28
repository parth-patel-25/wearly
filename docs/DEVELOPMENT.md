# Development

Install the monorepo and run the three Wearly apps locally.

[`DEPLOYMENT.md`](DEPLOYMENT.md) covers production (Vercel + Supabase + EAS);
this file is the local loop only.

## What runs

| App | Port | Dev command | Entry point |
| --- | --- | --- | --- |
| Web (Next.js) | `3000` | `bun run dev --filter=@wearly/web` | `apps/web` |
| API (NestJS) | `4000` | `bun run dev --filter=@wearly/api` | `apps/api` |
| Mobile (Expo) | Metro `8081` | `bun run dev --filter=@wearly/mobile` | `apps/mobile` |

The API is mounted under `/api`, so the health probe is
`http://localhost:4000/api/health` and Better Auth lives at
`http://localhost:4000/api/auth/*`.

Turbo builds the workspace packages (`packages/*`) before any app starts, so
`@wearly/shared`, `@wearly/db` and the design system are already compiled when
the dev servers boot.

## Prerequisites

| Tool | Version | Why |
| --- | --- | --- |
| [Bun](https://bun.sh) | `1.3.14` (pinned in `packageManager`) | installs and runs every script |
| Node | `26.x` (`engines.node`) | runs Next, Nest and Expo |
| Git | any recent | repo access |
| Postgres | 17 | auth, listings, rentals (local Docker or Supabase) |
| Android Studio | SDK Platform 36 (Expo SDK 57 target), Build Tools, emulator | native Android builds |
| JDK | 17 (Temurin) | Gradle |
| Xcode + CocoaPods | latest, macOS only | native iOS builds |

Check the basics:

```bash
bun --version    # 1.3.14
node --version   # v26.x
java -version    # 17
adb version
```

`bun x expo-doctor` inside `apps/mobile` reports missing SDK, JDK or config.

## 1. Install dependencies

From the repo root:

```bash
bun install
cp .env.example .env
```

The root `.env` is shared by the API and the database tooling. The defaults in
`.env.example` are enough to boot; the values that matter first are:

| Variable | Local value | Notes |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:54322/postgres` | local Postgres, or a Supabase session-pooler URL |
| `BETTER_AUTH_SECRET` | any long random string | generate with `bunx @better-auth/cli secret` |
| `BETTER_AUTH_URL` | `http://localhost:4000` | must match the API origin |
| `WEB_ORIGIN` | `http://localhost:3000` | CORS + trusted origin |
| `PORT` | `4000` | API port |

Everything else (Supabase Storage, Resend, OAuth, notifications, admin seed)
is optional. `docs/auth-and-database.md` is the decision record; the comments
in `.env.example` describe each block.

### Database

Any PostgreSQL 17 instance works. The default `DATABASE_URL` points at
`localhost:54322`, which matches a local container:

```bash
docker run -d --name wearly-pg -p 54322:5432 \
  -e POSTGRES_PASSWORD=postgres postgres:17-alpine
```

Then apply the committed Drizzle migrations — a fresh database needs nothing
else:

```bash
bun run --cwd packages/db db:migrate
```

After editing a schema file in `packages/db/src/schema`:

```bash
bun run --cwd packages/db db:generate   # writes a reviewable SQL file
bun run --cwd packages/db db:migrate    # applies it
bun run --cwd packages/db db:studio     # optional browser
```

Without `DATABASE_URL` the API still boots — the connection is opened lazily —
but auth, listings and rentals fail at query time.

Optionally seed the first admin:

```bash
# set ADMIN_EMAIL and ADMIN_PASSWORD in .env first
bun run --cwd apps/api db:seed:super-admin
```

### Mobile environment

Expo reads **`apps/mobile/.env`**, not the root file. These are inlined into the
bundle at build time:

```bash
cat > apps/mobile/.env <<'EOF'
EXPO_PUBLIC_API_URL=http://localhost:4000
EXPO_PUBLIC_GOOGLE_CLIENT_ID=
EXPO_PUBLIC_SUPPORT_EMAIL=
EXPO_PUBLIC_PRIVACY_URL=
EXPO_PUBLIC_TERMS_URL=
EOF
```

`EXPO_PUBLIC_GOOGLE_CLIENT_ID` must equal `GOOGLE_CLIENT_ID` in the root `.env`,
otherwise native Google sign-in fails the token audience check. Changing any
`EXPO_PUBLIC_*` value requires restarting Metro (or rebuilding the native app);
it is not read at runtime.

## 2. Run the dev servers

All three apps at once:

```bash
bun run dev
```

The mobile task needs a connected device or a running emulator. Without one,
run just the web and API tasks:

```bash
bun run dev --filter=@wearly/web --filter=@wearly/api
```

One app at a time:

```bash
bun run dev --filter=@wearly/web
bun run dev --filter=@wearly/api
bun run dev --filter=@wearly/mobile
```

Then:

- Web — <http://localhost:3000> (the marketing landing page is at `/`; the
  design-system showcase is at `/design-system`)
- API — <http://localhost:4000/api/health>
- Mobile — `expo run:android` compiles the native app, installs it on the
  connected device/emulator, and starts Metro on `8081`

The mobile dev script is `expo run:android`, not `expo start`: the first run
compiles native code and can take several minutes, and later JS-only edits
reload through Metro. On macOS, the iOS equivalent is:

```bash
bun run --cwd apps/mobile ios   # expo run:ios
```

If the native app is already installed and you only need Metro, use:

```bash
bun run --cwd apps/mobile start   # expo start
```

## 3. Mobile on a device

The phone's `localhost` is the phone, not this machine. The dev script runs
`scripts/adb-reverse.mjs`, which forwards the API port over USB:

```bash
adb reverse tcp:4000 tcp:4000
```

That tunnel is dropped on every reconnect, `adb kill-server` or device reboot —
which is why the dev script re-runs it. The Android emulator needs it too,
because the bundled URL is `localhost`, not `10.0.2.2`. The iOS simulator
shares the host network and needs nothing.

If you are testing **without USB**, point the app at the LAN address and
rebuild (the URL is baked in):

```bash
# apps/mobile/.env
EXPO_PUBLIC_API_URL=http://192.168.x.x:4000
```

`android/` and `ios/` are gitignored and generated on demand. If the native
project is missing or out of date after a config/plugin change, regenerate it
from `app.json` (this discards manual native edits):

```bash
cd apps/mobile
bun x expo prebuild --clean
bun run android
```

## 4. Local preview APK

For a standalone build that does not need Metro (same `.env`, baked in):

```bash
cd apps/mobile
node scripts/adb-reverse.mjs
bun x expo run:android --variant release
```

APK only, without installing:

```bash
cd apps/mobile/android
./gradlew assembleRelease
# build/outputs/apk/release/app-release.apk
```

The generated release config signs with the debug keystore, so uninstall an
EAS-signed preview first. To build the EAS `preview` profile on this machine
instead of the cloud:

```bash
cd apps/mobile
bunx eas-cli login
bunx eas-cli build --platform android --profile preview --local \
  --output ./wearly-preview.apk
```

## 5. Checks

```bash
bun run typecheck   # tsc --noEmit across every package and app
bun run lint        # ultracite check (Biome)
bun run check       # typecheck + lint
bun run fix         # ultracite fix
bun run test        # bun test in packages/shared
bun run build       # web + api + workspace packages
```

For one app or a handful of files while iterating:

```bash
bun run --cwd apps/mobile typecheck
bun x ultracite check apps/mobile/src/features/splash
bun x ultracite fix apps/mobile/src/features/splash
```

## 6. Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| Home or Discover is empty on a phone | `adb reverse tcp:4000 tcp:4000` was dropped, or the API is not running. `curl http://localhost:4000/api/health` from the host, then re-run the dev script. |
| API boots but auth/listing calls fail | `DATABASE_URL` is wrong or migrations are not applied: `bun run --cwd packages/db db:migrate`. |
| `EADDRINUSE` on 4000 or 3000 | Another process owns the port. Stop it; the web dev script is hard-coded to 3000 (`next dev --port 3000`), the API follows `PORT`. |
| Metro will not start on 8081 | Another Expo instance is running; stop it, then `bun x expo start --clear`. |
| Native change (plugin, permission, font) not visible | JS reload cannot apply it — `bun run --cwd apps/mobile android` (or `expo prebuild --clean`) to rebuild. |
| Android build fails on SDK/JDK | Install SDK Platform 36 and JDK 17, set `ANDROID_HOME`, then `bun x expo-doctor`. |
| Change to `EXPO_PUBLIC_*` has no effect | It is inlined at build time; restart Metro or rebuild the app. |
| Verification emails never arrive | No `RESEND_API_KEY`, so the API prints the code to its console instead. |
| Photo upload returns a config error | `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` missing, or the public `listing-photos` bucket does not exist. |
| `expo start --web` fails | Known: `react-native-web` and `uniwind` disagree on an import. Use the Next app at `:3000` for web. |

## 7. Where to read next

- [`../README.md`](../README.md) — stack and layout
- [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) — tokens, components, motion
- [`WEARLY_UI_UX_SPEC.md`](WEARLY_UI_UX_SPEC.md) — product intent per screen
- [`SCREENS.md`](SCREENS.md) — what is built, screen by screen
- [`auth-and-database.md`](auth-and-database.md) — Drizzle + Supabase + Better Auth
- [`DEPLOYMENT.md`](DEPLOYMENT.md) — production and preview releases
