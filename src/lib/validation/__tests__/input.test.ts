import { describe, expect, it } from "vitest";
import {
  isValidIsoDate,
  parseCost,
  parseNonNegativeInteger,
} from "@/lib/validation/input";

describe("isValidIsoDate", () => {
  it("accepts real calendar dates", () => {
    expect(isValidIsoDate("2026-02-28")).toBe(true);
    expect(isValidIsoDate("2024-02-29")).toBe(true);
  });

  it("rejects malformed and impossible dates", () => {
    expect(isValidIsoDate("2026-2-28")).toBe(false);
    expect(isValidIsoDate("2026-02-30")).toBe(false);
    expect(isValidIsoDate("2025-02-29")).toBe(false);
  });
});

describe("parseNonNegativeInteger", () => {
  it("parses whole kilometrajes", () => {
    expect(parseNonNegativeInteger(" 1200 ")).toBe(1200);
  });

  it("rejects decimals, negatives and text", () => {
    expect(parseNonNegativeInteger("12.5")).toBeNull();
    expect(parseNonNegativeInteger("-1")).toBeNull();
    expect(parseNonNegativeInteger("abc")).toBeNull();
  });
});

describe("parseCost", () => {
  it("treats an empty value as no cost", () => {
    expect(parseCost("")).toEqual({ ok: true, value: null });
  });

  it("accepts COP amounts with up to two decimals", () => {
    expect(parseCost("45000")).toEqual({ ok: true, value: 45000 });
    expect(parseCost("45000.50")).toEqual({ ok: true, value: 45000.5 });
  });

  it("rejects invalid amounts", () => {
    expect(parseCost("-1")).toEqual({ ok: false });
    expect(parseCost("12.345")).toEqual({ ok: false });
    expect(parseCost("abc")).toEqual({ ok: false });
  });
});
