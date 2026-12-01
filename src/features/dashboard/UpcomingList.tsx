import { ClipboardList } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import type { MaintenanceView } from "./buildDashboard";
import { getMaintenanceMeta } from "./maintenanceMeta";
import {
  formatMetric,
  URGENCY_BADGE,
  URGENCY_COLOR,
  urgencyProgress,
} from "./urgency";

const MUTED_COLOR = "#929894";

export interface UpcomingListProps {
  readonly views: readonly MaintenanceView[];
  readonly title?: string;
  readonly onRegister?: (tipo?: string) => void;
  readonly registerLabel?: string;
  readonly limit?: number;
}

export function UpcomingList({
  views,
  title = "Próximos Vencimientos",
  onRegister,
  registerLabel = "Ya lo hice",
  limit,
}: UpcomingListProps) {
  const visibleViews = limit === undefined ? views : views.slice(0, limit);

  return (
    <section aria-labelledby="upcoming-title">
      <h2 id="upcoming-title" className="mb-3 text-lg font-bold">
        {title}
      </h2>
      {visibleViews.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Sin mantenimientos todavía"
          description="Registra tu moto y sus mantenimientos para ver los próximos vencimientos."
          action={
            onRegister === undefined
              ? undefined
              : { label: registerLabel, onClick: () => onRegister() }
          }
        />
      ) : (
        <div className="space-y-3">
          {visibleViews.map((view) => {
            const { nombre, Icon } = getMaintenanceMeta(view.tipo);
            const metric = formatMetric(view);
            const color =
              view.estado === "sin-datos"
                ? MUTED_COLOR
                : URGENCY_COLOR[view.estado];
            const progress = urgencyProgress(view.estado);

              return (
                <GlassCard
                  key={view.id}
                  className="p-5"
                  style={{ borderColor: `${color}33` }}
                >
                  <Link
                    href={`/mantenimiento/${encodeURIComponent(view.tipo)}`}
                    aria-label={`Ver detalle de ${nombre}`}
                    className="block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]"
                  >
                  <div className="flex items-start gap-4">
                  <span
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5"
                    style={{ color }}
                  >
                    <Icon size={26} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-[#929894]">
                        {nombre}
                      </p>
                      {view.estado === "sin-datos" ? (
                        <span className="shrink-0 text-xs text-[#929894]">
                          Sin datos
                        </span>
                      ) : (
                        <Badge
                          status={URGENCY_BADGE[view.estado]}
                          className="shrink-0"
                        />
                      )}
                    </div>
                    <div className="mt-1.5 flex items-baseline gap-1.5">
                      <span
                        className="text-4xl font-bold leading-none tracking-tight tabular-nums"
                        style={{ color }}
                      >
                        {metric.value}
                      </span>
                      {metric.unit !== "" && (
                        <span className="text-sm font-semibold text-[#929894]">
                          {metric.unit}
                        </span>
                      )}
                    </div>
                    {metric.detail !== null && (
                      <p className="mt-1.5 text-xs text-[#929894]">
                        {metric.detail}
                      </p>
                    )}
                  </div>
                </div>
                </Link>
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
                    style={{
                      width: `${progress}%`,
                      backgroundColor: color,
                      boxShadow: `0 0 12px ${color}66`,
                    }}
                  />
                </div>
                {onRegister !== undefined && (
                  <PillButton
                    variant="secondary"
                    onClick={() => onRegister(view.tipo)}
                    className="mt-4 w-full text-xs"
                  >
                    {registerLabel}
                  </PillButton>
                )}
              </GlassCard>
            );
          })}
        </div>
      )}
    </section>
  );
}
