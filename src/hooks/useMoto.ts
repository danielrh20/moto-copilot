"use client";

import { useCallback } from "react";
import { logSupabaseError } from "@/lib/supabase/logError";
import { loadCurrentMoto, type MotoRow } from "./loadCurrentMoto";
import { useAsyncData, type UseDataResult } from "./useAsyncData";
import { useSupabaseClient } from "./useSupabaseClient";

export type UseMotoResult = UseDataResult<MotoRow>;

export function useMoto(): UseMotoResult {
  const client = useSupabaseClient();

  const load = useCallback(async (): Promise<MotoRow> => {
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
  }, [client]);

  return useAsyncData(load);
}
