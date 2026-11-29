import { Injectable } from "@nestjs/common";
import { db } from "@wearly/db/client";
import { meetupProposals } from "@wearly/db/schema/meetups";
import { notificationEvents } from "@wearly/db/schema/notification-events";
import { rentals } from "@wearly/db/schema/rentals";
import {
  MEETUP_STATUSES,
  NOTIFICATION_TYPES,
  RENTAL_STATUSES,
} from "@wearly/shared/enums";
import { and, eq } from "drizzle-orm";

type EventRow = typeof notificationEvents.$inferSelect;
type RentalRow = typeof rentals.$inferSelect;

const PRE_ACTIVATION = new Set<string>([
  RENTAL_STATUSES.ACCEPTED,
  RENTAL_STATUSES.MEETUP_PENDING,
  RENTAL_STATUSES.MEETUP_SCHEDULED,
  RENTAL_STATUSES.AT_MEETUP,
  RENTAL_STATUSES.HANDOVER_PENDING,
]);

const AFTER_ACCEPT = new Set<string>([
  ...PRE_ACTIVATION,
  RENTAL_STATUSES.ACTIVE,
  RENTAL_STATUSES.RETURN_PENDING,
  RENTAL_STATUSES.RETURNED,
  RENTAL_STATUSES.COMPLETED,
]);

/**
 * Time passes between scheduling a reminder and sending it.
 *
 * Revalidation is what makes a reminder honest: a cancelled rental never sends
 * "return due today", a confirmed meetup suppresses the generic start reminder,
 * and a placeholder payment can never produce payment copy. A stale event is
 * cancelled, not delivered.
 */
@Injectable()
export class NotificationRevalidationService {
  // biome-ignore lint/complexity/noExcessiveCognitiveComplexity: this switch is the one-line-per-type revalidation table; splitting it would scatter a single policy across helpers.
  async check(event: EventRow): Promise<string | null> {
    if (event.entityType !== "rental") {
      return null;
    }

    const [rental] = await db
      .select()
      .from(rentals)
      .where(eq(rentals.id, event.entityId))
      .limit(1);
    if (!rental) {
      return "rental no longer exists";
    }

    if (event.type.startsWith("payment_") || event.type === "refund_issued") {
      return rental.paymentProvider
        ? null
        : "placeholder payments emit nothing";
    }

    switch (event.type) {
      case NOTIFICATION_TYPES.BOOKING_REQUEST_RECEIVED:
      case NOTIFICATION_TYPES.BOOKING_REQUEST_SENT:
        return rental.status === RENTAL_STATUSES.REQUESTED
          ? null
          : `request is ${rental.status}`;
      case NOTIFICATION_TYPES.REQUEST_AWAITING_RESPONSE:
        return rental.status === RENTAL_STATUSES.REQUESTED &&
          rental.respondByAt.getTime() > Date.now()
          ? null
          : `request is ${rental.status}`;
      case NOTIFICATION_TYPES.BOOKING_ACCEPTED:
      case NOTIFICATION_TYPES.BOOKING_CONFIRMED:
        return AFTER_ACCEPT.has(rental.status)
          ? null
          : `rental is ${rental.status}`;
      case NOTIFICATION_TYPES.BOOKING_REJECTED:
        return rental.status === RENTAL_STATUSES.DECLINED
          ? null
          : `rental is ${rental.status}`;
      case NOTIFICATION_TYPES.BOOKING_CANCELLED:
        return rental.status === RENTAL_STATUSES.CANCELLED
          ? null
          : `rental is ${rental.status}`;
      case NOTIFICATION_TYPES.REQUEST_EXPIRED:
        return rental.status === RENTAL_STATUSES.EXPIRED
          ? null
          : `rental is ${rental.status}`;
      case NOTIFICATION_TYPES.MEETUP_PROPOSED:
        return this.checkProposal(
          event,
          rental,
          MEETUP_STATUSES.PROPOSED,
          false
        );
      case NOTIFICATION_TYPES.MEETUP_CONFIRMED:
        return this.checkProposal(
          event,
          rental,
          MEETUP_STATUSES.CONFIRMED,
          false
        );
      case NOTIFICATION_TYPES.MEETUP_REMINDER_SOON:
      case NOTIFICATION_TYPES.MEETUP_REMINDER_TOMORROW:
        return this.checkProposal(
          event,
          rental,
          MEETUP_STATUSES.CONFIRMED,
          true
        );
      case NOTIFICATION_TYPES.RENTAL_STARTING:
        return PRE_ACTIVATION.has(rental.status)
          ? this.checkNoConfirmedMeetup(rental)
          : `rental is ${rental.status}`;
      case NOTIFICATION_TYPES.RENTAL_STARTED:
        return rental.activatedAt ? null : "handover has not happened";
      case NOTIFICATION_TYPES.RENTAL_ENDING_TOMORROW:
      case NOTIFICATION_TYPES.RENTAL_ENDING_TODAY:
        return rental.status === RENTAL_STATUSES.ACTIVE
          ? null
          : `rental is ${rental.status}`;
      case NOTIFICATION_TYPES.RETURN_REMINDER:
        return rental.status === RENTAL_STATUSES.ACTIVE ||
          rental.status === RENTAL_STATUSES.RETURN_PENDING
          ? null
          : `rental is ${rental.status}`;
      case NOTIFICATION_TYPES.RETURN_PENDING:
        return rental.status === RENTAL_STATUSES.RETURN_PENDING
          ? null
          : `rental is ${rental.status}`;
      case NOTIFICATION_TYPES.RENTAL_COMPLETED:
        return rental.status === RENTAL_STATUSES.COMPLETED
          ? null
          : `rental is ${rental.status}`;
      default:
        return null;
    }
  }

  private async checkProposal(
    event: EventRow,
    rental: RentalRow,
    expectedStatus: string,
    requiresFuture: boolean
  ): Promise<string | null> {
    const proposalId =
      typeof event.payload?.proposalId === "string"
        ? event.payload.proposalId
        : null;
    if (!proposalId) {
      return "meetup proposal is missing";
    }

    const [proposal] = await db
      .select()
      .from(meetupProposals)
      .where(
        and(
          eq(meetupProposals.id, proposalId),
          eq(meetupProposals.rentalId, rental.id)
        )
      )
      .limit(1);

    if (!proposal) {
      return "meetup proposal no longer exists";
    }
    if (proposal.status !== expectedStatus) {
      return `meetup is ${proposal.status}`;
    }
    if (requiresFuture && proposal.scheduledAt.getTime() < Date.now()) {
      return "meetup time has passed";
    }
    return null;
  }

  private async checkNoConfirmedMeetup(
    rental: RentalRow
  ): Promise<string | null> {
    const [confirmed] = await db
      .select({ id: meetupProposals.id })
      .from(meetupProposals)
      .where(
        and(
          eq(meetupProposals.rentalId, rental.id),
          eq(meetupProposals.status, MEETUP_STATUSES.CONFIRMED)
        )
      )
      .limit(1);

    return confirmed ? "a meetup is already confirmed" : null;
  }
}
