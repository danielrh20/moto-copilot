"use client";

import { resolveUserProfile, type UserProfile } from "@/lib/user/profile";
import { CACHE_KEYS } from "./cacheKeys";
import { useCachedData, type UseDataResult } from "./useCachedData";
import { useSupabaseClient } from "./useSupabaseClient";

export function useUserProfile(): UseDataResult<UserProfile> {
  const client = useSupabaseClient();

  return useCachedData<UserProfile>(CACHE_KEYS.userProfile, async () => {
    if (client === null) {
      throw new Error("Supabase no está configurado");
    }

    const {
      data: { user },
      error,
    } = await client.auth.getUser();

    if (error !== null) {
      throw error;
    }

    if (user === null) {
      throw new Error("Sesión no válida");
    }

    const { data: profileRow, error: profileError } = await client
      .from("profiles")
      .select("full_name, nombre, apellido, email, notificaciones_activas")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError !== null) {
      throw profileError;
    }

    return resolveUserProfile(user, profileRow);
  });
}
