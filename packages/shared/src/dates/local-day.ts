/**
 * The calendar day a person sees on their own clock, as `YYYY-MM-DD`.
 *
 * `toISOString()` is the wrong tool for this: it converts to UTC first, so
 * local midnight in India becomes the previous day.
 */
export function toLocalIsoDay(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
