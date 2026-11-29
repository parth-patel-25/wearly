import { Injectable } from "@nestjs/common";
import { notificationEvents } from "@wearly/db/schema/notification-events";
import type { NotificationType } from "@wearly/shared/enums";
import type {
  NotificationTemplateContext,
  RenderedNotification,
} from "@wearly/shared/notifications/types";
import { TEMPLATES } from "./templates/index.js";

type EventRow = typeof notificationEvents.$inferSelect;

/**
 * Turns an event into the one message a person reads.
 *
 * Copy lives in typed templates, never inline in a service, so a wording change
 * cannot silently alter routing, priority or dedupe behaviour. Rendering is
 * pure: same event, same recipient timezone, same words.
 */
@Injectable()
export class NotificationTemplatesService {
  render(event: EventRow, timeZone: string): RenderedNotification | null {
    const template = TEMPLATES[event.type as NotificationType];
    if (!template) {
      return null;
    }

    const context: NotificationTemplateContext = {
      entityId: event.entityId,
      entityType: event.entityType as "listing" | "rental",
      payload: event.payload ?? {},
      timeZone,
      userId: event.userId,
    };

    const copy = template.copy(context);
    const deepLink = template.deepLink(context);

    return {
      body: copy.body,
      data: { ...template.data(context), deep_link: deepLink },
      deepLink,
      templateId: template.id,
      title: copy.title,
      variant: copy.variant,
    };
  }
}
