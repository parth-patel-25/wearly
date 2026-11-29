import type { meetupProposals } from "@wearly/db/schema/meetups";
import type { rentals } from "@wearly/db/schema/rentals";
import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_CHANNELS,
  NOTIFICATION_PRIORITIES,
  NOTIFICATION_TYPES,
} from "@wearly/shared/enums";
import type { NotificationEventInput } from "@wearly/shared/notifications/types";
import {
  type CopyContext,
  dedupeKey,
  future,
  rentalPayload,
} from "./rental-notification-context.js";

type RentalRow = typeof rentals.$inferSelect;
type ProposalRow = typeof meetupProposals.$inferSelect;
type Priority =
  (typeof NOTIFICATION_PRIORITIES)[keyof typeof NOTIFICATION_PRIORITIES];
type Channel =
  (typeof NOTIFICATION_CHANNELS)[keyof typeof NOTIFICATION_CHANNELS];

const { TRANSACTIONAL } = NOTIFICATION_CATEGORIES;
const { HIGH, MEDIUM } = NOTIFICATION_PRIORITIES;
const { INBOX, PUSH } = NOTIFICATION_CHANNELS;
const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

export interface EventOptions {
  actorId?: string;
  channels: Channel[];
  dueAt?: Date;
  priority: Priority;
  type: string;
}

/**
 * Pure event construction: rental → typed intent.
 *
 * Keeping this out of the service means every rule about *when* a reminder
 * exists is testable without a database, and the service reads as a list of
 * transitions instead of payload plumbing.
 */
export function rentalEvent(
  rental: RentalRow,
  userId: string,
  copy: CopyContext,
  options: EventOptions
): NotificationEventInput {
  return {
    actorId: options.actorId,
    category: TRANSACTIONAL,
    channels: options.channels,
    dedupeKey: dedupeKey(rental.id, options.type, userId),
    dueAt: options.dueAt,
    entityId: rental.id,
    entityType: "rental",
    payload: rentalPayload(rental, copy, userId),
    priority: options.priority,
    type: options.type as NotificationEventInput["type"],
    userId,
  };
}

export function meetupEvent(
  rental: RentalRow,
  proposal: ProposalRow,
  copy: CopyContext,
  userId: string,
  options: EventOptions
): NotificationEventInput {
  return {
    ...rentalEvent(rental, userId, copy, {
      ...options,
      actorId: options.actorId ?? proposal.proposedById,
    }),
    dedupeKey: dedupeKey(
      rental.id,
      `meetup:${proposal.id}:${options.type}`,
      userId
    ),
    payload: {
      ...rentalPayload(rental, copy, userId),
      areaLabel: proposal.areaLabel,
      placeName: proposal.placeName,
      proposalId: proposal.id,
      scheduledAt: proposal.scheduledAt.toISOString(),
    },
  };
}

export function requestEvents(
  rental: RentalRow,
  copy: CopyContext
): NotificationEventInput[] {
  const inputs = [
    rentalEvent(rental, rental.lenderId, copy, {
      actorId: rental.renterId,
      channels: [PUSH, INBOX],
      priority: HIGH,
      type: NOTIFICATION_TYPES.BOOKING_REQUEST_RECEIVED,
    }),
    rentalEvent(rental, rental.renterId, copy, {
      channels: [INBOX],
      priority: MEDIUM,
      type: NOTIFICATION_TYPES.BOOKING_REQUEST_SENT,
    }),
  ];

  const awaiting = future(rental.respondByAt.getTime() - 12 * HOUR_MS);
  if (awaiting) {
    inputs.push(
      rentalEvent(rental, rental.lenderId, copy, {
        channels: [PUSH, INBOX],
        dueAt: awaiting,
        priority: MEDIUM,
        type: NOTIFICATION_TYPES.REQUEST_AWAITING_RESPONSE,
      })
    );
  }
  return inputs;
}

export function acceptanceEvents(
  rental: RentalRow,
  copy: CopyContext,
  actorId: string
): NotificationEventInput[] {
  const inputs = [
    rentalEvent(rental, rental.renterId, copy, {
      actorId,
      channels: [PUSH, INBOX],
      priority: HIGH,
      type: NOTIFICATION_TYPES.BOOKING_ACCEPTED,
    }),
    rentalEvent(rental, rental.lenderId, copy, {
      actorId,
      channels: [PUSH, INBOX],
      priority: MEDIUM,
      type: NOTIFICATION_TYPES.BOOKING_CONFIRMED,
    }),
  ];

  const startAt = future(
    new Date(`${rental.startDate}T09:00:00.000Z`).getTime() - DAY_MS
  );
  if (startAt) {
    for (const userId of [rental.renterId, rental.lenderId]) {
      inputs.push(
        rentalEvent(rental, userId, copy, {
          channels: [PUSH, INBOX],
          dueAt: startAt,
          priority: MEDIUM,
          type: NOTIFICATION_TYPES.RENTAL_STARTING,
        })
      );
    }
  }
  return inputs;
}

export function meetupReminderEvents(
  rental: RentalRow,
  proposal: ProposalRow,
  copy: CopyContext
): NotificationEventInput[] {
  const inputs: NotificationEventInput[] = [
    meetupEvent(
      rental,
      proposal,
      copy,
      otherParty(rental, proposal.proposedById),
      {
        channels: [PUSH, INBOX],
        priority: MEDIUM,
        type: NOTIFICATION_TYPES.MEETUP_PROPOSED,
      }
    ),
  ];

  for (const userId of [rental.renterId, rental.lenderId]) {
    for (const [type, offset] of [
      [NOTIFICATION_TYPES.MEETUP_REMINDER_TOMORROW, -DAY_MS],
      [NOTIFICATION_TYPES.MEETUP_REMINDER_SOON, -3 * HOUR_MS],
    ] as const) {
      const dueAt = future(proposal.scheduledAt.getTime() + offset);
      if (dueAt) {
        inputs.push(
          meetupEvent(rental, proposal, copy, userId, {
            channels: [PUSH, INBOX],
            dueAt,
            priority: MEDIUM,
            type,
          })
        );
      }
    }
  }
  return inputs;
}

export function endingEvents(
  rental: RentalRow,
  copy: CopyContext
): NotificationEventInput[] {
  const due = rental.returnDueAt;
  if (!due) {
    return [];
  }

  const inputs: NotificationEventInput[] = [];
  for (const [type, offset] of [
    [NOTIFICATION_TYPES.RENTAL_ENDING_TOMORROW, -DAY_MS],
    [NOTIFICATION_TYPES.RENTAL_ENDING_TODAY, -3 * HOUR_MS],
    [NOTIFICATION_TYPES.RETURN_REMINDER, 0],
  ] as const) {
    const dueAt = future(due.getTime() + offset);
    if (dueAt) {
      inputs.push(
        rentalEvent(rental, rental.renterId, copy, {
          channels: [PUSH, INBOX],
          dueAt,
          priority: MEDIUM,
          type,
        })
      );
    }
  }
  return inputs;
}

function otherParty(rental: RentalRow, actorId: string): string {
  return actorId === rental.renterId ? rental.lenderId : rental.renterId;
}
