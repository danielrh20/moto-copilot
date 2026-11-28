"use client";

import { useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export type SupabaseBrowserClient = ReturnType<typeof createClient>;

export function useSupabaseClient(): SupabaseBrowserClient | null {
  return useMemo(() => (hasSupabaseEnv() ? createClient() : null), []);
}
