import type { db } from "@wearly/db/client";

/**
 * The transaction handle drizzle passes to `db.transaction`.
 *
 * Emitters accept this instead of reaching for the global client, so an event
 * and the rental transition it describes commit or roll back together.
 */
export type NotificationTx = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];

/** Either a transaction or the plain client — reads work with both. */
export type NotificationExecutor = NotificationTx | typeof db;
