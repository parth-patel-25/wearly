import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Device-local onboarding state.
 *
 * Two facts only: whether the welcome flow was finished, and how many launches
 * this install has made. The launch count is what lets the splash play its full
 * brand moment once and hand over quickly afterwards, instead of making a
 * returning user watch three seconds of animation on every cold start.
 *
 * One versioned JSON blob under one key, matching `favourites-storage`: a
 * version mismatch or a corrupt read is treated as "never onboarded" rather
 * than crashing the boot path.
 */

const KEY = "wearly.onboarding";
const VERSION = 1;

export interface OnboardingRecord {
  /** True once Welcome has been finished or deliberately skipped. */
  completed: boolean;
  /** Completed launches, including the current one. */
  launches: number;
  version: number;
}

const INITIAL: OnboardingRecord = {
  completed: false,
  launches: 0,
  version: VERSION,
};

function isRecord(value: unknown): value is OnboardingRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    "version" in value &&
    value.version === VERSION &&
    "completed" in value &&
    typeof value.completed === "boolean" &&
    "launches" in value &&
    typeof value.launches === "number" &&
    Number.isFinite(value.launches) &&
    value.launches >= 0
  );
}

export async function readOnboardingRecord(): Promise<OnboardingRecord> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw === null) {
      return INITIAL;
    }
    const parsed: unknown = JSON.parse(raw);
    return isRecord(parsed) ? parsed : INITIAL;
  } catch {
    return INITIAL;
  }
}

async function writeOnboardingRecord(record: OnboardingRecord): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(record));
}

/**
 * Count this launch and return the record as it was *before* counting.
 *
 * Returning the previous record is what tells the splash whether this is the
 * very first launch (full performance) or a returning one (short handover).
 * A failed write is cosmetic: the worst case is one extra full splash.
 */
export async function registerLaunch(): Promise<OnboardingRecord> {
  const record = await readOnboardingRecord();
  await writeOnboardingRecord({
    ...record,
    launches: record.launches + 1,
  }).catch(() => undefined);
  return record;
}

/** Mark onboarding finished. Safe to call more than once. */
export async function markOnboardingComplete(): Promise<void> {
  const record = await readOnboardingRecord();
  if (record.completed) {
    return;
  }
  await writeOnboardingRecord({ ...record, completed: true }).catch(
    () => undefined
  );
}
