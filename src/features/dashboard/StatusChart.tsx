import { GlassCard } from "@/components/ui/GlassCard";
import { MAINTENANCE_TYPE_IDS } from "@/features/motorcycles/maintenanceTypes";
import type { MaintenanceView } from "./buildDashboard";
import { getMaintenanceMeta } from "./maintenanceMeta";
import { URGENCY_COLOR, urgencyProgress } from "./urgency";

const MUTED_COLOR = "#3A3F3C";

export interface StatusChartProps {
  readonly views: readonly MaintenanceView[];
}

export function StatusChart({ views }: StatusChartProps) {
  const bars = MAINTENANCE_TYPE_IDS.map((tipo) => {
    const view = views.find((item) => item.tipo === tipo);
    const estado = view?.estado ?? "sin-datos";
    const { nombre, Icon } = getMaintenanceMeta(tipo);

    return {
      tipo,
      nombre,
      Icon,
      estado,
      color: estado === "sin-datos" ? MUTED_COLOR : URGENCY_COLOR[estado],
      progress: urgencyProgress(estado),
    };
  });

  const summary = bars
    .map((bar) => `${bar.nombre}: ${bar.estado.replace("-", " ")}`)
    .join(", ");

  return (
    <GlassCard className="p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Tu Estado</h2>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-bold text-[#929894]">
          Semana
        </span>
      </div>
      <div
        role="img"
        aria-label={`Estado de tus mantenimientos. ${summary}`}
        className="mt-6 flex h-44 items-end justify-between gap-2"
      >
        {bars.map(({ tipo, Icon, color, progress }) => (
          <div
            key={tipo}
            className="flex h-full flex-1 flex-col items-center justify-end gap-2"
          >
            <div className="flex w-full flex-1 items-end">
              <div
                className="w-full rounded-t-lg transition-[height] duration-500 ease-out motion-reduce:transition-none"
                style={{
                  height: `${progress}%`,
                  background: `linear-gradient(180deg, ${color} 0%, ${color}88 100%)`,
                  boxShadow: `0 -6px 24px ${color}44`,
                }}
              />
            </div>
            <Icon
              size={16}
              strokeWidth={1.8}
              aria-hidden="true"
              className="text-[#929894]"
            />
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
