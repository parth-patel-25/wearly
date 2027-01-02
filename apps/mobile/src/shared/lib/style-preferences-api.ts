import { API_ROUTES } from "@wearly/shared/api/routes";
import type {
  StylePreferences,
  UpdateStylePreferencesInput,
} from "@wearly/shared/api/types";
import { authClient } from "@/lib/auth-client";

/**
 * The signed-in account's style answers.
 *
 * Calls go through `authClient.$fetch` so the Better Auth session cookie is
 * attached — the API is the source of truth for an account across devices.
 */

const apiBase = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";

interface FetchEnvelope<T> {
  data?: T;
  error?: { message?: string } | null;
}

async function request(
  path: string,
  options: { body?: unknown; method?: "GET" | "PATCH" | "POST" } = {}
): Promise<StylePreferences> {
  const result = (await authClient.$fetch(
    `${apiBase}${path}`,
    options
  )) as FetchEnvelope<StylePreferences>;
  const { data, error } = result;
  if (error || !data) {
    throw new Error(error?.message ?? "Could not load your style");
  }
  return data;
}

export function getStylePreferences(): Promise<StylePreferences> {
  return request(API_ROUTES.PREFERENCES.STYLE);
}

export function updateStylePreferences(
  input: UpdateStylePreferencesInput
): Promise<StylePreferences> {
  return request(API_ROUTES.PREFERENCES.STYLE, {
    body: input,
    method: "PATCH",
  });
}

/** Fill unanswered account fields from the device's guest answers. */
export function mergeStylePreferences(
  input: UpdateStylePreferencesInput
): Promise<StylePreferences> {
  return request(API_ROUTES.PREFERENCES.STYLE_MERGE, {
    body: input,
    method: "POST",
  });
}
