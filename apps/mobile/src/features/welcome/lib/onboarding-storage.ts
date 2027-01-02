import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  STYLING_FOR_VALUES,
  type StylingFor,
  WEARS_VALUES,
  type Wears,
} from "@wearly/shared/enums";

/**
 * Device-local onboarding state.
 *
 * The record owns two kinds of facts: whether the welcome flow was answered
 * through its primary buttons (boot reads it once to decide between Home and
 * Welcome), and the two style answers collected before anyone had an account.
 * Skipping leaves both unanswered and `completed` false, so the flow stays
 * pending. Once a user signs in, the answers merge into the account and the
 * local copies are cleared; the `completed` flag stays so sign-out never
 * resurrects onboarding.
 *
 * One versioned JSON blob under one key, matching `favourites-storage`: a
 * corrupt read is treated as "never onboarded" rather than crashing the boot
 * path. Version 1 records (completed only) are read as version 2 with
 * unanswered styles, so upgrading an existing install never replays Welcome.
 */

const KEY = "wearly.onboarding";
const VERSION = 2;
const LEGACY_VERSION = 1;

export interface OnboardingRecord {
  /** True once Welcome has been finished through its primary buttons. */
  completed: boolean;
  /** Guest device answer; merged into the account on sign-in. */
  stylingFor: StylingFor | null;
  version: number;
  /** Guest device answer; merged into the account on sign-in. */
  wears: Wears | null;
}

export type OnboardingAnswersPatch = Partial<
  Pick<OnboardingRecord, "stylingFor" | "wears">
>;

const INITIAL: OnboardingRecord = {
  completed: false,
  stylingFor: null,
  version: VERSION,
  wears: null,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function optionOrNull<T extends string>(
  value: unknown,
  allowed: readonly T[]
): T | null {
  if (typeof value !== "string") {
    return null;
  }
  return (allowed as readonly string[]).includes(value) ? (value as T) : null;
}

function parseRecord(value: unknown): OnboardingRecord | null {
  if (!isRecord(value)) {
    return null;
  }
  const { version, completed, stylingFor, wears } = value;
  const isSupportedVersion = version === VERSION || version === LEGACY_VERSION;
  if (!isSupportedVersion || typeof completed !== "boolean") {
    return null;
  }
  return {
    completed,
    stylingFor: optionOrNull(stylingFor, STYLING_FOR_VALUES),
    version: VERSION,
    wears: optionOrNull(wears, WEARS_VALUES),
  };
}

/** Writes are serialised so read-modify-write helpers cannot drop each other. */
let writeQueue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(task, task);
  writeQueue = result.then(
    () => undefined,
    () => undefined
  );
  return result;
}

async function readRaw(): Promise<OnboardingRecord> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw === null) {
      return { ...INITIAL };
    }
    const parsed: unknown = JSON.parse(raw);
    return parseRecord(parsed) ?? { ...INITIAL };
  } catch {
    return { ...INITIAL };
  }
}

async function writeRaw(record: OnboardingRecord): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(record));
}

export async function readOnboardingRecord(): Promise<OnboardingRecord> {
  await writeQueue;
  return readRaw();
}

/** Mark onboarding answered and finished. Safe to call more than once. */
export function markOnboardingComplete(): Promise<void> {
  return enqueue(async () => {
    const record = await readRaw();
    if (record.completed) {
      return;
    }
    await writeRaw({ ...record, completed: true });
  });
}

/** Persist guest style answers without changing the completed flag. */
export function writeOnboardingAnswers(
  patch: OnboardingAnswersPatch
): Promise<void> {
  return enqueue(async () => {
    const record = await readRaw();
    await writeRaw({
      ...record,
      stylingFor:
        patch.stylingFor === undefined ? record.stylingFor : patch.stylingFor,
      wears: patch.wears === undefined ? record.wears : patch.wears,
    });
  });
}

/** Drop the device's guest answers after they are safe on the account. */
export function clearOnboardingAnswers(): Promise<void> {
  return enqueue(async () => {
    const record = await readRaw();
    if (record.stylingFor === null && record.wears === null) {
      return;
    }
    await writeRaw({ ...record, stylingFor: null, wears: null });
  });
}
