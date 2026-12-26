import { describe, expect, test } from "bun:test";
import { coarseAreaLabel } from "../../src/geo/area-label";

describe("coarseAreaLabel", () => {
  test("keeps an ordinary area", () => {
    expect(coarseAreaLabel("Bandra West")).toBe("Bandra West");
    expect(coarseAreaLabel(" Bandra West, Mumbai ")).toBe(
      "Bandra West, Mumbai"
    );
  });

  test("drops house, road and postal numbers", () => {
    expect(
      coarseAreaLabel("12/4 Example Park, Lake Nagar, 80 Feet Road, Rajkot")
    ).toBe("Lake Nagar, Rajkot");
    expect(coarseAreaLabel("Rajkot, 360001")).toBe("Rajkot");
    expect(coarseAreaLabel("१२ Example Park, Rajkot")).toBe("Rajkot");
  });

  test("keeps only the broadest two parts", () => {
    expect(coarseAreaLabel("Rose Villa, Hill Road, Bandra, Mumbai")).toBe(
      "Bandra, Mumbai"
    );
  });

  test("is null when nothing safe remains", () => {
    expect(coarseAreaLabel("Flat 12")).toBeNull();
    expect(coarseAreaLabel("")).toBeNull();
    expect(coarseAreaLabel(null)).toBeNull();
  });
});
