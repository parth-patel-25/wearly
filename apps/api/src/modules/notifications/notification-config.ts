import { Injectable } from "@nestjs/common";
import type { NotificationPolicyConfig } from "@wearly/shared/notifications/types";

const DEFAULTS = {
  batchSize: 50,
  dailyCap: 6,
  maxAttempts: 3,
  minRetentionGapMinutes: 360,
  quietHoursEnd: "08:00",
  quietHoursStart: "22:00",
  receiptDelayMinutes: 10,
  retentionSuppressionMinutes: 180,
} as const;

function readInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) {
    return fallback;
  }
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

const CLOCK_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

function readClock(name: string, fallback: string): string {
  const raw = process.env[name]?.trim();
  return raw && CLOCK_PATTERN.test(raw) ? raw : fallback;
}

/**
 * Every limit and switch in one place, read once at boot.
 *
 * `enabled` is the kill switch: events and inbox rows still work, push does
 * not. `pushEnabled` is separate because a deployment can be fully functional
 * through the inbox before Android/iOS credentials exist — the Noop provider
 * makes that an explicit state rather than a failed send.
 */
@Injectable()
export class NotificationConfig {
  readonly enabled = process.env.NOTIFICATIONS_ENABLED !== "false";
  readonly pushEnabled = process.env.NOTIFICATIONS_PUSH_ENABLED === "true";
  readonly expoAccessToken = process.env.EXPO_ACCESS_TOKEN?.trim() || undefined;
  readonly cronSecret = process.env.NOTIFICATION_CRON_SECRET?.trim() || "";
  readonly batchSize = readInt("NOTIFICATION_BATCH_SIZE", DEFAULTS.batchSize);
  readonly maxAttempts = readInt(
    "NOTIFICATION_MAX_ATTEMPTS",
    DEFAULTS.maxAttempts
  );
  readonly dailyCap = readInt("NOTIFICATION_DAILY_CAP", DEFAULTS.dailyCap);
  readonly minRetentionGapMinutes = readInt(
    "NOTIFICATION_MIN_GAP_MINUTES",
    DEFAULTS.minRetentionGapMinutes
  );
  readonly retentionSuppressionMinutes = readInt(
    "NOTIFICATION_RETENTION_SUPPRESSION_MINUTES",
    DEFAULTS.retentionSuppressionMinutes
  );
  readonly quietHoursStart = readClock(
    "NOTIFICATION_QUIET_HOURS_START",
    DEFAULTS.quietHoursStart
  );
  readonly quietHoursEnd = readClock(
    "NOTIFICATION_QUIET_HOURS_END",
    DEFAULTS.quietHoursEnd
  );
  readonly receiptDelayMinutes = readInt(
    "NOTIFICATION_RECEIPT_DELAY_MINUTES",
    DEFAULTS.receiptDelayMinutes
  );

  get pushActive(): boolean {
    return this.enabled && this.pushEnabled;
  }

  get policy(): NotificationPolicyConfig {
    return {
      dailyCap: this.dailyCap,
      deferMediumDuringQuietHours: true,
      minRetentionGapMinutes: this.minRetentionGapMinutes,
      quietHoursEnd: this.quietHoursEnd,
      quietHoursStart: this.quietHoursStart,
      retentionSuppressionMinutes: this.retentionSuppressionMinutes,
    };
  }
}
