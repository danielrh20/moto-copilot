import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Header } from "@/components/layout/Header";
import { OnboardingFlow } from "@/features/onboarding/OnboardingFlow";
import { loadSessionMotoState } from "@/lib/supabase/sessionMoto";

export const instant = false;

export default async function OnboardingPage() {
  await connection();

  const session = await loadSessionMotoState();

  if (session.motoId !== null) {
    redirect("/home");
  }

  return (
    <main className="min-h-dvh bg-[#0A0A0A] px-5 pb-10 pt-[calc(env(safe-area-inset-top,0px)+5rem)] text-[#F5F5F5]">
      <div className="mx-auto w-full max-w-md">
        <Header title="Tu moto" />
        <OnboardingFlow isAuthenticated={session.user !== null} />
      </div>
    </main>
  );
}
