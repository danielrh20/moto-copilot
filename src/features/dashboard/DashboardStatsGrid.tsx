"use client";

import { useCountUp } from "@/hooks/useCountUp";
import { GlassCard } from "@/components/ui/GlassCard";
import type { DashboardStats } from "./buildDashboard";

const COP = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const NUM = new Intl.NumberFormat("es-CO");

function StatCard({
  label,
  value,
  formatter,
}: {
  readonly label: string;
  readonly value: number;
  readonly formatter: (n: number) => string;
}) {
  const animated = useCountUp(value);
  return (
    <GlassCard className="p-4 text-center">
      <p className="text-[22px] font-bold leading-none tracking-tight tabular-nums text-[#F5F5F5]">
        {formatter(animated)}
      </p>
      <p className="mt-2 text-[13px] font-medium text-[#A3A3A3]">{label}</p>
    </GlassCard>
  );
}

export interface DashboardStatsGridProps {
  readonly stats: DashboardStats;
}

export function DashboardStatsGrid({ stats }: DashboardStatsGridProps) {
  const kmValue = stats.kmPerMonth ?? 0;
  const kmAnimated = useCountUp(kmValue);

  return (
    <section aria-label="Resumen rápido">
      <div className="grid grid-cols-3 gap-3">
        <GlassCard className="p-4 text-center">
          <p className="text-[22px] font-bold leading-none tracking-tight tabular-nums text-[#F5F5F5]">
            {stats.kmPerMonth === null ? "—" : NUM.format(kmAnimated)}
          </p>
          <p className="mt-2 text-[13px] font-medium text-[#A3A3A3]">Km al mes</p>
        </GlassCard>
        <StatCard label="Gasto total" value={stats.totalSpent} formatter={(n) => COP.format(n)} />
        <StatCard label="Tareas al día" value={Math.round(stats.tasksPerDay * 10)} formatter={(n) => (n / 10).toLocaleString("es-CO", { maximumFractionDigits: 1 })} />
      </div>
    </section>
  );
}
