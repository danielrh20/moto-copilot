import { ClipboardList } from "lucide-react";
import { URGENCY_LABEL } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { GlassCard } from "@/components/ui/GlassCard";
import type { MaintenanceView } from "./buildDashboard";
import { getMaintenanceMeta } from "./maintenanceMeta";
import { formatMetric, URGENCY_BADGE, URGENCY_COLOR } from "./urgency";

const TRACKED_TYPES = ["aceite", "cadena", "frenos"] as const;

const GRID_LABEL: Readonly<Record<(typeof TRACKED_TYPES)[number], string>> = {
  aceite: "Aceite",
  cadena: "Cadena",
  frenos: "Frenos",
};

export interface ActivityGridProps {
  readonly views: readonly MaintenanceView[];
  readonly onRegister: () => void;
  readonly registerLabel?: string;
}

export function ActivityGrid({
  views,
  onRegister,
  registerLabel = "Registrar mantenimiento",
}: ActivityGridProps) {
  const trackedViews = views.filter((view) =>
    TRACKED_TYPES.some((tipo) => tipo === view.tipo),
  );

  return (
    <section aria-labelledby="activity-title">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 id="activity-title" className="text-lg font-bold">
          Mi Actividad
        </h2>
        <span className="text-xs text-[#929894]">Próximos vencimientos</span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {trackedViews.length === 0 ? (
          <EmptyState
            className="col-span-3"
            icon={ClipboardList}
            title={
              views.length === 0
                ? "Aún no hay mantenimientos"
                : "Aún no hay mantenimientos destacados"
            }
            description="Registra tu moto y tu primer mantenimiento para ver los próximos vencimientos."
            action={{ label: registerLabel, onClick: onRegister }}
          />
        ) : (
          TRACKED_TYPES.map((tipo) => {
            const view = trackedViews.find((item) => item.tipo === tipo);
            const { Icon } = getMaintenanceMeta(tipo);
            const metric = view === undefined ? null : formatMetric(view);
            const urgency =
              view !== undefined && view.estado !== "sin-datos"
                ? view.estado
                : null;
            const color = urgency === null ? "#929894" : URGENCY_COLOR[urgency];
            const unit =
              metric === null
                ? "sin registrar"
                : metric.unit === ""
                  ? "sin datos"
                  : metric.unit;
            const status =
              view === undefined
                ? "Sin registrar"
                : view.estado === "sin-datos"
                  ? "Sin datos suficientes"
                  : URGENCY_LABEL[URGENCY_BADGE[view.estado]];

            return (
              <GlassCard
                key={tipo}
                className="flex min-h-[148px] flex-col p-3"
                style={{ borderColor: urgency === null ? undefined : `${color}44` }}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                  <Icon
                    size={18}
                    strokeWidth={1.8}
                    className="text-[#929894]"
                    aria-hidden="true"
                  />
                </span>
                <p className="mt-3 truncate text-xs font-bold">
                  {GRID_LABEL[tipo]}
                </p>
                <p
                  className="mt-2 text-xl font-bold leading-none"
                  style={{ color }}
                >
                  {metric?.value ?? "—"}
                </p>
                <p className="mt-1 truncate text-[10px] text-[#929894]">
                  {unit}
                </p>
                <p
                  className="mt-1 truncate text-[10px] font-semibold"
                  style={{ color }}
                >
                  {status}
                </p>
              </GlassCard>
            );
          })
        )}
      </div>
    </section>
  );
}
