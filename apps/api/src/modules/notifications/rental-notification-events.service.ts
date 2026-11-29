import { Injectable } from "@nestjs/common";
import type { meetupProposals } from "@wearly/db/schema/meetups";
import type { rentals } from "@wearly/db/schema/rentals";
import {
  NOTIFICATION_CHANNELS,
  NOTIFICATION_PRIORITIES,
  NOTIFICATION_TYPES,
} from "@wearly/shared/enums";
import type { NotificationTx } from "./notification-db.js";
import { NotificationDispatchService } from "./notification-dispatch.service.js";
import { NotificationEventsService } from "./notification-events.service.js";
import {
  acceptanceEvents,
  endingEvents,
  meetupEvent,
  meetupReminderEvents,
  rentalEvent,
  requestEvents,
} from "./rental-notification-builders.js";
import {
  copyFor,
  immediate,
  otherParty,
} from "./rental-notification-context.js";

type RentalRow = typeof rentals.$inferSelect;
type ProposalRow = typeof meetupProposals.$inferSelect;
const { MEDIUM } = NOTIFICATION_PRIORITIES;
const { INBOX, PUSH } = NOTIFICATION_CHANNELS;

/**
 * Turns rental transitions into notification events.
 *
 * Callers pass their transaction, so the event and the state change commit
 * together; they then call `dispatch` after commit. Reminders are rows with a
 * future `due_at`, never timers, and stale ones are cancelled by the transition
 * that makes them irrelevant.
 */
@Injectable()
export class RentalNotificationEventsService {
  constructor(
    private readonly events: NotificationEventsService,
    private readonly dispatcher: NotificationDispatchService
  ) {}

  async onRequestCreated(
    tx: NotificationTx,
    rental: RentalRow
  ): Promise<string[]> {
    const copy = await copyFor(tx, rental);
    return immediate(
      await this.events.emitMany(tx, requestEvents(rental, copy))
    );
  }

  async onRequestAccepted(
    tx: NotificationTx,
    rental: RentalRow,
    actorId: string
  ): Promise<string[]> {
    const copy = await copyFor(tx, rental);
    await this.events.cancelByPrefix(
      tx,
      `rental:${rental.id}:request_awaiting_response`
    );
    return immediate(
      await this.events.emitMany(tx, acceptanceEvents(rental, copy, actorId))
    );
  }

  onRequestDeclined(
    tx: NotificationTx,
    rental: RentalRow,
    actorId: string
  ): Promise<string[]> {
    return this.oneOff(tx, rental, rental.renterId, actorId, {
      priority: MEDIUM,
      type: NOTIFICATION_TYPES.BOOKING_REJECTED,
    });
  }

  onRequestCancelled(
    tx: NotificationTx,
    rental: RentalRow,
    actorId: string
  ): Promise<string[]> {
    return this.oneOff(tx, rental, otherParty(rental, actorId), actorId, {
      priority: MEDIUM,
      type: NOTIFICATION_TYPES.BOOKING_CANCELLED,
    });
  }

  onRequestExpired(tx: NotificationTx, rental: RentalRow): Promise<string[]> {
    return this.oneOff(tx, rental, rental.renterId, undefined, {
      priority: MEDIUM,
      type: NOTIFICATION_TYPES.REQUEST_EXPIRED,
    });
  }

  async onMeetupProposed(
    tx: NotificationTx,
    rental: RentalRow,
    proposal: ProposalRow
  ): Promise<string[]> {
    const copy = await copyFor(tx, rental);
    await this.events.cancelByPrefix(tx, `rental:${rental.id}:meetup:`);
    return immediate(
      await this.events.emitMany(
        tx,
        meetupReminderEvents(rental, proposal, copy)
      )
    );
  }

  async onMeetupConfirmed(
    tx: NotificationTx,
    rental: RentalRow,
    proposal: ProposalRow,
    actorId: string
  ): Promise<string[]> {
    const copy = await copyFor(tx, rental);
    await this.events.cancelByPrefix(
      tx,
      `rental:${rental.id}:rental_starting:`
    );
    return immediate(
      await this.events.emitMany(tx, [
        meetupEvent(rental, proposal, copy, proposal.proposedById, {
          actorId,
          channels: [PUSH, INBOX],
          priority: MEDIUM,
          type: NOTIFICATION_TYPES.MEETUP_CONFIRMED,
        }),
      ])
    );
  }

  async onHandoverConfirmed(
    tx: NotificationTx,
    rental: RentalRow,
    actorId: string
  ): Promise<string[]> {
    const copy = await copyFor(tx, rental);
    await this.events.cancelByPrefix(tx, `rental:${rental.id}:meetup:`);
    await this.events.cancelByPrefix(
      tx,
      `rental:${rental.id}:rental_starting:`
    );

    const inputs = [rental.renterId, rental.lenderId].map((userId) =>
      rentalEvent(rental, userId, copy, {
        actorId,
        channels: [PUSH, INBOX],
        priority: MEDIUM,
        type: NOTIFICATION_TYPES.RENTAL_STARTED,
      })
    );
    inputs.push(...endingEvents(rental, copy));

    return immediate(await this.events.emitMany(tx, inputs));
  }

  async onReturnsFlagged(
    tx: NotificationTx,
    rows: RentalRow[]
  ): Promise<string[]> {
    const ids: string[] = [];
    for (const rental of rows) {
      // biome-ignore lint/performance/noAwaitInLoops: each rental is a separate reminder batch inside one transaction; order keeps dedupe keys stable.
      const copy = await copyFor(tx, rental);
      await this.events.cancelByPrefix(tx, `rental:${rental.id}:rental_ending`);
      await this.events.cancelByPrefix(
        tx,
        `rental:${rental.id}:return_reminder`
      );
      const inserted = await this.events.emitMany(tx, [
        rentalEvent(rental, rental.lenderId, copy, {
          channels: [PUSH, INBOX],
          priority: MEDIUM,
          type: NOTIFICATION_TYPES.RETURN_PENDING,
        }),
      ]);
      ids.push(...immediate(inserted));
    }
    return ids;
  }

  async onRentalCompleted(
    tx: NotificationTx,
    rental: RentalRow,
    actorId: string
  ): Promise<string[]> {
    const copy = await copyFor(tx, rental);
    await this.cancelReminders(tx, rental.id);
    return immediate(
      await this.events.emitMany(
        tx,
        [rental.renterId, rental.lenderId].map((userId) =>
          rentalEvent(rental, userId, copy, {
            actorId,
            channels: [INBOX],
            priority: MEDIUM,
            type: NOTIFICATION_TYPES.RENTAL_COMPLETED,
          })
        )
      )
    );
  }

  /** Immediate path after commit. Scheduled reminders wait for the tick. */
  async dispatch(eventIds: string[]): Promise<void> {
    await this.dispatcher.dispatchNow(eventIds);
  }

  private async oneOff(
    tx: NotificationTx,
    rental: RentalRow,
    userId: string,
    actorId: string | undefined,
    options: { priority: typeof MEDIUM; type: string }
  ): Promise<string[]> {
    const copy = await copyFor(tx, rental);
    await this.cancelReminders(tx, rental.id);
    return immediate(
      await this.events.emitMany(tx, [
        rentalEvent(rental, userId, copy, {
          actorId,
          channels: [PUSH, INBOX],
          priority: options.priority,
          type: options.type,
        }),
      ])
    );
  }

  private async cancelReminders(
    tx: NotificationTx,
    rentalId: string
  ): Promise<void> {
    for (const suffix of [
      "request_awaiting_response",
      "rental_starting",
      "meetup",
      "rental_ending",
      "return_reminder",
    ]) {
      // biome-ignore lint/performance/noAwaitInLoops: prefixes share one transaction and must be cancelled in a deterministic order.
      await this.events.cancelByPrefix(tx, `rental:${rentalId}:${suffix}`);
    }
  }
}
