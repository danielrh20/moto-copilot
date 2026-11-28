import { describe, expect, it } from "vitest";
import { HISTORY_FILTERS, matchesHistoryFilter } from "@/features/history/filters";

describe("matchesHistoryFilter", () => {
  it("shows every record under Todo", () => {
    expect(matchesHistoryFilter("bateria", "todo")).toBe(true);
  });

  it("groups aceite and filtro under Motor", () => {
    expect(matchesHistoryFilter("aceite", "motor")).toBe(true);
    expect(matchesHistoryFilter("filtro", "motor")).toBe(true);
    expect(matchesHistoryFilter("llantas", "motor")).toBe(false);
  });

  it("matches exact maintenance types", () => {
    expect(matchesHistoryFilter("frenos", "frenos")).toBe(true);
    expect(matchesHistoryFilter("frenos", "llantas")).toBe(false);
  });

  it("exposes the requested filter labels", () => {
    expect(HISTORY_FILTERS.map((option) => option.label)).toEqual([
      "Todo",
      "Motor",
      "Frenos",
      "Llantas",
      "Cadena",
      "Batería",
    ]);
  });
});
