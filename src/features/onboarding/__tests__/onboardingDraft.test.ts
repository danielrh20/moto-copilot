import { describe, expect, it } from "vitest";
import {
  formatOnboardingDate,
  parseOnboardingDraft,
} from "@/features/onboarding/onboardingDraft";

describe("parseOnboardingDraft", () => {
  it("restores valid moto, dates and uso data", () => {
    const draft = parseOnboardingDraft(
      JSON.stringify({
        step: 4,
        marca: "Yamaha",
        modelo: "FZ 25",
        anio: "2024",
        kmActual: "12500",
        soatExpira: "2026-12-14",
        tecnoExpira: "2027-03-02",
        uso: "fines_de_semana",
        correo: true,
        whatsapp: false,
        notificaciones: true,
      }),
    );

    expect(draft).toMatchObject({
      step: 4,
      marca: "Yamaha",
      modelo: "FZ 25",
      soatExpira: "2026-12-14",
      tecnoExpira: "2027-03-02",
      uso: "fines_de_semana",
      whatsapp: false,
      notificaciones: true,
    });
  });

  it("rejects malformed JSON and invalid values", () => {
    expect(parseOnboardingDraft("{invalid")).toBeNull();
    expect(
      parseOnboardingDraft(
        JSON.stringify({ step: 99, uso: "diario", correo: "yes" }),
      ),
    ).toMatchObject({ step: 1, uso: "diario", correo: true });
  });
});

describe("formatOnboardingDate", () => {
  it("formats ISO dates and uses the fallback otherwise", () => {
    expect(formatOnboardingDate("2026-12-14", "Sin fecha")).toBe("14 dic 2026");
    expect(formatOnboardingDate("", "Sin fecha")).toBe("Sin fecha");
  });
});
