import { describe, expect, it } from "vitest";
import { parseImportDate, parseImportNumber, groupRows } from "./parse";

describe("parseImportDate", () => {
  it("parses DD.MM.YYYY", () => {
    expect(parseImportDate("01.03.2026")).toBe("2026-03-01");
  });

  it("parses YYYY-MM-DD", () => {
    expect(parseImportDate("2026-03-01")).toBe("2026-03-01");
  });

  it("parses a real Date cell", () => {
    expect(parseImportDate(new Date(Date.UTC(2026, 2, 1)))).toBe("2026-03-01");
  });

  it("rejects an impossible calendar date", () => {
    expect(parseImportDate("30.02.2026")).toBeNull();
  });

  it("rejects garbage", () => {
    expect(parseImportDate("not a date")).toBeNull();
    expect(parseImportDate(undefined)).toBeNull();
    expect(parseImportDate(42)).toBeNull();
  });
});

describe("parseImportNumber", () => {
  it("parses a plain number", () => {
    expect(parseImportNumber(40)).toBe(40);
  });

  it("parses a numeric string with a comma decimal", () => {
    expect(parseImportNumber("2,70")).toBe(2.7);
  });

  it("rejects blank and non-numeric input", () => {
    expect(parseImportNumber("")).toBeNull();
    expect(parseImportNumber("abc")).toBeNull();
    expect(parseImportNumber(undefined)).toBeNull();
  });
});

describe("groupRows", () => {
  it("groups rows sharing the same key, preserving order", () => {
    const rows = [
      { id: 1, key: "a" },
      { id: 2, key: "b" },
      { id: 3, key: "a" },
    ];
    const groups = groupRows(rows, (r) => r.key);
    expect([...groups.keys()]).toEqual(["a", "b"]);
    expect(groups.get("a")?.map((r) => r.id)).toEqual([1, 3]);
    expect(groups.get("b")?.map((r) => r.id)).toEqual([2]);
  });
});
