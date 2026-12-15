"use client";

import type { Database } from "@/types/database.types";
import { CACHE_KEYS } from "./cacheKeys";
import { useCachedData, type UseDataResult } from "./useCachedData";
import { useSupabaseClient } from "./useSupabaseClient";

type MaintenanceTypeRow =
  Database["public"]["Tables"]["maintenance_types"]["Row"];

export type UseMaintenanceTypesResult = UseDataResult<
  readonly MaintenanceTypeRow[]
>;

export function useMaintenanceTypes(): UseMaintenanceTypesResult {
  const client = useSupabaseClient();

  return useCachedData<readonly MaintenanceTypeRow[]>(
    CACHE_KEYS.maintenanceTypes,
    async () => {
      if (client === null) {
        throw new Error("Supabase no está configurado");
      }

      const { data, error } = await client
        .from("maintenance_types")
        .select("*")
        .order("id");

      if (error !== null) {
        throw error;
      }

      return data ?? [];
    },
  );
}
