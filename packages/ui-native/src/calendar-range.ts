/**
 * Pure range-selection rules for the rental calendar.
 *
 * Wearly rentals are two-day windows: one tap on a date selects that day and
 * the day after it. The rules are:
 *
 * 1. A tap always produces `{ start: tapped, end: tapped + 1 }`.
 * 2. Both days must be selectable; a blocked next day refuses the tap rather
 *    than creating a range the API would reject.
 * 3. Month ends roll forward — 30 May becomes 30 May → 31 May, and 30 June
 *    becomes 30 June → 1 July.
 *
 * Dates are ISO `YYYY-MM-DD` calendar keys derived from local date parts. Using
 * `toISOString()` on a local midnight shifts the key a day backwards in IST and
 * every timezone east of UTC, which is exactly the bug that makes a chosen
 * 26th come back as the 25th.
 */

const MAX_SPAN_DAYS = 3660;

export interface CalendarRange {
  end: string | null;
  start: string | null;
}

export type CalendarSelectionMode = "range" | "single";

export interface CalendarPickInput {
  blocked: ReadonlySet<string>;
  key: string;
  minDate?: string;
  range: CalendarRange;
  selectionMode?: CalendarSelectionMode;
}

export interface CalendarPickResult {
  /** The first blocked day the tap ran into, if any. */
  blockedKey: string | null;
  changed: boolean;
  past: boolean;
  range: CalendarRange;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Local calendar date → ISO day key (never UTC-shifted). */
export function toIsoDay(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Local midnight for an ISO day key. */
export function fromIsoDay(key: string): Date {
  return new Date(`${key}T00:00:00`);
}

/** Add calendar days to an ISO key without dragging timezone offsets in. */
export function addIsoDays(key: string, delta: number): string {
  const [year, month, day] = key.split("-").map(Number);
  if (!(year && month && day)) {
    return key;
  }
  const date = new Date(Date.UTC(year, month - 1, day + delta));
  return date.toISOString().slice(0, 10);
}

function isFree(
  key: string,
  blocked: ReadonlySet<string>,
  minDate?: string
): boolean {
  if (blocked.has(key)) {
    return false;
  }
  return minDate === undefined || key >= minDate;
}

/** First unavailable day in `[start, end]`, or `null` when the span is free. */
export function firstUnavailableDay(
  start: string,
  end: string,
  blocked: ReadonlySet<string>,
  minDate?: string
): string | null {
  let cursor = start;
  let guard = 0;
  while (guard < MAX_SPAN_DAYS) {
    if (!isFree(cursor, blocked, minDate)) {
      return cursor;
    }
    if (cursor >= end) {
      return null;
    }
    cursor = addIsoDays(cursor, 1);
    guard += 1;
  }
  return null;
}

export function pickCalendarDay({
  blocked,
  key,
  minDate,
  range,
  selectionMode = "range",
}: CalendarPickInput): CalendarPickResult {
  const unchanged: CalendarPickResult = {
    blockedKey: null,
    changed: false,
    past: false,
    range,
  };

  if (minDate !== undefined && key < minDate) {
    return { ...unchanged, past: true };
  }
  if (blocked.has(key)) {
    return { ...unchanged, blockedKey: key };
  }
  if (selectionMode === "single") {
    return {
      blockedKey: null,
      changed: true,
      past: false,
      range: { end: null, start: key },
    };
  }

  // A rental is two days: the tapped day plus the next calendar day. This rolls
  // across month ends without any special case (30 Jun → 1 Jul).
  const end = addIsoDays(key, 1);
  const blockedKey = firstUnavailableDay(key, end, blocked, minDate);
  if (blockedKey !== null) {
    return { ...unchanged, blockedKey };
  }

  return {
    blockedKey: null,
    changed: true,
    past: false,
    range: { end, start: key },
  };
}
