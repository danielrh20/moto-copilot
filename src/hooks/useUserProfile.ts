"use client";

import { useCallback } from "react";
import {
  resolveUserProfile,
  type UserProfile,
} from "@/lib/user/profile";
import { useAsyncData, type UseDataResult } from "./useAsyncData";
import { useSupabaseClient } from "./useSupabaseClient";

export function useUserProfile(): UseDataResult<UserProfile> {
  const client = useSupabaseClient();

  const load = useCallback(async (): Promise<UserProfile> => {
    if (client === null) {
      throw new Error("Supabase no está configurado");
    }

    const {
      data: { user },
      error,
    } = await client.auth.getUser();

    if (error !== null) {
      throw error;
    }

    if (user === null) {
      throw new Error("Sesión no válida");
    }

    return resolveUserProfile(user);
  }, [client]);

  return useAsyncData(load);
}
