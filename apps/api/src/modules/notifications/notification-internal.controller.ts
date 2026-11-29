import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { AllowAnonymous } from "@thallesp/nestjs-better-auth";
import { testNotificationSchema } from "@wearly/shared/api/schemas";
import type {
  NotificationTickResponse,
  TestNotificationInput,
} from "@wearly/shared/api/types";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import { NotificationCronGuard } from "./notification-cron.guard.js";
import { NotificationSchedulerService } from "./notification-scheduler.service.js";
import { NotificationTestService } from "./notification-test.service.js";

/**
 * Machine endpoints. Anonymous because GitHub Actions has no user session, and
 * guarded by a single shared secret instead.
 */
@AllowAnonymous()
@UseGuards(NotificationCronGuard)
@Controller("internal/notifications")
export class NotificationInternalController {
  constructor(
    private readonly scheduler: NotificationSchedulerService,
    private readonly test: NotificationTestService
  ) {}

  @Post("tick")
  tick(): Promise<NotificationTickResponse> {
    return this.scheduler.tick();
  }

  @Post("test")
  sendTest(
    @Body(new ZodValidationPipe(testNotificationSchema))
    body: TestNotificationInput
  ): Promise<{ eventId: string | null }> {
    return this.test.send(body);
  }
}
