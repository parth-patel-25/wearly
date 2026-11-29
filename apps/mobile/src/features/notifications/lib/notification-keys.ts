/** One prefix so the provider can refresh every notification query at once. */
export const notificationKeys = {
  all: ["notifications"] as const,
  list: (limit: number) => ["notifications", "list", limit] as const,
  preferences: ["notifications", "preferences"] as const,
};
