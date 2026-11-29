/**
 * Copy formatters.
 *
 * Times are rendered in the recipient's timezone and calendar days are not
 * shifted into another day. Anything malformed falls back to an honest phrase
 * instead of printing `Invalid Date` in a notification.
 */

export function readText(
  payload: Record<string, unknown>,
  key: string
): string | null {
  const value = payload[key];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function formatDay(value: string | null | undefined): string {
  if (!value) {
    return "the agreed day";
  }
  const date = new Date(`${value.slice(0, 10)}T12:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    return "the agreed day";
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
    weekday: "short",
  }).format(date);
}

export function formatDateTime(
  value: string | null | undefined,
  timeZone: string
): string {
  const date = parseDate(value);
  if (!date) {
    return "the agreed time";
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    month: "short",
    timeZone: safeZone(timeZone),
    weekday: "short",
  }).format(date);
}

export function formatTime(
  value: string | null | undefined,
  timeZone: string
): string {
  const date = parseDate(value);
  if (!date) {
    return "the agreed time";
  }
  return new Intl.DateTimeFormat("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: safeZone(timeZone),
  }).format(date);
}

export function placeOf(payload: Record<string, unknown>): string | null {
  const place = readText(payload, "placeName");
  const area = readText(payload, "areaLabel");
  if (!place) {
    return null;
  }
  return area ? `${place}, ${area}` : place;
}

function parseDate(value: string | null | undefined): Date | null {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function safeZone(timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", { timeZone }).resolvedOptions()
      .timeZone;
  } catch {
    return "UTC";
  }
}
