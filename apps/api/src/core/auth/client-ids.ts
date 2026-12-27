/** Split a comma-separated client ID list. The first entry is the primary. */
export function parseClientIds(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter((id) => id.length > 0);
}
