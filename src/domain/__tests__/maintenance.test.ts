import { describe, expect, it } from "vitest";
import {
  calculateAvgKmPerDay,
  calculateMotoScore,
  calculateNextDue,
  DomainValidationError,
  getAlertDays,
  getUrgency,
  sortByUrgency,
  type DomainErrorCode,
  type Urgency,
} from "@/domain/maintenance";

function expectDomainError(
  code: DomainErrorCode,
  operation: () => unknown,
): void {
  expect(operation).toThrowError(DomainValidationError);
  expect(operation).toThrowError(expect.objectContaining({ code }));
}

describe("getUrgency", () => {
  const referenceDate = "2026-01-10";

  it("marks past-due maintenance as vencido", () => {
    expect(
      getUrgency({
        referenceDate,
        dueDate: "2026-01-09",
        kmRemaining: 500,
      }),
    ).toBe("vencido");
  });

  it("uses the seven-day and one-hundred-km thresholds", () => {
    expect(
      getUrgency({
        referenceDate,
        dueDate: "2026-01-17",
        kmRemaining: 500,
      }),
    ).toBe("urgente");
    expect(
      getUrgency({
        referenceDate,
        dueDate: "2026-02-10",
        kmRemaining: 100,
      }),
    ).toBe("urgente");
  });

  it("returns proximo up to thirty days and ok after that", () => {
    expect(
      getUrgency({
        referenceDate,
        dueDate: "2026-02-09",
        kmRemaining: 500,
      }),
    ).toBe("proximo");
    expect(
      getUrgency({
        referenceDate,
        dueDate: "2026-02-10",
        kmRemaining: 500,
      }),
    ).toBe("ok");
  });

  it("allows a missing km remaining value for time-only intervals", () => {
    expect(
      getUrgency({
        referenceDate,
        dueDate: "2026-02-10",
        kmRemaining: null,
      }),
    ).toBe("ok");
  });
});

describe("calculateAvgKmPerDay", () => {
  it("averages the last thirty days using at least two readings", () => {
    const average = calculateAvgKmPerDay({
      referenceDate: "2026-01-31",
      readings: [
        { recordedAt: "2025-12-31T08:00:00Z", km: 100 },
        { recordedAt: "2026-01-01T08:00:00Z", km: 500 },
        { recordedAt: "2026-01-02T08:00:00Z", km: 1000 },
        { recordedAt: "2026-01-12T08:00:00Z", km: 1300 },
      ],
    });

    expect(average).toBe(30);
  });

  it("rejects fewer than two readings inside the window", () => {
    expectDomainError("insufficient_data", () =>
      calculateAvgKmPerDay({
        referenceDate: "2026-01-31",
        readings: [{ recordedAt: "2026-01-02T08:00:00Z", km: 1000 }],
      }),
    );
  });

  it("rejects an odometer that does not increase", () => {
    expectDomainError("invalid_km", () =>
      calculateAvgKmPerDay({
        referenceDate: "2026-01-31",
        readings: [
          { recordedAt: "2026-01-02T08:00:00Z", km: 1000 },
          { recordedAt: "2026-01-12T08:00:00Z", km: 900 },
        ],
      }),
    );
  });

  it("rejects readings after the reference date", () => {
    expectDomainError("invalid_date", () =>
      calculateAvgKmPerDay({
        referenceDate: "2026-01-31",
        readings: [
          { recordedAt: "2026-01-02T08:00:00Z", km: 1000 },
          { recordedAt: "2026-02-01T08:00:00Z", km: 1100 },
        ],
      }),
    );
  });
});

describe("calculateNextDue", () => {
  it("uses the earliest active interval", () => {
    const nextDue = calculateNextDue({
      referenceDate: "2026-01-01",
      currentKm: 1100,
      lastDoneAt: "2025-12-15",
      lastDoneKm: 1000,
      intervalKm: 10000,
      intervalMonths: 1,
      averageKmPerDay: 10,
      tieneIntervaloKm: true,
      tieneIntervaloTiempo: true,
    });

    expect(nextDue.dueByTimeDate).toBe("2026-01-15");
    expect(nextDue.dueDate).toBe("2026-01-15");
    expect(nextDue.kmRemaining).toBe(9900);
    expect(nextDue.urgency).toBe("proximo");
    expect(nextDue.isOverdue).toBe(false);
    expect(nextDue.urgencyLevel).toBe("soon");
  });

  it("treats a reached km target as due now", () => {
    const nextDue = calculateNextDue({
      referenceDate: "2026-01-01",
      currentKm: 12000,
      lastDoneAt: "2025-12-01",
      lastDoneKm: 10000,
      intervalKm: 2000,
      intervalMonths: 6,
      averageKmPerDay: 100,
      tieneIntervaloKm: true,
      tieneIntervaloTiempo: true,
    });

    expect(nextDue.dueByKmDate).toBe("2026-01-01");
    expect(nextDue.dueByTimeDate).toBe("2026-06-01");
    expect(nextDue.dueDate).toBe("2026-01-01");
    expect(nextDue.kmRemaining).toBe(0);
    expect(nextDue.urgency).toBe("urgente");
    expect(nextDue.isOverdue).toBe(false);
    expect(nextDue.urgencyLevel).toBe("urgent");
  });

  it("supports a km-only interval", () => {
    const nextDue = calculateNextDue({
      referenceDate: "2026-01-01",
      currentKm: 1100,
      lastDoneAt: "2025-12-15",
      lastDoneKm: 1000,
      intervalKm: 10000,
      intervalMonths: 0,
      averageKmPerDay: 100,
      tieneIntervaloKm: true,
      tieneIntervaloTiempo: false,
    });

    expect(nextDue.dueByKmDate).toBe("2026-04-10");
    expect(nextDue.dueByTimeDate).toBeNull();
    expect(nextDue.kmRemaining).toBe(9900);
    expect(nextDue.urgency).toBe("ok");
  });

  it("supports a time-only interval", () => {
    const nextDue = calculateNextDue({
      referenceDate: "2026-01-01",
      currentKm: 1100,
      lastDoneAt: "2025-01-01",
      lastDoneKm: 1000,
      intervalKm: 0,
      intervalMonths: 24,
      averageKmPerDay: null,
      tieneIntervaloKm: false,
      tieneIntervaloTiempo: true,
    });

    expect(nextDue.dueByKmDate).toBeNull();
    expect(nextDue.dueByTimeDate).toBe("2027-01-01");
    expect(nextDue.kmRemaining).toBeNull();
  });

  it("validates flags and interval values", () => {
    const base = {
      referenceDate: "2026-01-01",
      currentKm: 1100,
      lastDoneAt: "2025-12-15",
      lastDoneKm: 1000,
      intervalKm: 10000,
      intervalMonths: 1,
      averageKmPerDay: 100,
      tieneIntervaloKm: true,
      tieneIntervaloTiempo: true,
    };

    expectDomainError("insufficient_data", () =>
      calculateNextDue({
        ...base,
        intervalKm: 0,
        intervalMonths: 0,
        averageKmPerDay: null,
        tieneIntervaloKm: false,
        tieneIntervaloTiempo: false,
      }),
    );
    expectDomainError("invalid_interval", () =>
      calculateNextDue({
        ...base,
        intervalKm: 0,
        tieneIntervaloKm: true,
        tieneIntervaloTiempo: false,
      }),
    );
    expectDomainError("invalid_interval", () =>
      calculateNextDue({
        ...base,
        intervalKm: 5000,
        intervalMonths: 1,
        tieneIntervaloKm: false,
        tieneIntervaloTiempo: true,
      }),
    );
    expectDomainError("insufficient_data", () =>
      calculateNextDue({
        ...base,
        averageKmPerDay: null,
        intervalMonths: 0,
        tieneIntervaloKm: true,
        tieneIntervaloTiempo: false,
      }),
    );
    expectDomainError("invalid_km", () =>
      calculateNextDue({ ...base, currentKm: 900 }),
    );
  });
});

describe("calculateMotoScore", () => {
  it("applies the approved penalties", () => {
    expect(
      calculateMotoScore({
        statuses: ["vencido", "urgente", "proximo", "ok"],
      }),
    ).toEqual({
      score: 85,
      deductedPoints: 15,
      overdueCount: 1,
      urgentCount: 1,
    });
  });

  it("clamps the score at zero", () => {
    const statuses = Array.from(
      { length: 20 },
      (): Urgency => "vencido",
    );

    expect(calculateMotoScore({ statuses })).toEqual({
      score: 0,
      deductedPoints: 100,
      overdueCount: 20,
      urgentCount: 0,
    });
  });

  it("rejects unknown urgency statuses", () => {
    expectDomainError("invalid_status", () =>
      calculateMotoScore({ statuses: ["desconocido" as Urgency] }),
    );
  });
});

describe("sortByUrgency", () => {
  it("orders maintenance items from overdue to ok without mutating input", () => {
    const items = [
      { id: "ok", urgency: "ok" as const },
      { id: "urgente", urgency: "urgente" as const },
      { id: "vencido", urgency: "vencido" as const },
      { id: "proximo", urgency: "proximo" as const },
    ];

    expect(sortByUrgency(items).map((item) => item.id)).toEqual([
      "vencido",
      "urgente",
      "proximo",
      "ok",
    ]);
    expect(items.map((item) => item.id)).toEqual([
      "ok",
      "urgente",
      "vencido",
      "proximo",
    ]);
  });
});

describe("getAlertDays", () => {
  it("returns document alert days for SOAT/tecno", () => {
    expect(getAlertDays("SOAT")).toEqual([30, 15, 7, 1]);
    expect(getAlertDays("tecnomecanica")).toEqual([30, 15, 7, 1]);
    expect(getAlertDays("tecno")).toEqual([30, 15, 7, 1]);
    expect(getAlertDays("document")).toEqual([30, 15, 7, 1]);
  });

  it("returns maintenance alert days by default", () => {
    expect(getAlertDays("maintenance")).toEqual([7, 3, 1]);
    expect(getAlertDays("aceite")).toEqual([7, 3, 1]);
  });
});
