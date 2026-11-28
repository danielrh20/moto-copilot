import { Badge } from "@/components/ui/Badge";
import { GlassCard } from "@/components/ui/GlassCard";
import type { MaintenanceView } from "./buildDashboard";
import { getMaintenanceMeta } from "./maintenanceMeta";
import { formatMetric, URGENCY_BADGE, URGENCY_COLOR } from "./urgency";

export interface HeroCardProps {
  readonly view: MaintenanceView;
}

export function HeroCard({ view }: HeroCardProps) {
  const { nombre, Icon } = getMaintenanceMeta(view.tipo);
  const metric = formatMetric(view);
  const color =
    view.estado === "sin-datos" ? "#929894" : URGENCY_COLOR[view.estado];

  return (
    <GlassCard
      className="p-6"
      style={{ borderColor: `${color}55` }}
      aria-label={`Mantenimiento prioritario: ${nombre}`}
    >
      <div className="flex items-start justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
          <Icon size={22} strokeWidth={1.8} style={{ color }} />
        </span>
        {view.estado !== "sin-datos" && (
          <Badge status={URGENCY_BADGE[view.estado]} />
        )}
      </div>
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#929894]">
        Próximo mantenimiento
      </p>
      <p className="mt-1 text-lg font-bold">{nombre}</p>
      <p className="mt-3 text-5xl font-bold leading-none" style={{ color }}>
        {metric.value}
        {metric.unit !== "" && (
          <span className="ml-2 text-lg font-semibold">{metric.unit}</span>
        )}
      </p>
      {metric.detail !== null && (
        <p className="mt-3 text-sm text-[#929894]">{metric.detail}</p>
      )}
    </GlassCard>
  );
}
