/**
 * Deep links, built once and parsed once.
 *
 * The API stores the `wearly://` form; the app receives it and converts it to a
 * router target. Parsing is allowlist-only: a notification can open a known
 * destination with an id, never an arbitrary path.
 */

/** A route the app is willing to open from a notification. */
export type NotificationRoute =
  | { pathname: "/activity" }
  | { pathname: "/discover" }
  | { pathname: "/notifications" }
  | { pathname: "/product/[id]"; params: { id: string } }
  | { pathname: "/rental/[id]"; params: { id: string } }
  | { pathname: "/rentals" }
  | { pathname: "/settings/notifications" };

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const LEADING_SLASHES = /^\/+/;
const TRAILING_SLASHES = /\/+$/;

export const DEEP_LINKS = {
  activity: "wearly:///activity",
  discover: "wearly:///discover",
  notificationSettings: "wearly:///settings/notifications",
  notifications: "wearly:///notifications",
  product: (listingId: string) =>
    `wearly:///product/${encodeURIComponent(listingId)}`,
  rental: (rentalId: string) =>
    `wearly:///rental/${encodeURIComponent(rentalId)}`,
  rentals: "wearly:///rentals",
} as const;

/** The path half, for the push `data` payload and for logging. */
export function deepLinkPath(link: string): string {
  const index = link.indexOf("://");
  if (index === -1) {
    return link.startsWith("/") ? link : `/${link}`;
  }
  const rest = link.slice(index + 3).replace(LEADING_SLASHES, "");
  return rest ? `/${rest}` : "/";
}

/**
 * Accepts a full `wearly://` link or a bare path (`/rental/…`) — the app reads
 * `data.path` first because it survives every notification tap path.
 */
export function parseNotificationRoute(
  value: unknown
): NotificationRoute | null {
  if (typeof value !== "string") {
    return null;
  }

  const path = deepLinkPath(value.trim()).replace(TRAILING_SLASHES, "") || "/";
  const [pathname] = path.split("?") as [string];
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 1) {
    const [only] = segments;
    if (only === "activity") {
      return { pathname: "/activity" };
    }
    if (only === "discover") {
      return { pathname: "/discover" };
    }
    if (only === "notifications") {
      return { pathname: "/notifications" };
    }
    if (only === "rentals") {
      return { pathname: "/rentals" };
    }
  }

  if (
    segments.length === 2 &&
    segments[0] === "settings" &&
    segments[1] === "notifications"
  ) {
    return { pathname: "/settings/notifications" };
  }

  if (segments.length === 2) {
    const [prefix, id] = segments as [string, string];
    if (UUID.test(id) === false) {
      return null;
    }
    if (prefix === "rental") {
      return { params: { id }, pathname: "/rental/[id]" };
    }
    if (prefix === "product") {
      return { params: { id }, pathname: "/product/[id]" };
    }
  }

  // Unknown prefixes and malformed ids never become a route.
  return null;
}

/** True when the link is a Wearly-owned destination. Used before reporting. */
export function isWearlyDeepLink(value: unknown): boolean {
  return parseNotificationRoute(value) !== null;
}
