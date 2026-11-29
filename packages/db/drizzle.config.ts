import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

/**
 * `drizzle-kit` runs with `packages/db` as its cwd, but the workspace `.env`
 * lives at the repo root. Load the package-local file first (so it can override
 * shared values) and fall back to the root file. Run migrations with:
 *
 *   bun run --cwd packages/db db:migrate
 */
config({ path: [".env", "../../.env"], quiet: true });

if (!process.env.DATABASE_URL) {
  console.warn(
    "[db] DATABASE_URL is missing. Add it to the repo root .env — migrate/studio need it."
  );
}

export default defineConfig({
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
  dialect: "postgresql",
  out: "./drizzle",
  schema: "./src/schema/index.ts",
});
