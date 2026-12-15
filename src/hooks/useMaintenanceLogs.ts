"use client";

import type { Database } from "@/types/database.types";
import { CACHE_KEYS } from "./cacheKeys";
import { loadCurrentMoto } from "./loadCurrentMoto";
import { useCachedData, type UseDataResult } from "./useCachedData";
import { useSupabaseClient } from "./useSupabaseClient";

type MaintenanceLogRow =
  Database["public"]["Tables"]["maintenance_logs"]["Row"];

export type UseMaintenanceLogsResult = UseDataResult<
  readonly MaintenanceLogRow[]
>;

export function useMaintenanceLogs(): UseMaintenanceLogsResult {
  const client = useSupabaseClient();

  return useCachedData<readonly MaintenanceLogRow[]>(
    CACHE_KEYS.maintenanceLogs,
    async () => {
      if (client === null) {
        throw new Error("Supabase no está configurado");
      }

      const moto = await loadCurrentMoto(client);
      const { data, error } = await client
        .from("maintenance_logs")
        .select("*")
        .eq("moto_id", moto.id)
        .order("fecha", { ascending: false })
        .order("created_at", { ascending: false });

      if (error !== null) {
        throw error;
      }

      return data ?? [];
    },
  );
}
