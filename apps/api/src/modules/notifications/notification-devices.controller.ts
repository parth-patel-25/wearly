import { Body, Controller, Post } from "@nestjs/common";
import type { UserSession } from "@thallesp/nestjs-better-auth";
import { Session } from "@thallesp/nestjs-better-auth";
import {
  registerDeviceSchema,
  revokeDeviceSchema,
} from "@wearly/shared/api/schemas";
import type {
  RegisterDeviceInput,
  RevokeDeviceInput,
} from "@wearly/shared/api/types";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import { NotificationDevicesService } from "./notification-devices.service.js";
import { NotificationPreferencesService } from "./notification-preferences.service.js";

@Controller("notifications/devices")
export class NotificationDevicesController {
  constructor(
    private readonly devices: NotificationDevicesService,
    private readonly preferences: NotificationPreferencesService
  ) {}

  @Post()
  async register(
    @Session() session: UserSession,
    @Body(new ZodValidationPipe(registerDeviceSchema)) body: RegisterDeviceInput
  ): Promise<void> {
    await this.devices.register(session.user.id, body);
    if (body.timezone) {
      await this.preferences.setTimeZone(session.user.id, body.timezone);
    }
  }

  /** Sign-out and a revoked OS permission both land here. */
  @Post("revoke")
  revoke(
    @Session() session: UserSession,
    @Body(new ZodValidationPipe(revokeDeviceSchema)) body: RevokeDeviceInput
  ): Promise<void> {
    return this.devices.revoke(session.user.id, body);
  }
}
