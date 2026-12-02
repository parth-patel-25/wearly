import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Device-local onboarding state.
 *
 * One fact only: whether the welcome flow was finished. Boot reads it once to
 * decide between Home and Welcome — the splash itself plays the same full
 * brand moment on every launch, so it needs no launch count.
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
  version: number;
}

const INITIAL: OnboardingRecord = {
  completed: false,
  version: VERSION,
};

function isRecord(value: unknown): value is OnboardingRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    "version" in value &&
    value.version === VERSION &&
    "completed" in value &&
    typeof value.completed === "boolean"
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
