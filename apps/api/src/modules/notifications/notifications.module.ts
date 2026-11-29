import { Module } from "@nestjs/common";
import { NotificationConfig } from "./notification-config.js";
import { NotificationCronGuard } from "./notification-cron.guard.js";
import { NotificationDecisionService } from "./notification-decision.service.js";
import { NotificationDevicesController } from "./notification-devices.controller.js";
import { NotificationDevicesService } from "./notification-devices.service.js";
import { NotificationDispatchService } from "./notification-dispatch.service.js";
import { NotificationEventsService } from "./notification-events.service.js";
import { NotificationInboxController } from "./notification-inbox.controller.js";
import { NotificationInboxService } from "./notification-inbox.service.js";
import { NotificationInternalController } from "./notification-internal.controller.js";
import { NotificationPreferencesController } from "./notification-preferences.controller.js";
import { NotificationPreferencesService } from "./notification-preferences.service.js";
import { NotificationReceiptsService } from "./notification-receipts.service.js";
import { NotificationRevalidationService } from "./notification-revalidation.service.js";
import { NotificationSchedulerService } from "./notification-scheduler.service.js";
import { NotificationTemplatesService } from "./notification-templates.service.js";
import { NotificationTestService } from "./notification-test.service.js";
import { ExpoPushProvider } from "./providers/expo-push.provider.js";
import { NoopPushProvider } from "./providers/noop-push.provider.js";
import { PUSH_PROVIDER } from "./providers/push-provider.js";
import { RentalNotificationEventsService } from "./rental-notification-events.service.js";

/**
 * Notifications, in one module.
 *
 * It reads rental tables directly for revalidation and has no dependency on
 * `RentalsModule`, so the direction is always rentals → notifications. That is
 * what keeps the emitter callable inside a rental transaction without a
 * circular import.
 */
@Module({
  controllers: [
    NotificationDevicesController,
    NotificationInboxController,
    NotificationPreferencesController,
    NotificationInternalController,
  ],
  exports: [RentalNotificationEventsService],
  providers: [
    NotificationConfig,
    NotificationCronGuard,
    NotificationDecisionService,
    NotificationDevicesService,
    NotificationDispatchService,
    NotificationEventsService,
    NotificationInboxService,
    NotificationPreferencesService,
    NotificationReceiptsService,
    NotificationRevalidationService,
    NotificationSchedulerService,
    NotificationTemplatesService,
    NotificationTestService,
    RentalNotificationEventsService,
    NoopPushProvider,
    ExpoPushProvider,
    {
      inject: [NotificationConfig, ExpoPushProvider, NoopPushProvider],
      provide: PUSH_PROVIDER,
      useFactory: (
        config: NotificationConfig,
        expo: ExpoPushProvider,
        noop: NoopPushProvider
      ) => (config.pushActive ? expo : noop),
    },
  ],
})
export class NotificationsModule {}
