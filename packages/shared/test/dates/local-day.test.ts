import { afterAll, describe, expect, test } from "bun:test";
import { toLocalIsoDay } from "../../src/dates/local-day";

/** `bun test` runs in UTC unless TZ is set, so that is what to restore. */
const originalZone = process.env.TZ ?? "UTC";

describe("toLocalIsoDay", () => {
  afterAll(() => {
    process.env.TZ = originalZone;
  });

  for (const zone of ["Asia/Kolkata", "UTC", "America/Los_Angeles"]) {
    test(`keeps the local day at both ends of the day in ${zone}`, () => {
      process.env.TZ = zone;
      expect(toLocalIsoDay(new Date(2026, 11, 1))).toBe("2026-12-01");
      expect(toLocalIsoDay(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31");
    });
  }

  test("the test zone really differs from UTC", () => {
    process.env.TZ = "Asia/Kolkata";
    const midnight = new Date(2026, 11, 1);
    expect(midnight.toISOString().slice(0, 10)).toBe("2026-11-30");
    expect(toLocalIsoDay(midnight)).toBe("2026-12-01");
  });
});
