import { CONDITION_VALUES } from "@wearly/shared/enums";
import type { Category, Condition, Piece } from "./catalogue";
import { CATEGORIES, isAvailable, SIZE_FILTERS, sizeOf } from "./catalogue";

export type { Condition } from "./catalogue";

/**
 * Discovery filters.
 *
 * A filter set is a plain object with a count derived from it, so the sheet, the
 * applied-filter summary row and the results all read from the same thing. The
 * count is shown on the apply button rather than applied silently, because a
 * filter that changes the grid without saying so is the most frustrating thing a
 * catalogue can do.
 */

export interface Filters {
  categories: readonly Category[];
  conditions: readonly Condition[];
  /** ISO day the rental must be able to start on or after. */
  from: string | null;
  maxDailyRate: number | null;
  sizes: readonly string[];
}

export const NO_FILTERS: Filters = {
  categories: [],
  conditions: [],
  from: null,
  maxDailyRate: null,
  sizes: [],
};

export function activeFilterCount(filters: Filters): number {
  const byDate = filters.from === null ? 0 : 1;
  const byRate = filters.maxDailyRate === null ? 0 : 1;

  return (
    filters.categories.length +
    filters.conditions.length +
    filters.sizes.length +
    byDate +
    byRate
  );
}

export function applyFilters(
  pieces: readonly Piece[],
  filters: Filters
): Piece[] {
  return pieces.filter((piece) => {
    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(piece.category)
    ) {
      return false;
    }
    if (
      filters.conditions.length > 0 &&
      (piece.condition === null ||
        !filters.conditions.includes(piece.condition))
    ) {
      return false;
    }
    if (filters.sizes.length > 0 && !filters.sizes.includes(sizeOf(piece))) {
      return false;
    }
    if (
      filters.maxDailyRate !== null &&
      piece.dailyRate > filters.maxDailyRate
    ) {
      return false;
    }
    if (filters.from !== null && !isAvailable(piece, filters.from)) {
      return false;
    }
    return true;
  });
}

/** Toggle a value in one of the list filters. Returns a new array. */
export function toggleIn<T>(list: readonly T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

/** The condition filter values. Canonical: nothing matches a null condition. */
export const CONDITION_OPTIONS: readonly Condition[] = [...CONDITION_VALUES];

/**
 * Filters travel between Home and Discover as one opaque route param.
 *
 * Home opens the same sheet as Discover, so applying there has to hand the
 * result to Discover. A JSON param keeps that contract in one place and lets
 * the receiver validate rather than trust whatever a stale link carries.
 */
export function encodeFilters(filters: Filters): string {
  return JSON.stringify(filters);
}

const CATEGORY_SET = new Set<string>(CATEGORIES);
const CONDITION_SET = new Set<string>(CONDITION_VALUES);
const SIZE_SET = new Set<string>(SIZE_FILTERS);
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

function stringList(value: unknown, allowed?: ReadonlySet<string>): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter(
    (item): item is string =>
      typeof item === "string" && (allowed === undefined || allowed.has(item))
  );
}

function nullableNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : null;
}

/** Parse a route param produced by `encodeFilters`, rejecting bad shapes. */
export function decodeFilters(raw: unknown): Filters | null {
  if (typeof raw !== "string" || raw.length === 0) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  if (typeof parsed !== "object" || parsed === null) {
    return null;
  }

  const { categories, conditions, from, maxDailyRate, sizes } =
    parsed as Record<string, unknown>;
  return {
    categories: stringList(categories, CATEGORY_SET) as Category[],
    conditions: stringList(conditions, CONDITION_SET) as Condition[],
    from: typeof from === "string" && ISO_DAY.test(from) ? from : null,
    maxDailyRate: nullableNumber(maxDailyRate),
    sizes: stringList(sizes, SIZE_SET),
  };
}
