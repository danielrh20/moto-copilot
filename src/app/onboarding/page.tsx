import { redirect } from "next/navigation";
import { connection } from "next/server";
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
    <main className="min-h-dvh bg-[#131313] px-5 pb-[calc(env(safe-area-inset-bottom,0px)+2rem)] pt-[calc(env(safe-area-inset-top,0px)+2rem)] text-[#F9F9F9]">
      <div className="mx-auto w-full max-w-md">
        <OnboardingFlow isAuthenticated={session.user !== null} />
      </div>
    </main>
  );
}
