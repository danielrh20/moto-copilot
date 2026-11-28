"use client";

import { useCallback } from "react";
import { useAsyncData, type UseDataResult } from "./useAsyncData";
import { useSupabaseClient } from "./useSupabaseClient";

function resolveName(user: {
  readonly email?: string | null;
  readonly user_metadata?: unknown;
}): string {
  const metadata = user.user_metadata;

  if (typeof metadata === "object" && metadata !== null) {
    const record = metadata as Record<string, unknown>;
    const fullName = record.full_name;
    const name = record.name;

    if (typeof fullName === "string" && fullName.trim() !== "") {
      return fullName.trim();
    }

    if (typeof name === "string" && name.trim() !== "") {
      return name.trim();
    }
  }

  if (typeof user.email === "string" && user.email.includes("@")) {
    return user.email.slice(0, user.email.indexOf("@"));
  }

  return "motociclista";
}

export function useUserDisplayName(): UseDataResult<string> {
  const client = useSupabaseClient();

  const load = useCallback(async (): Promise<string> => {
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

    return resolveName(user);
  }, [client]);

  return useAsyncData(load);
}
