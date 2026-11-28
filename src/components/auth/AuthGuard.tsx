import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

async function RequireSession() {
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

export function AuthGuard({ children }: { readonly children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <RequireSession />
      {children}
    </Suspense>
  );
}
