import { describe, expect, test } from "bun:test";
import {
  DEEP_LINKS,
  deepLinkPath,
  isWearlyDeepLink,
  parseNotificationRoute,
} from "../../src/notifications/deep-links.js";

const RENTAL_ID = "0f8fad5b-d9cb-469f-a165-70867728950e";
const LISTING_ID = "7c9e6679-7425-40de-944b-e07fc1f90ae7";

describe("deep link builders", () => {
  test("build canonical Wearly links", () => {
    expect(DEEP_LINKS.rental(RENTAL_ID)).toBe(`wearly:///rental/${RENTAL_ID}`);
    expect(DEEP_LINKS.notificationSettings).toBe(
      "wearly:///settings/notifications"
    );
  });

  test("extract the path half", () => {
    expect(deepLinkPath(`wearly:///rental/${RENTAL_ID}`)).toBe(
      `/rental/${RENTAL_ID}`
    );
    expect(deepLinkPath(`/rental/${RENTAL_ID}`)).toBe(`/rental/${RENTAL_ID}`);
  });
});

describe("parseNotificationRoute", () => {
  test("accepts the full link and the bare path", () => {
    expect(parseNotificationRoute(`wearly:///rental/${RENTAL_ID}`)).toEqual({
      params: { id: RENTAL_ID },
      pathname: "/rental/[id]",
    });
    expect(parseNotificationRoute(`/product/${LISTING_ID}`)).toEqual({
      params: { id: LISTING_ID },
      pathname: "/product/[id]",
    });
  });

  test("accepts the two-slash form some platforms produce", () => {
    expect(parseNotificationRoute(`wearly://rental/${RENTAL_ID}`)).toEqual({
      params: { id: RENTAL_ID },
      pathname: "/rental/[id]",
    });
  });

  test("accepts static destinations", () => {
    expect(parseNotificationRoute("wearly:///notifications")).toEqual({
      pathname: "/notifications",
    });
    expect(parseNotificationRoute("/settings/notifications")).toEqual({
      pathname: "/settings/notifications",
    });
    expect(parseNotificationRoute("wearly:///activity")).toEqual({
      pathname: "/activity",
    });
  });

  test("rejects unknown destinations, malformed ids and non-strings", () => {
    expect(parseNotificationRoute("wearly:///admin")).toBeNull();
    expect(parseNotificationRoute("wearly:///rental/not-a-uuid")).toBeNull();
    expect(parseNotificationRoute("https://wearly.app/rental/x")).toBeNull();
    expect(parseNotificationRoute(null)).toBeNull();
    expect(parseNotificationRoute(42)).toBeNull();
  });

  test("exposes the allowlist check used before reporting", () => {
    expect(isWearlyDeepLink(`wearly:///product/${LISTING_ID}`)).toBe(true);
    expect(isWearlyDeepLink("wearly:///somewhere-else")).toBe(false);
  });
});
