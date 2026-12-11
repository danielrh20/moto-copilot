"use client";

import { motion, useReducedMotion } from "motion/react";
import type { MaintenanceView } from "./buildDashboard";
import { getMaintenanceMeta } from "./maintenanceMeta";

function weeksLabel(days: number | null): string {
  if (days === null) return "";
  if (days < 0) return "vencido";
  const weeks = Math.max(1, Math.round(days / 7));
  return `${weeks} ${weeks === 1 ? "semana" : "semanas"}`;
}

export interface NextCareCardProps {
  readonly hero: MaintenanceView | null;
  readonly onOpen?: () => void;
}

export function NextCareCard({ hero, onOpen }: NextCareCardProps) {
  const reduced = useReducedMotion() === true;
  if (hero === null) return null;
  const { nombre, Icon } = getMaintenanceMeta(hero.tipo);
  const km = hero.kmRemaining !== null ? `~${hero.kmRemaining} km` : null;
  const weeks = weeksLabel(hero.daysRemaining);
  const detail = [km, weeks].filter(Boolean).join(" · ");

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      whileTap={reduced ? undefined : { scale: 0.98 }}
      className="w-full rounded-3xl bg-[#C1EB1D] p-5 text-left text-[#101300] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]"
    >
      <div className="flex items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-black/10">
          <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-black/60">Próximo cuidado</p>
          <p className="mt-0.5 truncate text-[20px] font-bold leading-tight">{nombre}</p>
          {detail && <p className="mt-1 text-[13px] font-medium text-black/70">{detail}</p>}
        </div>
      </div>
    </motion.button>
  );
}
