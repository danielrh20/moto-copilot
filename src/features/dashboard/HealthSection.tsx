"use client";

import { useCountUp } from "@/hooks/useCountUp";
import { GlassCard } from "@/components/ui/GlassCard";
import { Reveal } from "@/components/ui/Reveal";
import type { DashboardStats } from "./buildDashboard";

const NUM = new Intl.NumberFormat("es-CO");

function HealthBars({ score }: { readonly score: number }) {
  const filled = Math.round((score / 100) * 5);
  return (
    <div className="mt-4 flex gap-2" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-2 flex-1 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#C1EB1D] transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: i < filled ? "100%" : "0%" }}
          />
        </div>
      ))}
    </div>
  );
}

export interface HealthSectionProps {
  readonly score: number | null;
  readonly stats: DashboardStats;
}

export function HealthSection({ score, stats }: HealthSectionProps) {
  const animated = useCountUp(score ?? 0);
  const km = stats.kmPerMonth ?? 0;
  const kmAnimated = useCountUp(km);
  const soat = stats.daysToSoat;
  const soatAnimated = useCountUp(soat === null ? 0 : Math.max(0, soat));

  return (
    <Reveal>
      <section aria-label="Salud de la moto" className="grid grid-cols-[1.2fr_1fr] gap-3">
        <GlassCard className="p-5">
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#A3A3A3]">Salud de la moto</p>
          <p className="mt-2 text-[44px] font-bold leading-none tracking-tight tabular-nums text-[#F5F5F5]">
            {score === null ? "-" : `${animated}%`}
          </p>
          {score !== null ? <HealthBars score={score} /> : <p className="mt-4 text-[13px] text-[#A3A3A3]">Sin datos suficientes</p>}
        </GlassCard>

        <div className="grid gap-3">
          <GlassCard className="p-4">
            <p className="text-[13px] font-medium text-[#A3A3A3]">Km/mes</p>
            <p className="mt-1 text-[20px] font-bold tabular-nums text-[#F5F5F5]">
              {stats.kmPerMonth === null ? "—" : NUM.format(kmAnimated)}
            </p>
          </GlassCard>
          <GlassCard className="p-4">
            <p className="text-[13px] font-medium text-[#A3A3A3]">Días al SOAT</p>
            <p className="mt-1 text-[20px] font-bold tabular-nums text-[#F5F5F5]">
              {soat === null ? "—" : NUM.format(soatAnimated)}
            </p>
          </GlassCard>
        </div>
      </section>
    </Reveal>
  );
}
