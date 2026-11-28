"use server";

import { revalidatePath } from "next/cache";
import { todayIso } from "@/lib/date/todayIso";
import { mutationError, type MutationResult } from "@/lib/forms/mutationResult";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { loadCurrentMotoServer } from "@/lib/supabase/loadCurrentMotoServer";
import { logSupabaseError } from "@/lib/supabase/logError";
import { createClient } from "@/lib/supabase/server";
import { isValidIsoDate, parseNonNegativeInteger } from "@/lib/validation/input";

export interface CreateKmRecordInput {
  readonly fecha: string;
  readonly km: string;
}

export async function createKmRecord(
  input: CreateKmRecordInput,
): Promise<MutationResult> {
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

  if (!hasSupabaseEnv()) {
    return mutationError("general", "Supabase no está configurado");
  }

  try {
    const supabase = await createClient();
    const moto = await loadCurrentMotoServer(supabase);
    const lastKnownKm = moto.km_actual;

    const { data: latestRecord, error: lookupError } = await supabase
      .from("km_records")
      .select("km")
      .eq("moto_id", moto.id)
      .order("km", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (lookupError !== null) {
      logSupabaseError("createKmRecord.lookup", lookupError);
      return mutationError("general", "No se pudo validar el kilometraje");
    }

    const maxRecordedKm = Math.max(lastKnownKm, latestRecord?.km ?? 0);

    if (km <= maxRecordedKm) {
      return mutationError(
        "km",
        `El kilometraje debe ser mayor que ${maxRecordedKm} km`,
      );
    }

    const { error } = await supabase.from("km_records").insert({
      moto_id: moto.id,
      fecha: input.fecha,
      km,
    });

    if (error !== null) {
      logSupabaseError("createKmRecord.insert", error);

      if (error.message.includes("km must be greater")) {
        return mutationError(
          "km",
          "El kilometraje debe ser mayor al último registro",
        );
      }

      return mutationError("general", "No se pudo guardar el kilometraje");
    }

    revalidatePath("/home");
    revalidatePath("/history");
    return { ok: true };
  } catch (cause: unknown) {
    logSupabaseError("createKmRecord", cause);
    return mutationError("general", "No se pudo guardar el kilometraje");
  }
}
