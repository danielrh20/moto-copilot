"use client";

import { Bike } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { logSupabaseError } from "@/lib/supabase/logError";

const MIN_SPLASH_MS = 1100;

export default function SplashPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const startedAt = Date.now();

    async function resolveDestination(): Promise<string> {
      if (!hasSupabaseEnv()) {
        return "/onboarding";
      }

      try {
        const supabase = createClient();
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError !== null && authError.name !== "AuthSessionMissingError") {
          logSupabaseError("splash.getUser", authError);
        }

        if (user === null) {
          return "/onboarding";
        }

        const { data, error } = await supabase
          .from("motos")
          .select("id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (error !== null) {
          logSupabaseError("splash.motosSelect", error);
          return "/onboarding";
        }

        return data === null ? "/onboarding" : "/home";
      } catch (cause: unknown) {
        logSupabaseError("splash", cause);
        return "/onboarding";
      }
    }

    void resolveDestination().then(async (destination) => {
      const remaining = Math.max(0, MIN_SPLASH_MS - (Date.now() - startedAt));

      if (remaining > 0) {
        await new Promise((resolve) => setTimeout(resolve, remaining));
      }

      if (active) {
        router.replace(destination);
      }
    });

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-[#0A0A0A] px-8 text-[#F5F5F5]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#C1EB1D]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 translate-x-1/3 translate-y-1/3 rounded-full bg-[#C1EB1D]/5 blur-3xl"
      />

      <div className="relative z-10 flex flex-col items-center text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-3xl border border-[#C1EB1D]/25 bg-[#C1EB1D]/10">
          <Bike
            size={32}
            strokeWidth={1.8}
            className="text-[#C1EB1D]"
            aria-hidden="true"
          />
        </span>
        <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight">
          Tu moto, al día
        </h1>
        <p className="mt-3 max-w-xs text-sm text-[#929894]">
          Kilometraje, documentos y mantenimiento en un solo lugar.
        </p>
      </div>

      <div
        role="progressbar"
        aria-label="Cargando Moto Copilot"
        className="relative z-10 mt-10 h-1.5 w-56 overflow-hidden rounded-full bg-white/10"
      >
        <span className="splash-progress block h-full w-1/2 rounded-full bg-[#C1EB1D] shadow-[0_0_16px_#C1EB1D]" />
      </div>
      <p role="status" className="sr-only">
        Comprobando tu sesión y tu moto.
      </p>
    </main>
  );
}
