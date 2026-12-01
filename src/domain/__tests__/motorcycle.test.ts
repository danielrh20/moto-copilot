import { describe, expect, it } from "vitest";
import { isMotoUso, MOTO_USOS } from "@/domain/motorcycle/uso";

describe("isMotoUso", () => {
  it("accepts the three supported usage values", () => {
    expect(MOTO_USOS.map((uso) => uso.id)).toEqual([
      "diario",
      "fines_de_semana",
      "ocasional",
    ]);
    expect(isMotoUso("diario")).toBe(true);
    expect(isMotoUso("fines_de_semana")).toBe(true);
    expect(isMotoUso("ocasional")).toBe(true);
  });

  it("rejects unknown values", () => {
    expect(isMotoUso("semanal")).toBe(false);
    expect(isMotoUso(null)).toBe(false);
    expect(isMotoUso(3)).toBe(false);
  });
});
