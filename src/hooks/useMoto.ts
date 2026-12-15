"use client";

import { logSupabaseError } from "@/lib/supabase/logError";
import { CACHE_KEYS } from "./cacheKeys";
import { loadCurrentMoto, type MotoRow } from "./loadCurrentMoto";
import { useCachedData, type UseDataResult } from "./useCachedData";
import { useSupabaseClient } from "./useSupabaseClient";

export type UseMotoResult = UseDataResult<MotoRow>;

export function useMoto(): UseMotoResult {
  const client = useSupabaseClient();

  return useCachedData<MotoRow>(CACHE_KEYS.moto, async () => {
    if (client === null) {
      const error = new Error("Supabase no está configurado");
      logSupabaseError("useMoto.client", error);
      throw error;
    }

    try {
      return await loadCurrentMoto(client);
    } catch (cause: unknown) {
      logSupabaseError("useMoto.load", cause);
      throw cause;
    }
  });
}
