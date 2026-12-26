import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { db } from "@wearly/db/client";
import { account, session, user, verification } from "@wearly/db/schema/auth";
import { favourites } from "@wearly/db/schema/favourites";
import { listings } from "@wearly/db/schema/listings";
import { notificationDevices } from "@wearly/db/schema/notification-devices";
import { notificationEvents } from "@wearly/db/schema/notification-events";
import { notificationPreferences } from "@wearly/db/schema/notification-preferences";
import { rentals } from "@wearly/db/schema/rentals";
import {
  LISTING_STATUSES,
  TERMINAL_RENTAL_STATUSES,
} from "@wearly/shared/enums";
import { and, eq, like, notExists, notInArray, or } from "drizzle-orm";
import { StorageService } from "../storage/storage.service.js";

const DELETED_NAME = "Deleted member";

/**
 * Self-service account deletion.
 *
 * Rentals belong to two people, so finished ones stay as the other person's
 * record. Everything that identifies the leaver is erased: the user row
 * survives only as an anonymous stub those rentals can point at.
 */
@Injectable()
export class AccountService {
  private readonly logger = new Logger(AccountService.name);

  constructor(private readonly storage: StorageService) {}

  async deleteOwn(userId: string): Promise<void> {
    await db.transaction(async (tx) => {
      const [target] = await tx
        .select({ email: user.email })
        .from(user)
        .where(eq(user.id, userId))
        .for("update");
      if (!target) {
        throw new NotFoundException("Account not found");
      }

      const [open] = await tx
        .select({ id: rentals.id })
        .from(rentals)
        .where(
          and(
            or(eq(rentals.renterId, userId), eq(rentals.lenderId, userId)),
            notInArray(rentals.status, [...TERMINAL_RENTAL_STATUSES])
          )
        )
        .limit(1);
      if (open) {
        throw new ConflictException(
          "Finish or cancel your open rentals before deleting your account."
        );
      }

      await tx
        .delete(listings)
        .where(
          and(
            eq(listings.lenderId, userId),
            notExists(
              tx
                .select({ id: rentals.id })
                .from(rentals)
                .where(eq(rentals.listingId, listings.id))
            )
          )
        );
      // What is left was rented before: keep the row, remove what is personal.
      await tx
        .update(listings)
        .set({
          areaLabel: null,
          description: null,
          latitude: null,
          longitude: null,
          photos: [],
          status: LISTING_STATUSES.DRAFT,
        })
        .where(eq(listings.lenderId, userId));
      await tx
        .update(rentals)
        .set({ requestedNote: null })
        .where(eq(rentals.renterId, userId));

      await tx.delete(favourites).where(eq(favourites.userId, userId));
      await tx
        .delete(notificationEvents)
        .where(eq(notificationEvents.userId, userId));
      await tx
        .delete(notificationDevices)
        .where(eq(notificationDevices.userId, userId));
      await tx
        .delete(notificationPreferences)
        .where(eq(notificationPreferences.userId, userId));
      // Better Auth prefixes OTP identifiers, e.g. `email-verification-otp-…`.
      await tx
        .delete(verification)
        .where(like(verification.identifier, `%${escapeLike(target.email)}`));
      await tx.delete(account).where(eq(account.userId, userId));
      await tx.delete(session).where(eq(session.userId, userId));
      await tx
        .update(user)
        .set({
          deleted_at: new Date(),
          email: `${userId}@deleted.invalid`,
          emailVerified: false,
          image: null,
          name: DELETED_NAME,
        })
        .where(eq(user.id, userId));
    });

    try {
      await this.storage.removeAllForUser(userId);
    } catch (error) {
      // The account is already gone; a retry by the user is impossible, so
      // this must be loud enough for an operator to finish by hand.
      this.logger.error(
        `Photos were not removed for deleted account ${userId}`,
        String(error)
      );
    }
  }
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}
