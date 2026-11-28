"use client";

import { useCallback } from "react";
import type { Database } from "@/types/database.types";
import { loadCurrentMoto } from "./loadCurrentMoto";
import { useAsyncData, type UseDataResult } from "./useAsyncData";
import { useSupabaseClient } from "./useSupabaseClient";

type KmRecordRow = Database["public"]["Tables"]["km_records"]["Row"];

export type UseKmRecordsResult = UseDataResult<readonly KmRecordRow[]>;

export function useKmRecords(): UseKmRecordsResult {
  const client = useSupabaseClient();

  const load = useCallback(async (): Promise<readonly KmRecordRow[]> => {
    if (client === null) {
      throw new Error("Supabase no está configurado");
    }

    const moto = await loadCurrentMoto(client);
    const { data, error } = await client
      .from("km_records")
      .select("*")
      .eq("moto_id", moto.id)
      .order("fecha", { ascending: false })
      .limit(30);

    if (error !== null) {
      throw error;
    }

    return data ?? [];
  }, [client]);

  return useAsyncData(load);
}
