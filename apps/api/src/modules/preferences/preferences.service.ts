import { Injectable } from "@nestjs/common";
import { db } from "@wearly/db/client";
import { userPreferences } from "@wearly/db/schema/user-preferences";
import type {
  StylePreferences,
  UpdateStylePreferencesInput,
} from "@wearly/shared/api/types";
import {
  STYLING_FOR_VALUES,
  type StylingFor,
  WEARS_VALUES,
  type Wears,
} from "@wearly/shared/enums";
import { eq } from "drizzle-orm";

const EMPTY: StylePreferences = { stylingFor: null, wears: null };

function toStylingFor(value: string | null): StylingFor | null {
  if (value === null) {
    return null;
  }
  return (STYLING_FOR_VALUES as readonly string[]).includes(value)
    ? (value as StylingFor)
    : null;
}

function toWears(value: string | null): Wears | null {
  if (value === null) {
    return null;
  }
  return (WEARS_VALUES as readonly string[]).includes(value)
    ? (value as Wears)
    : null;
}

/**
 * Account-persisted style answers.
 *
 * Absence of a row is a real state: both questions unanswered. Reads return
 * nulls rather than inventing defaults from the account's name or appearance,
 * and writes upsert only the fields the client sent so a partial profile edit
 * never clears the other answer.
 */
@Injectable()
export class PreferencesService {
  async getStyle(userId: string): Promise<StylePreferences> {
    const [row] = await db
      .select({
        stylingFor: userPreferences.stylingFor,
        wears: userPreferences.wears,
      })
      .from(userPreferences)
      .where(eq(userPreferences.userId, userId))
      .limit(1);

    if (!row) {
      return EMPTY;
    }

    return {
      stylingFor: toStylingFor(row.stylingFor),
      wears: toWears(row.wears),
    };
  }

  async updateStyle(
    userId: string,
    input: UpdateStylePreferencesInput
  ): Promise<StylePreferences> {
    const current = await this.getStyle(userId);
    const next: StylePreferences = {
      stylingFor:
        input.stylingFor === undefined ? current.stylingFor : input.stylingFor,
      wears: input.wears === undefined ? current.wears : input.wears,
    };

    await db
      .insert(userPreferences)
      .values({ ...next, userId })
      .onConflictDoUpdate({
        set: { ...next, updatedAt: new Date() },
        target: userPreferences.userId,
      });

    return next;
  }

  /**
   * Sign-in merge: fill only unanswered fields from the device's guest answers.
   * Existing account values always win, so signing in on a new device after
   * tapping through onboarding cannot overwrite saved preferences.
   */
  async mergeStyle(
    userId: string,
    input: UpdateStylePreferencesInput
  ): Promise<StylePreferences> {
    const current = await this.getStyle(userId);
    const next: StylePreferences = {
      stylingFor: current.stylingFor ?? input.stylingFor ?? null,
      wears: current.wears ?? input.wears ?? null,
    };

    if (
      next.stylingFor === current.stylingFor &&
      next.wears === current.wears
    ) {
      return current;
    }

    await db
      .insert(userPreferences)
      .values({ ...next, userId })
      .onConflictDoUpdate({
        set: { ...next, updatedAt: new Date() },
        target: userPreferences.userId,
      });

    return next;
  }
}
