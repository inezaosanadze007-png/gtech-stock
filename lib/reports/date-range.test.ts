import { describe, expect, it } from "vitest";
import { getPresetRange } from "./date-range";

describe("getPresetRange", () => {
  it("this_month runs from day 1 to today", () => {
    expect(getPresetRange("this_month", "2026-03-15")).toEqual({
      start: "2026-03-01",
      end: "2026-03-15",
    });
  });

  it("last_month is the full previous month", () => {
    expect(getPresetRange("last_month", "2026-03-15")).toEqual({
      start: "2026-02-01",
      end: "2026-02-28",
    });
  });

  it("last_month wraps across a year boundary", () => {
    expect(getPresetRange("last_month", "2026-01-10")).toEqual({
      start: "2025-12-01",
      end: "2025-12-31",
    });
  });

  it("this_year runs from Jan 1 to today", () => {
    expect(getPresetRange("this_year", "2026-03-15")).toEqual({
      start: "2026-01-01",
      end: "2026-03-15",
    });
  });
});
