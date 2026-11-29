import { z } from "zod";

/**
 * Quiet-hours schema.
 *
 * The same 24-hour shape the API accepts, checked here first so a typo never
 * makes a round trip. Start and end must differ: a zero-length window would
 * silently disable quiet hours while the switch still says they are on.
 */

const CLOCK_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

const clockSchema = z
  .string()
  .trim()
  .regex(CLOCK_PATTERN, "Use a 24-hour time like 22:00");

export const QuietHoursSchema = z
  .object({
    quietHoursEnd: clockSchema,
    quietHoursStart: clockSchema,
  })
  .refine((value) => value.quietHoursStart !== value.quietHoursEnd, {
    message: "Start and end must be different",
    path: ["quietHoursEnd"],
  });

export type QuietHoursInput = z.infer<typeof QuietHoursSchema>;
