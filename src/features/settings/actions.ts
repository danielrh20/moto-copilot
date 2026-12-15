"use server";

import { revalidatePath } from "next/cache";
import { mutationError, type MutationResult } from "@/lib/forms/mutationResult";
import { createClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/logError";

function readProfileName(formData: FormData): string | null {
  const value = formData.get("fullName");
  return typeof value === "string" ? value.trim() : null;
}

export async function updateProfileName(
  formData: FormData,
): Promise<MutationResult> {
  const fullName = readProfileName(formData);

  if (fullName === null || fullName.length < 2) {
    return mutationError("general", "Ingresa tu nombre");
  }

  if (fullName.length > 80) {
    return mutationError("general", "El nombre es demasiado largo");
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError !== null) {
      logSupabaseError("profile.updateName.auth", authError);
      return mutationError("general", "No se pudo validar tu sesión");
    }

    if (user === null) {
      return mutationError("general", "Sesión no válida");
    }

    const { error: authUpdateError } = await supabase.auth.updateUser({
      data: { full_name: fullName },
    });

    if (authUpdateError !== null) {
      logSupabaseError("profile.updateName.authUpdate", authUpdateError);
      return mutationError("general", "No se pudo actualizar tu nombre");
    }

    const parts = fullName.split(/\s+/).filter((part) => part !== "");
    const nombre = parts[0] ?? fullName;
    const apellido = parts.slice(1).join(" ") || null;

    const { error: profileError } = await supabase.from("profiles").upsert({
      id: user.id,
      full_name: fullName,
      nombre,
      apellido,
      email: user.email ?? null,
      updated_at: new Date().toISOString(),
    });

    if (profileError !== null) {
      logSupabaseError("profile.updateName.upsert", profileError);
      return mutationError("general", "No se pudo guardar tu nombre");
    }

    revalidatePath("/usuario");
    revalidatePath("/home");
    revalidatePath("/");
    return { ok: true };
  } catch (cause: unknown) {
    logSupabaseError("profile.updateName", cause);
    return mutationError(
      "general",
      "Supabase no está configurado o no está disponible",
    );
  }
}

export async function updateNotificationPreference(
  enabled: boolean,
): Promise<MutationResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError !== null) {
      logSupabaseError("profile.updateNotifications.auth", authError);
      return mutationError("general", "No se pudo validar tu sesión");
    }

    if (user === null) {
      return mutationError("general", "Sesión no válida");
    }

    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      notificaciones_activas: enabled,
      email: user.email ?? null,
      updated_at: new Date().toISOString(),
    });

    if (error !== null) {
      logSupabaseError("profile.updateNotifications.upsert", error);
      return mutationError("general", "No se pudo actualizar la preferencia");
    }

    revalidatePath("/usuario");
    return { ok: true };
  } catch (cause: unknown) {
    logSupabaseError("profile.updateNotifications", cause);
    return mutationError(
      "general",
      "Supabase no está configurado o no está disponible",
    );
  }
}
