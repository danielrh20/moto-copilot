import type { Database } from "@/types/database.types";
import type { SupabaseBrowserClient } from "./useSupabaseClient";

export type MotoRow = Database["public"]["Tables"]["motos"]["Row"];

export async function loadCurrentMoto(
  client: SupabaseBrowserClient,
): Promise<MotoRow> {
  const {
    data: { user },
    error: authError,
  } = await client.auth.getUser();

  if (authError !== null) {
    throw authError;
  }

  if (user === null) {
    throw new Error("Sesión no válida");
  }

  const { data, error } = await client
    .from("motos")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error !== null) {
    throw error;
  }

  if (data === null) {
    throw new Error("No hay una moto registrada");
  }

  return data;
}
