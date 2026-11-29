import { Body, Controller, Get, Patch } from "@nestjs/common";
import type { UserSession } from "@thallesp/nestjs-better-auth";
import { Session } from "@thallesp/nestjs-better-auth";
import { updateNotificationPreferencesSchema } from "@wearly/shared/api/schemas";
import type {
  NotificationPreferences,
  UpdateNotificationPreferencesInput,
} from "@wearly/shared/api/types";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import { NotificationPreferencesService } from "./notification-preferences.service.js";

@Controller("notifications/preferences")
export class NotificationPreferencesController {
  constructor(private readonly preferences: NotificationPreferencesService) {}

  @Get()
  async get(@Session() session: UserSession): Promise<NotificationPreferences> {
    const { timezone: _timezone, ...preferences } = await this.preferences.get(
      session.user.id
    );
    return preferences;
  }

  @Patch()
  async update(
    @Session() session: UserSession,
    @Body(new ZodValidationPipe(updateNotificationPreferencesSchema))
    body: UpdateNotificationPreferencesInput
  ): Promise<NotificationPreferences> {
    const { timezone: _timezone, ...preferences } =
      await this.preferences.update(session.user.id, body);
    return preferences;
  }
}
