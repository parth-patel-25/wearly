import { posthog } from "@/lib/posthog";

type LogAttributes = Record<string, string | number | boolean | null>;

/**
 * Dedicated logger for PostHog Logs. It is a no-op when PostHog is not
 * configured. Only lines written through this logger are exported; the app's
 * existing console output is not. Keep attributes free of secrets, request
 * bodies and user data.
 *
 * @see https://posthog.com/docs/logs/installation/react-native
 */
export const appLog = {
  error: (message: string, attributes?: LogAttributes) =>
    posthog?.logger.error(message, attributes),
  info: (message: string, attributes?: LogAttributes) =>
    posthog?.logger.info(message, attributes),
  warn: (message: string, attributes?: LogAttributes) =>
    posthog?.logger.warn(message, attributes),
};
