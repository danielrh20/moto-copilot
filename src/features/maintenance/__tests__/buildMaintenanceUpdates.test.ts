import { describe, expect, it } from "vitest";
import { buildMaintenanceUpdates } from "@/features/maintenance/buildMaintenanceUpdates";
import type { Database } from "@/types/database.types";

type MaintenanceRow = Database["public"]["Tables"]["maintenances"]["Row"];
type MaintenanceTypeRow =
  Database["public"]["Tables"]["maintenance_types"]["Row"];

function row(
  id: string,
  tipo: string,
  overrides: Partial<MaintenanceRow> = {},
): MaintenanceRow {
  return {
    id,
    moto_id: "moto-1",
    tipo,
    intervalo_km: 3000,
    intervalo_meses: 6,
    ultima_fecha: null,
    ultimo_km: null,
    activo: true,
    ...overrides,
  };
}

function typeRow(
  id: string,
  tieneKm: boolean,
  tieneTiempo: boolean,
): MaintenanceTypeRow {
  return {
    id,
    nombre: id,
    icono: null,
    intervalo_km_default: tieneKm ? 3000 : 0,
    intervalo_meses_default: tieneTiempo ? 6 : 0,
    tiene_intervalo_km: tieneKm,
    tiene_intervalo_tiempo: tieneTiempo,
  };
}

describe("buildMaintenanceUpdates", () => {
  const rows = [
    row("aceite", "aceite"),
    row("frenos", "frenos"),
    row("bateria", "bateria"),
  ];
  const catalog = [
    typeRow("aceite", true, true),
    typeRow("frenos", true, false),
    typeRow("bateria", false, true),
  ];

  it("normalizes intervals according to catalog flags", () => {
    const result = buildMaintenanceUpdates(
      [
        {
          id: "aceite",
          activo: true,
          intervaloKm: "4000",
          intervaloMeses: "8",
        },
        {
          id: "frenos",
          activo: false,
          intervaloKm: "12000",
          intervaloMeses: "",
        },
        {
          id: "bateria",
          activo: true,
          intervaloKm: "",
          intervaloMeses: "24",
        },
      ],
      rows,
      catalog,
    );

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.value[0]).toMatchObject({
      intervalo_km: 4000,
      intervalo_meses: 8,
    });
    expect(result.value[1]).toMatchObject({
      activo: false,
      intervalo_km: 12000,
      intervalo_meses: 0,
    });
    expect(result.value[2]).toMatchObject({
      intervalo_km: 0,
      intervalo_meses: 24,
    });
  });

  it("rejects a value for a disabled dimension", () => {
    const result = buildMaintenanceUpdates(
      [
        {
          id: "bateria",
          activo: true,
          intervaloKm: "1000",
          intervaloMeses: "24",
        },
      ],
      rows,
      catalog,
    );

    expect(result).toEqual({
      ok: false,
      field: "intervaloKm",
      error: "Este mantenimiento no usa intervalo por km",
    });
  });

  it("rejects unknown maintenance ids", () => {
    const result = buildMaintenanceUpdates(
      [
        {
          id: "otro",
          activo: true,
          intervaloKm: "1000",
          intervaloMeses: "6",
        },
      ],
      rows,
      catalog,
    );

    expect(result.ok).toBe(false);
  });
});
