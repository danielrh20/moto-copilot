import { redirect } from "next/navigation";
import { connection } from "next/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export async function AuthGuard() {
  await connection();

  if (hasSupabaseEnv()) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();

    if (data.user === null) {
      redirect("/login");
    }
  }

  return null;
}
