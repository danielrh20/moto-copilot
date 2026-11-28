import type { MutationField } from "@/lib/forms/mutationResult";
import { parseNonNegativeInteger } from "@/lib/validation/input";
import type { Database } from "@/types/database.types";

type MaintenanceRow = Database["public"]["Tables"]["maintenances"]["Row"];
type MaintenanceTypeRow =
  Database["public"]["Tables"]["maintenance_types"]["Row"];
type MaintenanceInsert =
  Database["public"]["Tables"]["maintenances"]["Insert"];

export interface MaintenanceIntervalInput {
  readonly id: string;
  readonly activo: boolean;
  readonly intervaloKm: string;
  readonly intervaloMeses: string;
}

export type BuildMaintenanceUpdatesResult =
  | { readonly ok: true; readonly value: readonly MaintenanceInsert[] }
  | {
      readonly ok: false;
      readonly field: MutationField;
      readonly error: string;
    };

function invalid(
  field: MutationField,
  error: string,
): BuildMaintenanceUpdatesResult {
  return { ok: false, field, error };
}

export function buildMaintenanceUpdates(
  inputs: readonly MaintenanceIntervalInput[],
  rows: readonly MaintenanceRow[],
  catalog: readonly MaintenanceTypeRow[],
): BuildMaintenanceUpdatesResult {
  if (inputs.length === 0 || inputs.length > 20) {
    return invalid("general", "No hay intervalos para guardar");
  }

  const ids = inputs.map((input) => input.id);

  if (new Set(ids).size !== ids.length) {
    return invalid("general", "Hay intervalos duplicados");
  }

  const updates: MaintenanceInsert[] = [];

  for (const input of inputs) {
    const row = rows.find((item) => item.id === input.id);

    if (row === undefined) {
      return invalid("general", "Uno de los mantenimientos no existe");
    }

    const type = catalog.find((item) => item.id === row.tipo);

    if (type === undefined) {
      return invalid("general", "No se encontró el tipo de mantenimiento");
    }

    const parsedKm = parseNonNegativeInteger(input.intervaloKm);
    const parsedMeses = parseNonNegativeInteger(input.intervaloMeses);

    let intervaloKm: number;

    if (type.tiene_intervalo_km) {
      if (parsedKm === null || parsedKm <= 0) {
        return invalid(
          "intervaloKm",
          "El intervalo por km debe ser un entero positivo",
        );
      }

      intervaloKm = parsedKm;
    } else {
      if (parsedKm !== null && parsedKm !== 0) {
        return invalid(
          "intervaloKm",
          "Este mantenimiento no usa intervalo por km",
        );
      }

      intervaloKm = 0;
    }

    let intervaloMeses: number;

    if (type.tiene_intervalo_tiempo) {
      if (parsedMeses === null || parsedMeses <= 0) {
        return invalid(
          "intervaloMeses",
          "El intervalo por meses debe ser un entero positivo",
        );
      }

      intervaloMeses = parsedMeses;
    } else {
      if (parsedMeses !== null && parsedMeses !== 0) {
        return invalid(
          "intervaloMeses",
          "Este mantenimiento no usa intervalo por meses",
        );
      }

      intervaloMeses = 0;
    }

    updates.push({
      id: row.id,
      moto_id: row.moto_id,
      tipo: row.tipo,
      intervalo_km: intervaloKm,
      intervalo_meses: intervaloMeses,
      activo: input.activo,
    });
  }

  return { ok: true, value: updates };
}
