"use client";

import { useCallback } from "react";
import type { Database } from "@/types/database.types";
import { useAsyncData, type UseDataResult } from "./useAsyncData";
import { useSupabaseClient } from "./useSupabaseClient";

type MaintenanceTypeRow =
  Database["public"]["Tables"]["maintenance_types"]["Row"];

export type UseMaintenanceTypesResult = UseDataResult<
  readonly MaintenanceTypeRow[]
>;

export function useMaintenanceTypes(): UseMaintenanceTypesResult {
  const client = useSupabaseClient();

  const load = useCallback(async (): Promise<readonly MaintenanceTypeRow[]> => {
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
  }, [client]);

  return useAsyncData(load);
}
