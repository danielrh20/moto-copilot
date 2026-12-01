"use server";

import { revalidatePath } from "next/cache";
import { isMotoUso, type MotoUso } from "@/domain/motorcycle/uso";
import { MAINTENANCE_TYPE_IDS } from "@/features/motorcycles/maintenanceTypes";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { isValidIsoDate } from "@/lib/validation/input";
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
  readonly uso?: MotoUso | null;
  readonly soatExpira?: string | null;
  readonly tecnoExpira?: string | null;
}

export interface CreateMotoResult {
  readonly error: string | null;
}

interface NormalizedMotoInput {
  readonly marca: string;
  readonly modelo: string;
  readonly anio: number | null;
  readonly kmActual: number;
  readonly uso: MotoUso | null;
  readonly soatExpira: string | null;
  readonly tecnoExpira: string | null;
}

type ValidationResult =
  | { readonly ok: true; readonly value: NormalizedMotoInput }
  | { readonly ok: false; readonly error: string };

function normalizeOptionalDate(
  value: string | null | undefined,
  label: string,
): { readonly ok: true; readonly value: string | null } | {
  readonly ok: false;
  readonly error: string;
} {
  const trimmed = value?.trim() ?? "";

  if (trimmed === "") {
    return { ok: true, value: null };
  }

  if (!isValidIsoDate(trimmed)) {
    return { ok: false, error: `La fecha de ${label} no es válida` };
  }

  return { ok: true, value: trimmed };
}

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

  const uso = input.uso ?? null;

  if (uso !== null && !isMotoUso(uso)) {
    return { ok: false, error: "Selecciona cómo usas tu moto" };
  }

  const soat = normalizeOptionalDate(input.soatExpira, "SOAT");

  if (!soat.ok) {
    return { ok: false, error: soat.error };
  }

  const tecno = normalizeOptionalDate(input.tecnoExpira, "Tecnomecánica");

  if (!tecno.ok) {
    return { ok: false, error: tecno.error };
  }

  return {
    ok: true,
    value: {
      marca,
      modelo,
      anio,
      kmActual,
      uso,
      soatExpira: soat.value,
      tecnoExpira: tecno.value,
    },
  };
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
        uso: validation.value.uso,
        soat_expira: validation.value.soatExpira,
        tecno_expira: validation.value.tecnoExpira,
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

  revalidatePath("/");
  revalidatePath("/onboarding");
  revalidatePath("/home");
  revalidatePath("/history");
  return { error: null };
}
