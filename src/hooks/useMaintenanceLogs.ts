"use client";

import { useCallback } from "react";
import type { Database } from "@/types/database.types";
import { loadCurrentMoto } from "./loadCurrentMoto";
import { useAsyncData, type UseDataResult } from "./useAsyncData";
import { useSupabaseClient } from "./useSupabaseClient";

type MaintenanceLogRow =
  Database["public"]["Tables"]["maintenance_logs"]["Row"];

export type UseMaintenanceLogsResult = UseDataResult<
  readonly MaintenanceLogRow[]
>;

export function useMaintenanceLogs(): UseMaintenanceLogsResult {
  const client = useSupabaseClient();

  const load = useCallback(async (): Promise<readonly MaintenanceLogRow[]> => {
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
  }, [client]);

  return useAsyncData(load);
}
