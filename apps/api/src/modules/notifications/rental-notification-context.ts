import { user } from "@wearly/db/schema/auth";
import { listings } from "@wearly/db/schema/listings";
import type { rentals } from "@wearly/db/schema/rentals";
import { eq, inArray } from "drizzle-orm";
import type { NotificationExecutor } from "./notification-db.js";

type RentalRow = typeof rentals.$inferSelect;
export interface Emitted {
  dueAt: Date;
  id: string;
}

export interface CopyContext {
  lenderName: string;
  listingTitle: string;
  renterName: string;
}

/**
 * Reads the few names a notification may mention.
 *
 * This is the only query a push needs: no address, no message content, no
 * price breakdown. If a name is missing the copy falls back rather than
 * printing an id.
 */
export async function copyFor(
  tx: NotificationExecutor,
  rental: RentalRow
): Promise<CopyContext> {
  const [listing] = await tx
    .select({ title: listings.title })
    .from(listings)
    .where(eq(listings.id, rental.listingId))
    .limit(1);
  const people = await tx
    .select({ id: user.id, name: user.name })
    .from(user)
    .where(inArray(user.id, [rental.renterId, rental.lenderId]));

  const nameOf = (id: string) =>
    people.find((person) => person.id === id)?.name || "The other person";

  return {
    lenderName: nameOf(rental.lenderId),
    listingTitle: listing?.title || "the item",
    renterName: nameOf(rental.renterId),
  };
}

export function rentalPayload(
  rental: RentalRow,
  copy: CopyContext,
  recipientId: string
): Record<string, unknown> {
  return {
    counterpartyName:
      recipientId === rental.renterId ? copy.lenderName : copy.renterName,
    endDate: rental.endDate,
    listingId: rental.listingId,
    listingTitle: copy.listingTitle,
    respondByAt: rental.respondByAt.toISOString(),
    returnDueAt: rental.returnDueAt?.toISOString() ?? null,
    startDate: rental.startDate,
  };
}

export function otherParty(rental: RentalRow, actorId: string): string {
  return actorId === rental.renterId ? rental.lenderId : rental.renterId;
}

/** A reminder in the past is not sent late; it is not created at all. */
export function future(time: number): Date | null {
  return time > Date.now() ? new Date(time) : null;
}

/** Immediate events are the ones due now; scheduled rows wait for the tick. */
export function immediate(rows: Emitted[]): string[] {
  const cutoff = Date.now() + 1000;
  return rows
    .filter((row) => row.dueAt.getTime() <= cutoff)
    .map((row) => row.id);
}

export function dedupeKey(
  rentalId: string,
  type: string,
  userId: string
): string {
  return `rental:${rentalId}:${type}:${userId}`;
}
