import { Bike, ShieldCheck } from "lucide-react";
import type { MotoScore } from "@/domain/maintenance";
import { GlassCard } from "@/components/ui/GlassCard";

export interface HeroCarouselProps {
  readonly score: MotoScore | null;
  readonly onRegisterMoto: () => void;
}

export function HeroCarousel({ score, onRegisterMoto }: HeroCarouselProps) {
  return (
    <section aria-label="Destacados" aria-roledescription="carrusel">
      <div
        tabIndex={0}
        className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-5 pb-3 [scrollbar-width:none] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] [&::-webkit-scrollbar]:hidden"
      >
        <article className="flex min-h-[324px] w-[85%] shrink-0 snap-center flex-col justify-between rounded-[28px] bg-[#C1EB1D] p-6 text-[#101300]">
          <div className="flex items-start justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black/10">
              <Bike size={22} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/60">
              Tu copiloto
            </span>
          </div>
          <div>
            <h2 className="text-2xl font-bold leading-tight">
              ¡Tu moto te espera!
            </h2>
            <p className="mt-2 text-sm text-black/70">
              Regístrala para anticiparte a cada mantenimiento.
            </p>
            <button
              type="button"
              onClick={onRegisterMoto}
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-black px-6 text-sm font-bold text-white transition-transform active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              Registra tu Moto
            </button>
          </div>
        </article>

        <article className="w-[85%] shrink-0 snap-center">
          <GlassCard className="flex min-h-[324px] flex-col justify-between p-6">
            <div className="flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#C1EB1D]/25 bg-[#C1EB1D]/10">
                <ShieldCheck
                  size={22}
                  strokeWidth={1.8}
                  className="text-[#C1EB1D]"
                  aria-hidden="true"
                />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#929894]">
                {score === null ? "Consejo" : "MotoScore"}
              </span>
            </div>
            {score === null ? (
              <div>
                <h2 className="text-xl font-bold leading-snug">
                  Mantén tu moto al día y evita reparaciones costosas.
                </h2>
                <p className="mt-3 text-sm text-[#929894]">
                  Un chequeo a tiempo siempre sale más barato.
                </p>
              </div>
            ) : (
              <div>
                <p className="text-5xl font-bold leading-none text-[#C1EB1D]">
                  {score.score}
                </p>
                <p className="mt-3 text-sm text-[#929894]">
                  {score.overdueCount} vencidos · {score.urgentCount} urgentes
                </p>
              </div>
            )}
          </GlassCard>
        </article>
      </div>
    </section>
  );
}
