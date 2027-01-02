import Constants from "expo-constants";
import PostHog from "posthog-react-native";

// Read the token optionally: a missing key must never break the app, and PostHog
// is never constructed with a placeholder token.
const rawProjectToken = Constants.expoConfig?.extra?.posthogProjectToken as
  | string
  | undefined;
const token = rawProjectToken?.trim() || undefined;
const rawHost = Constants.expoConfig?.extra?.posthogHost as string | undefined;
const host = rawHost?.trim() || "https://us.i.posthog.com";

if (!token && __DEV__) {
  console.error(
    "POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once POSTHOG_PROJECT_TOKEN is configured",
  );
}

/**
 * PostHog client for the app. `null` when POSTHOG_PROJECT_TOKEN is unset, so
 * call sites use `posthog?.capture(...)`.
 *
 * @see https://posthog.com/docs/libraries/react-native
 */
export const posthog: PostHog | null = token
  ? new PostHog(token, {
      host,
      captureAppLifecycleEvents: true,
      // PostHog Logs (SDK-native OTLP). Only lines emitted through the
      // dedicated logger in src/lib/app-logger.ts are exported; console output
      // and other app logging are not routed here.
      logs: {
        environment: __DEV__ ? "development" : "production",
        serviceName: "wearly-mobile",
        serviceVersion: Constants.expoConfig?.version,
      },
      // Global exception autocapture: uncaught JS errors, unhandled promise
      // rejections and console errors (which also covers React render errors).
      errorTracking: {
        autocapture: {
          uncaughtExceptions: true,
          unhandledRejections: true,
          console: ["error", "warn"],
        },
      },
    })
  : null;

if (posthog && __DEV__) {
  posthog.debug(true);
}
