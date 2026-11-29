import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_PRIORITIES,
} from "../enums/index.js";
import type {
  NotificationDecision,
  NotificationTemplateVariant,
  QuietHours,
  SendPolicyInput,
} from "./types.js";

const MINUTES_PER_DAY = 1440;
const MILLISECONDS_PER_MINUTE = 60_000;
const CLOCK_PATTERN = /^(\d{1,2}):(\d{2})$/;
/** Large prime keeps the hash inside the safe-integer range without bitwise math. */
const HASH_MODULUS = 2_147_483_647;
const HASH_MULTIPLIER = 131;

/**
 * `"22:00"` → 1320. Returns `null` for anything that is not a clock time, so a
 * malformed env value falls back to the documented default instead of throwing
 * inside a scheduler.
 */
export function parseClock(value: string): number | null {
  const match = CLOCK_PATTERN.exec(value.trim());
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) {
    return null;
  }
  return hours * 60 + minutes;
}

/**
 * Minutes since local midnight. `Intl` is the timezone database we already
 * ship; an invalid/unknown zone falls back to UTC rather than skipping a send.
 */
export function zonedMinutesOfDay(date: Date, timeZone: string): number {
  const format = (zone: string | undefined) =>
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      hourCycle: "h23",
      minute: "2-digit",
      ...(zone ? { timeZone: zone } : {}),
    }).formatToParts(date);

  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = format(timeZone);
  } catch {
    parts = format(undefined);
  }

  const hour = parts.find((part) => part.type === "hour")?.value ?? "0";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "0";
  return Number(hour) * 60 + Number(minute);
}

export function isWithinQuietHours(
  now: Date,
  quietHours: QuietHours,
  timeZone: string
): boolean {
  if (!quietHours.enabled) {
    return false;
  }

  const start = parseClock(quietHours.start);
  const end = parseClock(quietHours.end);
  if (start === null || end === null || start === end) {
    return false;
  }

  const current = zonedMinutesOfDay(now, timeZone);
  return start < end
    ? current >= start && current < end
    : current >= start || current < end;
}

/**
 * The next moment the quiet window closes. DST shifts can move this by up to an
 * hour; reminders are hour-granularity, so that is acceptable and cheaper than
 * shipping a timezone library.
 */
export function nextQuietHoursEnd(
  now: Date,
  quietHours: QuietHours,
  timeZone: string
): Date {
  const end = parseClock(quietHours.end) ?? 8 * 60;
  const current = zonedMinutesOfDay(now, timeZone);
  const delta = (end - current + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return new Date(
    now.getTime() +
      (delta === 0 ? MINUTES_PER_DAY : delta) * MILLISECONDS_PER_MINUTE
  );
}

/**
 * Stable polynomial hash. Deterministic across processes, which is what
 * variant assignment needs; arithmetic-only so it stays within safe integers.
 */
function hashSeed(seed: string): number {
  let hash = 0;
  for (const character of seed) {
    hash =
      (hash * HASH_MULTIPLIER + (character.codePointAt(0) ?? 0)) % HASH_MODULUS;
  }
  return hash;
}

export function stableVariantIndex(seed: string, variantCount: number): number {
  if (variantCount <= 0) {
    return 0;
  }
  return hashSeed(seed) % variantCount;
}

export function pickVariant(
  seed: string,
  variants: readonly NotificationTemplateVariant[]
): NotificationTemplateVariant | null {
  if (variants.length === 0) {
    return null;
  }
  return variants[stableVariantIndex(seed, variants.length)] ?? null;
}

/**
 * The single place that decides whether a notification may go out now.
 *
 * Order matters: a cap is absolute, transactional recency suppresses retention,
 * retention spacing protects against nagging, and quiet hours defer everything
 * except HIGH. A `false` with `retryAt` means "not now, not never".
 */
export function decideSend(input: SendPolicyInput): NotificationDecision {
  const { config, now } = input;

  // The inbox is passive: no interruption, so no cap and no quiet window.
  if (!input.hasPush) {
    return { deliverAt: now, send: true };
  }

  if (input.sentLast24Hours >= config.dailyCap) {
    return {
      reason: "daily_cap",
      retryAt: nextQuietHoursEnd(now, input.quietHours, input.timeZone),
      send: false,
    };
  }

  if (
    input.category === NOTIFICATION_CATEGORIES.RETENTION &&
    input.lastTransactionalSentAt
  ) {
    const until =
      input.lastTransactionalSentAt.getTime() +
      config.retentionSuppressionMinutes * MILLISECONDS_PER_MINUTE;
    if (now.getTime() < until) {
      return {
        reason: "transactional_recent",
        retryAt: new Date(until),
        send: false,
      };
    }
  }

  if (
    input.category === NOTIFICATION_CATEGORIES.RETENTION &&
    input.lastRetentionSentAt
  ) {
    const until =
      input.lastRetentionSentAt.getTime() +
      config.minRetentionGapMinutes * MILLISECONDS_PER_MINUTE;
    if (now.getTime() < until) {
      return { reason: "min_gap", retryAt: new Date(until), send: false };
    }
  }

  const defersDuringQuietHours =
    input.priority !== NOTIFICATION_PRIORITIES.HIGH &&
    (input.priority === NOTIFICATION_PRIORITIES.LOW ||
      config.deferMediumDuringQuietHours);

  if (
    defersDuringQuietHours &&
    isWithinQuietHours(now, input.quietHours, input.timeZone)
  ) {
    return {
      reason: "quiet_hours",
      retryAt: nextQuietHoursEnd(now, input.quietHours, input.timeZone),
      send: false,
    };
  }

  return { deliverAt: now, send: true };
}
