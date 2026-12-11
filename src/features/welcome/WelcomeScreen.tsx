import { ArrowRight, Bike } from "lucide-react";
import Link from "next/link";
import { MotoFrontIllustration } from "@/components/ui/illustrations/MotoFrontIllustration";
import { StartOnboardingLink } from "./StartOnboardingLink";

export function WelcomeScreen() {
  return (
    <main className="relative flex min-h-[100dvh] flex-col overflow-hidden bg-[#131313] text-[#F9F9F9]">
      <section
        aria-label="Moto Copilot"
        className="relative h-[54dvh] min-h-[420px] shrink-0 bg-[#C1EB1D]"
        style={{ clipPath: "polygon(0 0, 100% 0, 100% 78%, 0 100%)" }}
      >
        <div className="absolute inset-x-0 top-[calc(env(safe-area-inset-top,0px)+1.25rem)] flex items-center gap-2.5 px-6 text-[#131313]">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#131313] text-[#C1EB1D]">
            <Bike size={18} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="text-[11px] font-bold uppercase tracking-[0.26em]">
            Moto Copilot
          </span>
        </div>

        <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center">
          <MotoFrontIllustration
            color="#131313"
            className="h-auto w-[74%] max-w-[320px]"
          />
        </div>
      </section>

      <section className="relative z-10 flex flex-1 flex-col justify-center px-6 pb-[calc(env(safe-area-inset-bottom,0px)+1.75rem)] pt-6">
        <div className="mx-auto w-full max-w-md">
          <h1 className="text-[2.55rem] font-bold leading-[1.04] tracking-[-0.03em]">
            Tu moto, al día,
            <br />
            sin acordarte
          </h1>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-[#A3A3A3]">
            Te avisamos del SOAT, la tecnomecánica y cada mantenimiento.
          </p>

          <StartOnboardingLink
            className="group mt-8 flex w-full items-center justify-between rounded-full bg-[#C1EB1D] py-2 pl-7 pr-2 text-[#131313] transition-[transform,filter] hover:brightness-105 active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <span className="text-lg font-bold">Empezar</span>
            <span className="grid h-14 w-14 place-items-center rounded-full bg-[#131313] text-[#C1EB1D] transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
              <ArrowRight size={22} strokeWidth={2.2} aria-hidden="true" />
            </span>
          </StartOnboardingLink>

          <p className="mt-5 text-center text-sm text-[#A3A3A3]">
            <Link
              href="/welcome/login"
              className="inline-flex min-h-11 items-center justify-center text-[#A3A3A3] transition-colors hover:text-[#F9F9F9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none"
            >
              ¿Ya tienes cuenta?&nbsp;
              <span className="font-semibold text-[#F9F9F9]">
                Inicia sesión
              </span>
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
