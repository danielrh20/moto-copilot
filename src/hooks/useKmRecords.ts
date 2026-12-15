"use client";

import type { Database } from "@/types/database.types";
import { CACHE_KEYS } from "./cacheKeys";
import { loadCurrentMoto } from "./loadCurrentMoto";
import { useCachedData, type UseDataResult } from "./useCachedData";
import { useSupabaseClient } from "./useSupabaseClient";

type KmRecordRow = Database["public"]["Tables"]["km_records"]["Row"];

export type UseKmRecordsResult = UseDataResult<readonly KmRecordRow[]>;

export function useKmRecords(): UseKmRecordsResult {
  const client = useSupabaseClient();

  return useCachedData<readonly KmRecordRow[]>(
    CACHE_KEYS.kmRecords,
    async () => {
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
    },
  );
}
