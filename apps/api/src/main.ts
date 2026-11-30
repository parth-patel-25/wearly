import "./core/config/load-env.js";

import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";

const PORT = Number(process.env.PORT ?? 4000);
const API_PREFIX = "api";
/** Non-zero exit code when the API fails to boot. */
const EXIT_FAILURE = 1;

const ALLOWED_ORIGINS = [
  process.env.WEB_ORIGIN ?? "http://localhost:3000",
  "http://localhost:3000",
  "http://localhost:8081",
  "http://localhost:19006",
];

async function bootstrap() {
  // `NestFactory` must be imported and used directly in this file: Vercel's
  // NestJS preset detects the entrypoint by looking for `@nestjs/core` here,
  // then bundles the whole app into one Function that serves every path.
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
  });

  app.setGlobalPrefix(API_PREFIX);
  app.enableCors({ credentials: true, origin: ALLOWED_ORIGINS });
  app.enableShutdownHooks();

  await app.listen(PORT);

  Logger.log(
    `API ready on http://localhost:${PORT}/${API_PREFIX}`,
    "Bootstrap"
  );
}

bootstrap().catch((error: unknown) => {
  Logger.error(
    "Failed to boot the API",
    error instanceof Error ? (error.stack ?? error.message) : String(error),
    "Bootstrap"
  );
  process.exit(EXIT_FAILURE);
});
