"use client";

import { motion, useReducedMotion } from "motion/react";
import type { MotoScore } from "@/domain/maintenance";
import { GlassCard } from "@/components/ui/GlassCard";
import { MotoIllustration } from "@/components/ui/illustrations/MotoIllustration";
import { useCountUp } from "@/hooks/useCountUp";
import type { MotoRow } from "@/hooks/loadCurrentMoto";
import type { MaintenanceView } from "./buildDashboard";
import { getMaintenanceMeta } from "./maintenanceMeta";

export interface HomeHeroProps {
  readonly moto: MotoRow;
  readonly hero: MaintenanceView | null;
  readonly score: MotoScore | null;
}

function buildMessage(hero: MaintenanceView | null): string {
  if (hero === null) return "Registra tus mantenimientos para ver qué viene.";
  const nombre = getMaintenanceMeta(hero.tipo).nombre.toLowerCase();
  if (hero.estado === "vencido") return `El ${nombre} está vencido. Revísalo cuanto antes.`;
  if (hero.estado === "urgente") return `El ${nombre} está por vencer. Agenda una revisión.`;
  if (hero.estado === "proximo") return `El ${nombre} se acerca. Mantente al día.`;
  if (hero.estado === "sin-datos") return "Actualiza tu kilometraje para ver los próximos vencimientos.";
  return "Todo al día. Tu moto te lo agradece.";
}

function scoreColor(score: number): string {
  if (score >= 80) return "#C1EB1D";
  if (score >= 60) return "#F59E0B";
  return "#EF4444";
}

function ScoreRing({ score }: { readonly score: number }) {
  const reduced = useReducedMotion() === true;
  const animated = useCountUp(score);
  const color = scoreColor(score);
  const radius = 86;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative mx-auto h-[220px] w-[220px]" role="img" aria-label={`MotoScore ${score}% al día`}>
      <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90">
        <circle cx="110" cy="110" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="14" />
        <motion.circle
          cx="110"
          cy="110"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={reduced ? { strokeDashoffset: offset } : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={reduced ? { duration: 0 } : { duration: 1, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 10px ${color}66)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#A3A3A3]">MotoScore</p>
        <p className="mt-1 text-[44px] font-bold leading-none tracking-tight tabular-nums" style={{ color }}>
          {animated}%
        </p>
        <p className="mt-1 text-[13px] font-medium text-[#A3A3A3]">al día</p>
      </div>
    </div>
  );
}

export function HomeHero({ moto, hero, score }: HomeHeroProps) {
  const color = score === null ? "#C1EB1D" : scoreColor(score.score);

  return (
    <GlassCard className="relative overflow-hidden px-6 pb-6 pt-7">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 rounded-full blur-3xl"
        style={{ backgroundColor: `${color}14` }}
      />
      <div className="relative">
        <p className="text-center text-[13px] font-semibold uppercase tracking-[0.18em] text-[#A3A3A3]">
          {moto.marca} {moto.modelo}
        </p>
        <div className="mt-4">
          {score !== null ? (
            <ScoreRing score={score.score} />
          ) : (
            <div className="mx-auto flex h-[220px] w-[220px] items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-center">
              <div>
                <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#A3A3A3]">MotoScore</p>
                <p className="mt-2 text-[28px] font-bold text-[#F5F5F5]">Sin datos</p>
              </div>
            </div>
          )}
        </div>
        <div className="mx-auto -mt-2 max-w-[260px]">
          <MotoIllustration color={color} className="h-auto w-full" />
        </div>
        <p className="mx-auto mt-2 max-w-[22rem] text-center text-[16px] leading-relaxed text-[#A3A3A3]">
          {buildMessage(hero)}
        </p>
      </div>
    </GlassCard>
  );
}
