import { z } from "zod";
import { STYLING_FOR_VALUES, WEARS_VALUES } from "../enums/index.js";

/** The signed-in account's style answers. Null means unanswered. */
export const stylePreferencesSchema = z.object({
  stylingFor: z.enum(STYLING_FOR_VALUES).nullable(),
  wears: z.enum(WEARS_VALUES).nullable(),
});
export type StylePreferences = z.infer<typeof stylePreferencesSchema>;

/** `PATCH /api/preferences/style` — every field is optional. */
export const updateStylePreferencesSchema = z.object({
  stylingFor: z.enum(STYLING_FOR_VALUES).nullable().optional(),
  wears: z.enum(WEARS_VALUES).nullable().optional(),
});
export type UpdateStylePreferencesInput = z.infer<
  typeof updateStylePreferencesSchema
>;
