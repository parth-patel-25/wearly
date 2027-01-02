import {
  clearOnboardingAnswers,
  readOnboardingRecord,
  writeOnboardingAnswers,
} from "@features/welcome/lib/onboarding-storage";
import {
  mergeStylePreferences,
  updateStylePreferences,
} from "@shared/lib/style-preferences-api";
import type { StylingFor, Wears } from "@wearly/shared/enums";
import { useCallback, useEffect, useRef, useState } from "react";

/** Style answers: guest → device record; signed in → `/api/preferences/style`. */
export interface StyleAnswers {
  stylingFor: StylingFor | null;
  wears: Wears | null;
}

export type StyleAnswersPatch = Partial<StyleAnswers>;

export type StyleSessionStatus =
  | "pending"
  | "authenticated"
  | "unauthenticated";

const NONE: StyleAnswers = { stylingFor: null, wears: null };

export interface StylePreferencesApi {
  answers: StyleAnswers;
  saveStyleAnswers: (patch: StyleAnswersPatch) => Promise<void>;
}

function dropGuestAnswers(): void {
  clearOnboardingAnswers().catch(() => undefined);
}

function revertPatchedFields(
  current: StyleAnswers,
  previous: StyleAnswers,
  patch: StyleAnswersPatch
): StyleAnswers {
  const reverted: StyleAnswers = { ...current };
  if (patch.stylingFor !== undefined) {
    reverted.stylingFor = previous.stylingFor;
  }
  if (patch.wears !== undefined) {
    reverted.wears = previous.wears;
  }
  return reverted;
}

export function useStylePreferences(
  status: StyleSessionStatus
): StylePreferencesApi {
  const [answers, setAnswers] = useState<StyleAnswers>(NONE);
  const [hydrated, setHydrated] = useState(false);
  const answersRef = useRef<StyleAnswers>(NONE);
  const guestRef = useRef<StyleAnswers>(NONE);
  const previousStatusRef = useRef<StyleSessionStatus>(status);
  const mutationRef = useRef(0);
  const applyAnswers = useCallback((next: StyleAnswers) => {
    answersRef.current = next;
    setAnswers(next);
  }, []);
  useEffect(() => {
    let cancelled = false;
    readOnboardingRecord()
      .then((record) => {
        if (cancelled) {
          return;
        }
        guestRef.current = {
          stylingFor: record.stylingFor,
          wears: record.wears,
        };
        setHydrated(true);
      })
      .catch(() => {
        if (!cancelled) {
          setHydrated(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const signedOut =
      previousStatusRef.current === "authenticated" &&
      status === "unauthenticated";
    if (signedOut) {
      guestRef.current = NONE;
      mutationRef.current += 1;
      applyAnswers(NONE);
      dropGuestAnswers();
    }
    previousStatusRef.current = status;
  }, [applyAnswers, status]);

  useEffect(() => {
    if (!hydrated || status === "pending") {
      return;
    }
    if (status === "unauthenticated") {
      applyAnswers(guestRef.current);
      return;
    }

    const generation = mutationRef.current;
    const local = guestRef.current;
    const patch: StyleAnswersPatch = {};
    if (local.stylingFor !== null) {
      patch.stylingFor = local.stylingFor;
    }
    if (local.wears !== null) {
      patch.wears = local.wears;
    }

    let cancelled = false;
    mergeStylePreferences(patch)
      .then((final) => {
        if (cancelled) {
          return;
        }
        guestRef.current = NONE;
        dropGuestAnswers();
        if (mutationRef.current !== generation) {
          return;
        }
        applyAnswers({
          stylingFor: final.stylingFor,
          wears: final.wears,
        });
      })
      .catch(() => {
        if (cancelled) {
          return;
        }
        if (mutationRef.current === generation) {
          applyAnswers(local);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [applyAnswers, hydrated, status]);

  const saveStyleAnswers = useCallback(
    async (patch: StyleAnswersPatch) => {
      const previous = answersRef.current;
      const next: StyleAnswers = { ...previous, ...patch };
      mutationRef.current += 1;
      applyAnswers(next);

      const rollback = (error: unknown): never => {
        const reverted = revertPatchedFields(
          answersRef.current,
          previous,
          patch
        );
        applyAnswers(reverted);
        if (status !== "authenticated") {
          guestRef.current = reverted;
          const revertPatch: StyleAnswersPatch = {};
          if (patch.stylingFor !== undefined) {
            revertPatch.stylingFor = previous.stylingFor;
          }
          if (patch.wears !== undefined) {
            revertPatch.wears = previous.wears;
          }
          writeOnboardingAnswers(revertPatch).catch(() => undefined);
        }
        throw error;
      };

      if (status === "authenticated") {
        try {
          await updateStylePreferences(patch);
        } catch (error) {
          rollback(error);
        }
        return;
      }

      guestRef.current = next;
      try {
        await writeOnboardingAnswers(patch);
      } catch (error) {
        rollback(error);
      }
    },
    [applyAnswers, status]
  );

  return { answers, saveStyleAnswers };
}
