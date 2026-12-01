"use server";

import { revalidatePath } from "next/cache";
import { addDays } from "@/domain/maintenance/date";
import {
  buildMaintenanceUpdates,
  type MaintenanceIntervalInput,
} from "./buildMaintenanceUpdates";
import { MAINTENANCE_TYPE_IDS } from "@/features/motorcycles/maintenanceTypes";
import { todayIso } from "@/lib/date/todayIso";
import { mutationError, type MutationResult } from "@/lib/forms/mutationResult";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { loadCurrentMotoServer } from "@/lib/supabase/loadCurrentMotoServer";
import { logSupabaseError } from "@/lib/supabase/logError";
import { createClient } from "@/lib/supabase/server";
import {
  isValidIsoDate,
  parseCost,
  parseNonNegativeInteger,
} from "@/lib/validation/input";

export interface CreateMaintenanceLogInput {
  readonly tipo: string;
  readonly fecha: string;
  readonly km: string;
  readonly costo: string;
  readonly notas: string;
  readonly foto_url?: string | null;
}

export async function createMaintenanceLog(
  input: CreateMaintenanceLogInput,
): Promise<MutationResult> {
  if (!MAINTENANCE_TYPE_IDS.some((id) => id === input.tipo)) {
    return mutationError("tipo", "Selecciona un tipo válido");
  }

  if (!isValidIsoDate(input.fecha)) {
    return mutationError("fecha", "La fecha no es válida");
  }

  if (input.fecha > todayIso(new Date())) {
    return mutationError("fecha", "La fecha no puede ser futura");
  }

  const km = parseNonNegativeInteger(input.km);

  if (km === null) {
    return mutationError("km", "Ingresa un kilometraje válido");
  }

  const parsedCost = parseCost(input.costo);

  if (!parsedCost.ok) {
    return mutationError("costo", "El costo no es válido");
  }

  const notas = input.notas.trim();

  if (notas.length > 500) {
    return mutationError("notas", "Las notas no pueden superar 500 caracteres");
  }

  if (!hasSupabaseEnv()) {
    return mutationError("general", "Supabase no está configurado");
  }

  try {
    const supabase = await createClient();
    const moto = await loadCurrentMotoServer(supabase);

    if (km > moto.km_actual) {
      const { error: updateError } = await supabase
        .from("motos")
        .update({ km_actual: km, km_updated_at: new Date().toISOString() })
        .eq("id", moto.id);

      if (updateError !== null) {
        logSupabaseError("createMaintenanceLog.updateMoto", updateError);
        return mutationError("general", "No se pudo actualizar el kilometraje de la moto");
      }
    }

    const { error } = await supabase.from("maintenance_logs").insert({
      moto_id: moto.id,
      tipo: input.tipo,
      fecha: input.fecha,
      km,
      costo: parsedCost.value,
      notas: notas === "" ? null : notas,
      foto_url: input.foto_url ?? null,
    });

    if (error !== null) {
      logSupabaseError("createMaintenanceLog.insert", error);
      return mutationError(
        "general",
        "No se pudo guardar el mantenimiento",
      );
    }

    revalidatePath("/home");
    revalidatePath("/history");
    return { ok: true };
  } catch (cause: unknown) {
    logSupabaseError("createMaintenanceLog", cause);
    return mutationError("general", "No se pudo guardar el mantenimiento");
  }
}

export async function saveMaintenanceSettings(
  inputs: readonly MaintenanceIntervalInput[],
): Promise<MutationResult> {
  if (inputs.length === 0 || inputs.length > 20) {
    return mutationError("general", "No hay intervalos para guardar");
  }

  const ids = inputs.map((input) => input.id);

  if (new Set(ids).size !== ids.length) {
    return mutationError("general", "Hay intervalos duplicados");
  }

  if (!hasSupabaseEnv()) {
    return mutationError("general", "Supabase no está configurado");
  }

  try {
    const supabase = await createClient();
    const moto = await loadCurrentMotoServer(supabase);
    const { data: rows, error: rowsError } = await supabase
      .from("maintenances")
      .select("*")
      .eq("moto_id", moto.id)
      .in("id", ids);

    if (rowsError !== null) {
      logSupabaseError("saveMaintenanceSettings.rows", rowsError);
      return mutationError("general", "No se pudieron cargar los intervalos");
    }

    if (rows.length !== ids.length) {
      return mutationError("general", "Uno de los mantenimientos no existe");
    }

    const { data: catalog, error: catalogError } = await supabase
      .from("maintenance_types")
      .select("*")
      .in("id", [...new Set(rows.map((item) => item.tipo))]);

    if (catalogError !== null) {
      logSupabaseError("saveMaintenanceSettings.catalog", catalogError);
      return mutationError("general", "No se pudo cargar el catálogo");
    }

    const built = buildMaintenanceUpdates(inputs, rows, catalog);

    if (!built.ok) {
      return mutationError(built.field, built.error);
    }

    const { error } = await supabase
      .from("maintenances")
      .upsert([...built.value], { onConflict: "id" });

    if (error !== null) {
      logSupabaseError("saveMaintenanceSettings.upsert", error);
      return mutationError("general", "No se pudieron guardar los intervalos");
    }

    revalidatePath("/home");
    revalidatePath("/moto");
    return { ok: true };
  } catch (cause: unknown) {
    logSupabaseError("saveMaintenanceSettings", cause);
    return mutationError("general", "No se pudieron guardar los intervalos");
  }
}

const SNOOZE_DAYS: Readonly<Record<string, number>> = {
  "3d": 3,
  "1w": 7,
  "1m": 30,
};

export async function snoozeMaintenance(
  maintenanceId: string,
  option: "3d" | "1w" | "1m",
): Promise<MutationResult> {
  const days = SNOOZE_DAYS[option];

  if (days === undefined) {
    return mutationError("snooze", "Selecciona una opción válida");
  }

  if (!hasSupabaseEnv()) {
    return mutationError("general", "Supabase no está configurado");
  }

  try {
    const supabase = await createClient();
    const moto = await loadCurrentMotoServer(supabase);
    const { data: row, error: rowError } = await supabase
      .from("maintenances")
      .select("id, ultima_fecha")
      .eq("id", maintenanceId)
      .eq("moto_id", moto.id)
      .maybeSingle();

    if (rowError !== null) {
      logSupabaseError("snoozeMaintenance.row", rowError);
      return mutationError("general", "No se pudo cargar el mantenimiento");
    }

    if (row === null) {
      return mutationError("general", "No se encontró el mantenimiento");
    }

    const baseDate = row.ultima_fecha ?? todayIso(new Date());
    const nextDate = addDays(baseDate, days);

    const { error } = await supabase
      .from("maintenances")
      .update({ ultima_fecha: nextDate })
      .eq("id", maintenanceId)
      .eq("moto_id", moto.id);

    if (error !== null) {
      logSupabaseError("snoozeMaintenance.update", error);
      return mutationError("general", "No se pudo posponer el aviso");
    }

    revalidatePath("/home");
    revalidatePath("/history");
    return { ok: true };
  } catch (cause: unknown) {
    logSupabaseError("snoozeMaintenance", cause);
    return mutationError("general", "No se pudo posponer el aviso");
  }
}
