"use client";

import { useCallback } from "react";
import type { Database } from "@/types/database.types";
import { loadCurrentMoto } from "./loadCurrentMoto";
import { useAsyncData, type UseDataResult } from "./useAsyncData";
import { useSupabaseClient } from "./useSupabaseClient";

type MaintenanceRow = Database["public"]["Tables"]["maintenances"]["Row"];

export type UseMaintenancesResult = UseDataResult<readonly MaintenanceRow[]>;

export function useMaintenances(): UseMaintenancesResult {
  const client = useSupabaseClient();

  const load = useCallback(async (): Promise<readonly MaintenanceRow[]> => {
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
  }, [client]);

  return useAsyncData(load);
}
