import { ClipboardList } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { GlassCard } from "@/components/ui/GlassCard";
import type { MaintenanceView } from "./buildDashboard";
import { getMaintenanceMeta } from "./maintenanceMeta";
import { formatMetric, URGENCY_BADGE } from "./urgency";

export interface MaintenanceListProps {
  readonly views: readonly MaintenanceView[];
}

function metricText(view: MaintenanceView): string {
  const metric = formatMetric(view);

  if (metric.value === "—") {
    return "Sin datos suficientes";
  }

  const main = `${metric.value} ${metric.unit}`.trim();

  return metric.detail === null ? main : `${main} · ${metric.detail}`;
}

export function MaintenanceList({ views }: MaintenanceListProps) {
  if (views.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No hay más mantenimientos"
        description="Los próximos vencimientos aparecerán aquí."
      />
    );
  }

  return (
    <div className="space-y-3">
      {views.map((view) => {
        const { nombre, Icon } = getMaintenanceMeta(view.tipo);

        return (
          <GlassCard key={view.id} className="flex items-center gap-4 p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
              <Icon size={19} strokeWidth={1.8} className="text-[#929894]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{nombre}</p>
              <p className="mt-1 text-sm text-[#929894]">{metricText(view)}</p>
            </div>
            {view.estado === "sin-datos" ? (
              <span className="shrink-0 text-xs text-[#929894]">Sin datos</span>
            ) : (
              <Badge status={URGENCY_BADGE[view.estado]} />
            )}
          </GlassCard>
        );
      })}
    </div>
  );
}
