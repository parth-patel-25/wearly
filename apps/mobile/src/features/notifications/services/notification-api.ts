import { API_ROUTES } from "@wearly/shared/api/routes";
import type {
  ListNotificationsQuery,
  ListNotificationsResponse,
  NotificationPreferences,
  RegisterDeviceInput,
  RevokeDeviceInput,
  UpdateNotificationPreferencesInput,
} from "@wearly/shared/api/types";
import { authClient } from "@/lib/auth-client";

/**
 * The notification endpoints, in one place.
 *
 * Calls go through `authClient.$fetch` so the Better Auth session cookie is
 * attached; the API is the authority for every list and every preference. The
 * inbox never filters locally — it renders exactly the deliveries the server
 * returns.
 */

const apiBase = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";

interface FetchEnvelope<T> {
  data?: T;
  error?: { message?: string } | null;
}

type Method = "DELETE" | "GET" | "PATCH" | "POST";

interface RequestOptions {
  body?: unknown;
  method?: Method;
}

async function fetchJson<T>(
  path: string,
  options: RequestOptions = {}
): Promise<FetchEnvelope<T>> {
  return (await authClient.$fetch(
    `${apiBase}${path}`,
    options
  )) as FetchEnvelope<T>;
}

async function request<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const result = await fetchJson<T>(path, options);
  if (result.error || result.data === undefined) {
    throw new Error(
      result.error?.message ??
        "That did not work. Check your connection and try again."
    );
  }
  return result.data;
}

async function requestVoid(
  path: string,
  options: RequestOptions = {}
): Promise<void> {
  const result = await fetchJson<unknown>(path, options);
  if (result.error) {
    throw new Error(
      result.error.message ??
        "That did not work. Check your connection and try again."
    );
  }
}

function listPath(query: Partial<ListNotificationsQuery>): string {
  const params = new URLSearchParams({
    limit: String(query.limit ?? 20),
    offset: String(query.offset ?? 0),
  });
  return `${API_ROUTES.NOTIFICATIONS.BASE}?${params.toString()}`;
}

export const notificationApi = {
  getPreferences: () =>
    request<NotificationPreferences>(API_ROUTES.NOTIFICATIONS.PREFERENCES),

  list: (query: Partial<ListNotificationsQuery> = {}) =>
    request<ListNotificationsResponse>(listPath(query)),

  markAllRead: () =>
    requestVoid(API_ROUTES.NOTIFICATIONS.READ_ALL, { method: "POST" }),

  markRead: (id: string) =>
    requestVoid(API_ROUTES.NOTIFICATIONS.READ(id), { method: "POST" }),

  registerDevice: (input: RegisterDeviceInput) =>
    requestVoid(API_ROUTES.NOTIFICATIONS.DEVICES, {
      body: input,
      method: "POST",
    }),

  reportOpened: (id: string) =>
    requestVoid(API_ROUTES.NOTIFICATIONS.OPENED(id), {
      method: "POST",
    }),

  revokeDevice: (input: RevokeDeviceInput = {}) =>
    requestVoid(API_ROUTES.NOTIFICATIONS.DEVICES_REVOKE, {
      body: input,
      method: "POST",
    }),

  updatePreferences: (input: UpdateNotificationPreferencesInput) =>
    request<NotificationPreferences>(API_ROUTES.NOTIFICATIONS.PREFERENCES, {
      body: input,
      method: "PATCH",
    }),
};
