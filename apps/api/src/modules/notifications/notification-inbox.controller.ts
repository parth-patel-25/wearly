import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import type { UserSession } from "@thallesp/nestjs-better-auth";
import { Session } from "@thallesp/nestjs-better-auth";
import {
  idSchema,
  listNotificationsQuerySchema,
  reportNotificationInteractionSchema,
} from "@wearly/shared/api/schemas";
import type {
  ListNotificationsQuery,
  ListNotificationsResponse,
  ReportNotificationInteractionInput,
} from "@wearly/shared/api/types";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import { NotificationInboxService } from "./notification-inbox.service.js";

/**
 * The inbox. Session-scoped and read-mostly: it lists deliveries that already
 * happened and records what the person did with them. It never sends.
 */
@Controller("notifications")
export class NotificationInboxController {
  constructor(private readonly inbox: NotificationInboxService) {}

  @Get()
  list(
    @Session() session: UserSession,
    @Query(new ZodValidationPipe(listNotificationsQuerySchema))
    query: ListNotificationsQuery
  ): Promise<ListNotificationsResponse> {
    return this.inbox.list(session.user.id, query);
  }

  @Post("read-all")
  async readAll(
    @Session() session: UserSession
  ): Promise<{ unreadCount: number }> {
    await this.inbox.markAllRead(session.user.id);
    return { unreadCount: 0 };
  }

  @Post(":id/read")
  read(
    @Session() session: UserSession,
    @Param("id", new ZodValidationPipe(idSchema)) id: string
  ): Promise<void> {
    return this.inbox.markRead(session.user.id, id);
  }

  @Post(":id/opened")
  async opened(
    @Session() session: UserSession,
    @Param("id", new ZodValidationPipe(idSchema)) id: string,
    @Body(new ZodValidationPipe(reportNotificationInteractionSchema))
    body: ReportNotificationInteractionInput
  ): Promise<void> {
    await this.inbox.reportOpened(session.user.id, id);
    // `action_taken` is a real action, not the fact of opening. A tap with no
    // action leaves it null so the funnel stays honest.
    if (body.action) {
      await this.inbox.reportAction(session.user.id, id, body.action);
    }
  }
}
