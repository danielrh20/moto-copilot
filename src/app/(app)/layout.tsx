import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { BottomNav } from "@/components/layout/BottomNav";
import { loadSessionMotoState } from "@/lib/supabase/sessionMoto";

export const instant = false;

export default async function AppLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();

  const session = await loadSessionMotoState();

  if (session.user === null) {
    redirect("/login");
  }

  if (session.motoId === null) {
    redirect("/onboarding");
  }

  return (
    <div className="flex min-h-[100dvh] flex-1 flex-col bg-[#0A0A0A] text-[#F5F5F5]">
      <main className="mx-auto w-full max-w-md px-5 pb-32 pt-[calc(env(safe-area-inset-top,0px)+4.5rem)]">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
