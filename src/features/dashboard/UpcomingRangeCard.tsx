"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { Reveal } from "@/components/ui/Reveal";
import type { MaintenanceView } from "./buildDashboard";

export interface UpcomingRangeCardProps {
  readonly hero: MaintenanceView | null;
  readonly currentKm: number;
}

function clamp(n: number, min: number, max: number) { return Math.min(max, Math.max(min, n)); }

export function UpcomingRangeCard({ hero, currentKm }: UpcomingRangeCardProps) {
  if (hero === null || hero.kmRemaining === null) return null;
  const target = currentKm + hero.kmRemaining;
  const start = Math.max(0, Math.floor((target - 300) / 100) * 100);
  const end = start + 600;
  const marks = Array.from({ length: 7 }, (_, i) => start + i * 100);
  const progress = ((clamp(currentKm, start, end) - start) / (end - start)) * 100;
  const targetPos = ((clamp(target, start, end) - start) / (end - start)) * 100;

  return (
    <Reveal>
      <GlassCard className="p-5">
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#A3A3A3]">Lo que viene</p>
        <div className="mt-5">
          <div className="relative h-10">
            <div className="absolute inset-x-0 top-4 h-2 rounded-full bg-white/10" />
            <div className="absolute top-4 h-2 rounded-full bg-[#C1EB1D]" style={{ width: `${progress}%` }} />
            {marks.map((m) => {
              const pos = ((m - start) / (end - start)) * 100;
              return <div key={m} className="absolute top-2 h-6 w-px bg-white/20" style={{ left: `${pos}%` }} aria-hidden="true" />;
            })}
            <div className="absolute top-1 h-8 w-1 -translate-x-1/2 rounded-full bg-[#C1EB1D]" style={{ left: `${targetPos}%` }} aria-hidden="true" />
          </div>
          <div className="mt-2 flex justify-between text-[11px] font-medium tabular-nums text-[#A3A3A3]">
            <span>{start.toLocaleString("es-CO")} km</span>
            <span>{end.toLocaleString("es-CO")} km</span>
          </div>
        </div>
      </GlassCard>
    </Reveal>
  );
}
