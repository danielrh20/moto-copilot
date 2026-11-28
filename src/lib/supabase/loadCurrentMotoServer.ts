import type { createClient } from "./server";
import type { Database } from "@/types/database.types";

type ServerClient = Awaited<ReturnType<typeof createClient>>;
type MotoRow = Database["public"]["Tables"]["motos"]["Row"];

export async function loadCurrentMotoServer(
  client: ServerClient,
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
