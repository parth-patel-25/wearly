import { randomUUID } from "node:crypto";
import { Injectable, NotFoundException } from "@nestjs/common";
import { db } from "@wearly/db/client";
import { rentals } from "@wearly/db/schema/rentals";
import type { TestNotificationInput } from "@wearly/shared/api/types";
import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_CHANNELS,
  NOTIFICATION_PRIORITIES,
} from "@wearly/shared/enums";
import { eq } from "drizzle-orm";
import { isProduction } from "../../core/config/env.js";
import { NotificationDispatchService } from "./notification-dispatch.service.js";
import { NotificationEventsService } from "./notification-events.service.js";
import { copyFor, rentalPayload } from "./rental-notification-context.js";

/**
 * Dev-only preview. Sends the chosen template to the rental's renter so copy
 * can be checked on a real device before credentials or a live transition.
 * It is unavailable in production and never bypasses the normal pipeline.
 */
@Injectable()
export class NotificationTestService {
  constructor(
    private readonly events: NotificationEventsService,
    private readonly dispatch: NotificationDispatchService
  ) {}

  async send(
    input: TestNotificationInput
  ): Promise<{ eventId: string | null }> {
    if (isProduction()) {
      throw new NotFoundException();
    }

    const [rental] = await db
      .select()
      .from(rentals)
      .where(eq(rentals.id, input.rentalId))
      .limit(1);
    if (!rental) {
      throw new NotFoundException("Rental not found");
    }

    const copy = await copyFor(db, rental);
    const event = await this.events.emit(db, {
      category: NOTIFICATION_CATEGORIES.TRANSACTIONAL,
      channels: [NOTIFICATION_CHANNELS.PUSH, NOTIFICATION_CHANNELS.INBOX],
      dedupeKey: `test:${randomUUID()}`,
      entityId: rental.id,
      entityType: "rental",
      payload: rentalPayload(rental, copy, rental.renterId),
      priority: NOTIFICATION_PRIORITIES.MEDIUM,
      type: input.type,
      userId: rental.renterId,
    });

    if (event) {
      await this.dispatch.dispatchNow([event.id]);
    }
    return { eventId: event?.id ?? null };
  }
}
