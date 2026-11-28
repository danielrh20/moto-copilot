"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { MAINTENANCE_TYPE_IDS } from "@/features/motorcycles/maintenanceTypes";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

type MaintenanceTypeRow =
  Database["public"]["Tables"]["maintenance_types"]["Row"];
type MaintenanceInsert =
  Database["public"]["Tables"]["maintenances"]["Insert"];

export interface CreateMotoInput {
  readonly marca: string;
  readonly modelo: string;
  readonly anio: number | null;
  readonly kmActual: number;
}

export interface CreateMotoResult {
  readonly error: string | null;
}

interface NormalizedMotoInput {
  readonly marca: string;
  readonly modelo: string;
  readonly anio: number | null;
  readonly kmActual: number;
}

type ValidationResult =
  | { readonly ok: true; readonly value: NormalizedMotoInput }
  | { readonly ok: false; readonly error: string };

function validateInput(input: CreateMotoInput): ValidationResult {
  const marca = input.marca.trim();
  const modelo = input.modelo.trim();

  if (marca === "" || modelo === "") {
    return { ok: false, error: "Marca y modelo son obligatorios" };
  }

  const { anio } = input;

  if (
    anio !== null &&
    (!Number.isInteger(anio) || anio < 1900 || anio > 2100)
  ) {
    return { ok: false, error: "El año no es válido" };
  }

  const { kmActual } = input;

  if (!Number.isInteger(kmActual) || kmActual < 0) {
    return { ok: false, error: "El kilometraje no es válido" };
  }

  return { ok: true, value: { marca, modelo, anio, kmActual } };
}

function buildMaintenanceRows(
  motoId: string,
  catalog: readonly MaintenanceTypeRow[],
): MaintenanceInsert[] {
  return MAINTENANCE_TYPE_IDS.map((tipo) => {
    const defaults = catalog.find((item) => item.id === tipo);

    if (defaults === undefined) {
      throw new Error("Catálogo de mantenimientos incompleto");
    }

    return {
      moto_id: motoId,
      tipo,
      intervalo_km: defaults.tiene_intervalo_km
        ? defaults.intervalo_km_default
        : 0,
      intervalo_meses: defaults.tiene_intervalo_tiempo
        ? defaults.intervalo_meses_default
        : 0,
      ultima_fecha: null,
      ultimo_km: null,
      activo: true,
    };
  });
}

export async function createMoto(
  input: CreateMotoInput,
): Promise<CreateMotoResult> {
  const validation = validateInput(input);

  if (!validation.ok) {
    return { error: validation.error };
  }

  if (!hasSupabaseEnv()) {
    return { error: "Supabase no está configurado" };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError !== null || user === null) {
    return { error: "Sesión no válida" };
  }

  const { data: existingMoto, error: motoLookupError } = await supabase
    .from("motos")
    .select("id")
    .maybeSingle();

  if (motoLookupError !== null) {
    return { error: "No se pudo consultar la moto" };
  }

  let motoId: string;

  if (existingMoto !== null) {
    motoId = existingMoto.id;
  } else {
    const { data: insertedMoto, error: insertError } = await supabase
      .from("motos")
      .insert({
        user_id: user.id,
        marca: validation.value.marca,
        modelo: validation.value.modelo,
        anio: validation.value.anio,
        km_actual: validation.value.kmActual,
      })
      .select("id")
      .single();

    if (insertError !== null || insertedMoto === null) {
      return { error: "No se pudo guardar la moto" };
    }

    motoId = insertedMoto.id;
  }

  const { data: catalog, error: catalogError } = await supabase
    .from("maintenance_types")
    .select("*")
    .in("id", [...MAINTENANCE_TYPE_IDS]);

  if (catalogError !== null || catalog.length !== MAINTENANCE_TYPE_IDS.length) {
    return { error: "No se pudo cargar el catálogo de mantenimientos" };
  }

  let rows: MaintenanceInsert[];

  try {
    rows = buildMaintenanceRows(motoId, catalog);
  } catch {
    return { error: "No se pudo cargar el catálogo de mantenimientos" };
  }

  const { error: maintenanceError } = await supabase
    .from("maintenances")
    .upsert(rows, { onConflict: "moto_id,tipo", ignoreDuplicates: true });

  if (maintenanceError !== null) {
    return { error: "No se pudieron crear los mantenimientos" };
  }

  revalidatePath("/home");
  revalidatePath("/history");
  redirect("/home");
}
