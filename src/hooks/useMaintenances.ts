"use client";

import type { Database } from "@/types/database.types";
import { CACHE_KEYS } from "./cacheKeys";
import { loadCurrentMoto } from "./loadCurrentMoto";
import { useCachedData, type UseDataResult } from "./useCachedData";
import { useSupabaseClient } from "./useSupabaseClient";

type MaintenanceRow = Database["public"]["Tables"]["maintenances"]["Row"];

export type UseMaintenancesResult = UseDataResult<readonly MaintenanceRow[]>;

export function useMaintenances(): UseMaintenancesResult {
  const client = useSupabaseClient();

  return useCachedData<readonly MaintenanceRow[]>(
    CACHE_KEYS.maintenances,
    async () => {
      if (client === null) {
        throw new Error("Supabase no está configurado");
      }

      const moto = await loadCurrentMoto(client);
      const { data, error } = await client
        .from("maintenances")
        .select("*")
        .eq("moto_id", moto.id)
        .eq("activo", true)
        .order("tipo");

      if (error !== null) {
        throw error;
      }

      return data ?? [];
    },
  );
}
