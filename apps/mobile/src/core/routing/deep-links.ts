import {
  type NotificationRoute,
  parseNotificationRoute,
} from "@wearly/shared/notifications/deep-links";
import type { NotificationResponse } from "expo-notifications";
import type { Href } from "expo-router";

/**
 * Turns a notification's payload into a router destination.
 *
 * `data.path` is the primary field because it survives every tap path; the
 * stored `deep_link` is the fallback. Parsing lives in `@wearly/shared`, so the
 * app and the API agree on the allowlist and an unknown or malformed link
 * simply does not navigate.
 */

export function notificationData(
  response: NotificationResponse
): Record<string, unknown> | null {
  const { data } = response.notification.request.content;
  if (!data || typeof data !== "object") {
    return null;
  }
  return data as Record<string, unknown>;
}

export function routeFromData(
  data: Record<string, unknown> | null | undefined
): NotificationRoute | null {
  if (!data) {
    return null;
  }
  return (
    parseNotificationRoute(data.path) ??
    parseNotificationRoute(data.deep_link) ??
    parseNotificationRoute(data.deepLink)
  );
}

export function routeFromLink(
  link: string | null | undefined
): NotificationRoute | null {
  return parseNotificationRoute(link);
}

/** The typed expo-router target for an allowlisted notification route. */
export function hrefForRoute(route: NotificationRoute): Href {
  if ("params" in route) {
    return { params: route.params, pathname: route.pathname } as Href;
  }
  return route.pathname as Href;
}

export function notificationIdFromData(
  data: Record<string, unknown> | null | undefined
): string | null {
  const id = data?.notificationId;
  return typeof id === "string" && id.length > 0 ? id : null;
}
