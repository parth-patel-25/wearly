import { Injectable } from "@nestjs/common";
import { db } from "@wearly/db/client";
import { notificationDeliveries } from "@wearly/db/schema/notification-deliveries";
import type {
  ListNotificationsQuery,
  ListNotificationsResponse,
  NotificationInboxItem,
} from "@wearly/shared/api/types";
import {
  NOTIFICATION_DELIVERY_STATUSES,
  type NotificationCategory,
  type NotificationPriority,
  type NotificationType,
} from "@wearly/shared/enums";
import { and, count, desc, eq, inArray, isNull } from "drizzle-orm";

/**
 * The inbox read model.
 *
 * It only reads deliveries the pipeline actually produced — the inbox never
 * invents a row, and an empty list is an honest empty state. Read state is on
 * the delivery, so marking read never touches the event or the provider.
 */
@Injectable()
export class NotificationInboxService {
  async list(
    userId: string,
    query: ListNotificationsQuery
  ): Promise<ListNotificationsResponse> {
    const where = and(
      eq(notificationDeliveries.userId, userId),
      inArray(notificationDeliveries.status, [
        NOTIFICATION_DELIVERY_STATUSES.SENT,
        NOTIFICATION_DELIVERY_STATUSES.DELIVERED,
      ])
    );

    const [rows, totals, unread] = await Promise.all([
      db
        .select()
        .from(notificationDeliveries)
        .where(where)
        .orderBy(desc(notificationDeliveries.createdAt))
        .limit(query.limit)
        .offset(query.offset),
      db.select({ value: count() }).from(notificationDeliveries).where(where),
      this.unreadCount(userId),
    ]);

    return {
      items: rows.map((row) => this.toItem(row)),
      limit: query.limit,
      offset: query.offset,
      total: totals[0]?.value ?? 0,
      unreadCount: unread,
    };
  }

  async unreadCount(userId: string): Promise<number> {
    const [row] = await db
      .select({ value: count() })
      .from(notificationDeliveries)
      .where(
        and(
          eq(notificationDeliveries.userId, userId),
          inArray(notificationDeliveries.status, [
            NOTIFICATION_DELIVERY_STATUSES.SENT,
            NOTIFICATION_DELIVERY_STATUSES.DELIVERED,
          ]),
          isNull(notificationDeliveries.readAt)
        )
      );
    return row?.value ?? 0;
  }

  async markRead(userId: string, id: string): Promise<void> {
    await db
      .update(notificationDeliveries)
      .set({ readAt: new Date(), updatedAt: new Date() })
      .where(
        and(
          eq(notificationDeliveries.id, id),
          eq(notificationDeliveries.userId, userId),
          inArray(notificationDeliveries.status, [
            NOTIFICATION_DELIVERY_STATUSES.SENT,
            NOTIFICATION_DELIVERY_STATUSES.DELIVERED,
          ]),
          isNull(notificationDeliveries.readAt)
        )
      );
  }

  async markAllRead(userId: string): Promise<void> {
    await db
      .update(notificationDeliveries)
      .set({ readAt: new Date(), updatedAt: new Date() })
      .where(
        and(
          eq(notificationDeliveries.userId, userId),
          inArray(notificationDeliveries.status, [
            NOTIFICATION_DELIVERY_STATUSES.SENT,
            NOTIFICATION_DELIVERY_STATUSES.DELIVERED,
          ]),
          isNull(notificationDeliveries.readAt)
        )
      );
  }

  async reportOpened(userId: string, id: string): Promise<void> {
    await db
      .update(notificationDeliveries)
      .set({ openedAt: new Date(), updatedAt: new Date() })
      .where(
        and(
          eq(notificationDeliveries.id, id),
          eq(notificationDeliveries.userId, userId),
          isNull(notificationDeliveries.openedAt)
        )
      );
  }

  async reportAction(
    userId: string,
    id: string,
    action: string
  ): Promise<void> {
    await db
      .update(notificationDeliveries)
      .set({
        actionTaken: action,
        actionTakenAt: new Date(),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(notificationDeliveries.id, id),
          eq(notificationDeliveries.userId, userId)
        )
      );
  }

  private toItem(
    row: typeof notificationDeliveries.$inferSelect
  ): NotificationInboxItem {
    return {
      body: row.body,
      category: row.category as NotificationCategory,
      createdAt: row.createdAt.toISOString(),
      data: row.data,
      deepLink: row.deepLink,
      id: row.id,
      priority: row.priority as NotificationPriority,
      readAt: row.readAt?.toISOString() ?? null,
      title: row.title,
      type: row.type as NotificationType,
    };
  }
}
