import type { User } from "@supabase/supabase-js";
import { hasSupabaseEnv } from "./env";
import { logSupabaseError } from "./logError";
import { createClient } from "./server";

export interface SessionMotoState {
  readonly user: User | null;
  readonly motoId: string | null;
}

export async function loadSessionMotoState(): Promise<SessionMotoState> {
  if (!hasSupabaseEnv()) {
    return { user: null, motoId: null };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError !== null && authError.name !== "AuthSessionMissingError") {
    logSupabaseError("sessionMoto.getUser", authError);
  }

  if (user === null) {
    return { user: null, motoId: null };
  }

  const { data, error } = await supabase
    .from("motos")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error !== null) {
    logSupabaseError("sessionMoto.motosSelect", error);
    return { user, motoId: null };
  }

  return { user, motoId: data?.id ?? null };
}
