import { describe, expect, it } from "vitest";
import { buildDashboard } from "@/features/dashboard/buildDashboard";
import type { Database } from "@/types/database.types";

type MotoRow = Database["public"]["Tables"]["motos"]["Row"];
type MaintenanceRow = Database["public"]["Tables"]["maintenances"]["Row"];
type KmRecordRow = Database["public"]["Tables"]["km_records"]["Row"];

const moto: MotoRow = {
  id: "moto-1",
  user_id: "user-1",
  marca: "Honda",
  modelo: "CB 1100",
  anio: 2024,
  placa: null,
  km_actual: 200,
  km_updated_at: "2026-01-09T08:00:00Z",
  uso: null,
  soat_expira: null,
  tecno_expira: null,
  km_promedio_dia: null,
  tipo_recorrido: null,
  guarda_en: null,
  dias_semana: null,
  created_at: "2025-12-01T08:00:00Z",
};

function maintenance(
  id: string,
  tipo: string,
  overrides: Partial<MaintenanceRow> = {},
): MaintenanceRow {
  return {
    id,
    moto_id: moto.id,
    tipo,
    intervalo_km: 1000,
    intervalo_meses: 6,
    ultima_fecha: "2025-12-01",
    ultimo_km: 100,
    activo: true,
    ...overrides,
  };
}

function kmRecord(id: string, fecha: string, km: number): KmRecordRow {
  return {
    id,
    moto_id: moto.id,
    fecha,
    km,
    created_at: `${fecha}T08:00:00Z`,
  };
}

describe("buildDashboard", () => {
  const referenceDate = "2026-01-10";

  it("calculates score and orders computable maintenance by urgency", () => {
    const data = buildDashboard({
      referenceDate,
      moto,
      maintenances: [
        maintenance("aceite", "aceite"),
        maintenance("frenos", "frenos", {
          intervalo_km: 500,
          intervalo_meses: 0,
          ultima_fecha: null,
        }),
      ],
      kmRecords: [
        kmRecord("km-1", "2026-01-01", 100),
        kmRecord("km-2", "2026-01-09", 140),
      ],
    });

    expect(data.averageKmPerDay).toBe(5);
    expect(data.score).toEqual({
      score: 100,
      deductedPoints: 0,
      overdueCount: 0,
      urgentCount: 0,
    });
    expect(data.hero?.tipo).toBe("aceite");
    expect(data.views).toHaveLength(2);
    expect(data.views.every((view) => view.estado !== "sin-datos")).toBe(true);
  });

  it("uses getUrgency for time-only data and marks km-only rows as sin-datos", () => {
    const data = buildDashboard({
      referenceDate,
      moto,
      maintenances: [
        maintenance("bateria", "bateria", {
          intervalo_km: 0,
          intervalo_meses: 1,
          ultima_fecha: "2026-01-05",
        }),
        maintenance("cadena", "cadena", {
          intervalo_km: 1000,
          intervalo_meses: 0,
          ultima_fecha: null,
        }),
      ],
      kmRecords: [],
    });

    expect(data.score).toBeNull();
    expect(data.hero?.tipo).toBe("bateria");
    expect(data.hero?.estado).toBe("proximo");
    expect(data.views[1]?.estado).toBe("sin-datos");
  });

  it("returns empty score and hero when there are no maintenances", () => {
    const data = buildDashboard({
      referenceDate,
      moto,
      maintenances: [],
      kmRecords: [],
    });

    expect(data.score).toBeNull();
    expect(data.hero).toBeNull();
    expect(data.views).toEqual([]);
  });
});

