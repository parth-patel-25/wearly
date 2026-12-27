const MAX_PARTS = 2;
const SEPARATOR = /[,\n]/;
const HAS_DIGIT = /\p{Nd}/u;

/**
 * Reduce a lender-typed area to something safe to publish.
 *
 * The field asks for an area, but people paste whole addresses. Any
 * comma-separated part containing a number (house, road or postal) is dropped
 * and only the broadest two parts are kept. When nothing safe is left the
 * label is null: "not stated" is better than a front door.
 */
export function coarseAreaLabel(
  label: string | null | undefined
): string | null {
  const parts = (label ?? "")
    .split(SEPARATOR)
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && !HAS_DIGIT.test(part));
  return parts.length > 0 ? parts.slice(-MAX_PARTS).join(", ") : null;
}
