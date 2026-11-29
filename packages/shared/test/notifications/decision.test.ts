import { describe, expect, test } from "bun:test";
import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_PRIORITIES,
} from "../../src/enums/index.js";
import {
  decideSend,
  isWithinQuietHours,
  nextQuietHoursEnd,
  parseClock,
  pickVariant,
  stableVariantIndex,
  zonedMinutesOfDay,
} from "../../src/notifications/decision.js";
import type {
  NotificationPolicyConfig,
  NotificationTemplateVariant,
} from "../../src/notifications/types.js";

const config: NotificationPolicyConfig = {
  dailyCap: 6,
  deferMediumDuringQuietHours: true,
  minRetentionGapMinutes: 360,
  quietHoursEnd: "08:00",
  quietHoursStart: "22:00",
  retentionSuppressionMinutes: 180,
};

const quiet = { enabled: true, end: "08:00", start: "22:00" };

const at = (iso: string) => new Date(iso);

const baseInput = {
  category: NOTIFICATION_CATEGORIES.TRANSACTIONAL,
  config,
  hasPush: true,
  lastRetentionSentAt: null,
  lastTransactionalSentAt: null,
  now: at("2026-11-26T12:00:00.000Z"),
  priority: NOTIFICATION_PRIORITIES.MEDIUM,
  quietHours: quiet,
  sentLast24Hours: 0,
  timeZone: "UTC",
} as const;

describe("parseClock", () => {
  test("reads a valid clock time", () => {
    expect(parseClock("22:00")).toBe(1320);
    expect(parseClock("07:05")).toBe(425);
  });

  test("rejects malformed values instead of throwing", () => {
    expect(parseClock("25:00")).toBeNull();
    expect(parseClock("nope")).toBeNull();
    expect(parseClock("")).toBeNull();
  });
});

describe("zonedMinutesOfDay", () => {
  test("uses the requested timezone", () => {
    expect(zonedMinutesOfDay(at("2026-11-26T12:00:00.000Z"), "UTC")).toBe(720);
    expect(
      zonedMinutesOfDay(at("2026-11-26T12:00:00.000Z"), "Asia/Kolkata")
    ).toBe(1050);
  });

  test("falls back to UTC for an unknown timezone", () => {
    expect(zonedMinutesOfDay(at("2026-11-26T12:00:00.000Z"), "Mars/Base")).toBe(
      720
    );
  });
});

describe("quiet hours", () => {
  test("handles a daytime window", () => {
    const window = { enabled: true, end: "14:00", start: "12:00" };
    expect(
      isWithinQuietHours(at("2026-11-26T13:00:00.000Z"), window, "UTC")
    ).toBe(true);
    expect(
      isWithinQuietHours(at("2026-11-26T15:00:00.000Z"), window, "UTC")
    ).toBe(false);
  });

  test("handles an overnight window across midnight", () => {
    expect(
      isWithinQuietHours(at("2026-11-26T23:00:00.000Z"), quiet, "UTC")
    ).toBe(true);
    expect(
      isWithinQuietHours(at("2026-11-27T07:59:00.000Z"), quiet, "UTC")
    ).toBe(true);
    expect(
      isWithinQuietHours(at("2026-11-27T08:00:00.000Z"), quiet, "UTC")
    ).toBe(false);
    expect(
      isWithinQuietHours(at("2026-11-26T21:59:00.000Z"), quiet, "UTC")
    ).toBe(false);
  });

  test("a disabled or empty window never suppresses", () => {
    expect(
      isWithinQuietHours(
        at("2026-11-26T23:00:00.000Z"),
        { ...quiet, enabled: false },
        "UTC"
      )
    ).toBe(false);
    expect(
      isWithinQuietHours(
        at("2026-11-26T23:00:00.000Z"),
        { enabled: true, end: "22:00", start: "22:00" },
        "UTC"
      )
    ).toBe(false);
  });

  test("next close is the following morning", () => {
    expect(
      nextQuietHoursEnd(at("2026-11-26T23:00:00.000Z"), quiet, "UTC")
    ).toEqual(at("2026-11-27T08:00:00.000Z"));
  });
});

describe("decideSend", () => {
  test("sends a transactional medium outside quiet hours", () => {
    expect(decideSend({ ...baseInput })).toEqual({
      deliverAt: baseInput.now,
      send: true,
    });
  });

  test("inbox-only never defers and ignores the cap", () => {
    expect(
      decideSend({
        ...baseInput,
        hasPush: false,
        now: at("2026-11-26T23:00:00.000Z"),
        sentLast24Hours: 99,
      })
    ).toEqual({ deliverAt: at("2026-11-26T23:00:00.000Z"), send: true });
  });

  test("HIGH bypasses quiet hours", () => {
    expect(
      decideSend({
        ...baseInput,
        now: at("2026-11-26T23:00:00.000Z"),
        priority: NOTIFICATION_PRIORITIES.HIGH,
      })
    ).toEqual({ deliverAt: at("2026-11-26T23:00:00.000Z"), send: true });
  });

  test("MEDIUM defers to the quiet window end", () => {
    const decision = decideSend({
      ...baseInput,
      now: at("2026-11-26T23:00:00.000Z"),
    });
    expect(decision.send).toBe(false);
    if (decision.send) {
      return;
    }
    expect(decision.reason).toBe("quiet_hours");
    expect(decision.retryAt).toEqual(at("2026-11-27T08:00:00.000Z"));
  });

  test("LOW defers even when MEDIUM is configured to send", () => {
    const decision = decideSend({
      ...baseInput,
      config: { ...config, deferMediumDuringQuietHours: false },
      now: at("2026-11-26T23:00:00.000Z"),
      priority: NOTIFICATION_PRIORITIES.LOW,
    });
    expect(decision.send).toBe(false);
  });

  test("the daily cap is absolute", () => {
    const decision = decideSend({ ...baseInput, sentLast24Hours: 6 });
    expect(decision.send).toBe(false);
    if (!decision.send) {
      expect(decision.reason).toBe("daily_cap");
    }
  });

  test("retention is suppressed by a recent transactional send", () => {
    const decision = decideSend({
      ...baseInput,
      category: NOTIFICATION_CATEGORIES.RETENTION,
      lastTransactionalSentAt: at("2026-11-26T11:00:00.000Z"),
      priority: NOTIFICATION_PRIORITIES.LOW,
    });
    expect(decision.send).toBe(false);
    if (!decision.send) {
      expect(decision.reason).toBe("transactional_recent");
      expect(decision.retryAt).toEqual(at("2026-11-26T14:00:00.000Z"));
    }
  });

  test("retention respects the minimum gap", () => {
    const decision = decideSend({
      ...baseInput,
      category: NOTIFICATION_CATEGORIES.RETENTION,
      lastRetentionSentAt: at("2026-11-26T09:00:00.000Z"),
      priority: NOTIFICATION_PRIORITIES.LOW,
    });
    expect(decision.send).toBe(false);
    if (!decision.send) {
      expect(decision.reason).toBe("min_gap");
    }
  });

  test("retention sends once both windows have passed", () => {
    expect(
      decideSend({
        ...baseInput,
        category: NOTIFICATION_CATEGORIES.RETENTION,
        lastRetentionSentAt: at("2026-11-25T09:00:00.000Z"),
        lastTransactionalSentAt: at("2026-11-25T09:00:00.000Z"),
        priority: NOTIFICATION_PRIORITIES.LOW,
      }).send
    ).toBe(true);
  });
});

describe("variant selection", () => {
  const variants: NotificationTemplateVariant[] = [
    { body: "A", id: "a", title: "A" },
    { body: "B", id: "b", title: "B" },
  ];

  test("is stable for the same user and template", () => {
    const first = stableVariantIndex("user-1:template", variants.length);
    expect(stableVariantIndex("user-1:template", variants.length)).toBe(first);
    expect(first).toBeGreaterThanOrEqual(0);
    expect(first).toBeLessThan(variants.length);
  });

  test("returns a variant, and null for an empty list", () => {
    expect(pickVariant("seed", variants)).not.toBeNull();
    expect(pickVariant("seed", [])).toBeNull();
  });
});
