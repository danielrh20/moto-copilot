"use client";

import { Wrench } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { MaintenanceLogModal } from "@/components/modals/MaintenanceLogModal";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { Skeleton } from "@/components/ui/Skeleton";
import { buildDashboard, type MaintenanceView } from "@/features/dashboard/buildDashboard";
import { getMaintenanceMeta } from "@/features/dashboard/maintenanceMeta";
import {
  formatMetric,
  URGENCY_BADGE,
  URGENCY_COLOR,
  urgencyProgress,
} from "@/features/dashboard/urgency";
import { useReferenceDate } from "@/features/dashboard/useReferenceDate";
import { useKmRecords } from "@/hooks/useKmRecords";
import { useMaintenances } from "@/hooks/useMaintenances";
import { useMoto } from "@/hooks/useMoto";
import { cn } from "@/lib/utils/cn";

type Filter = "todos" | "proximos" | "vencidos";

const FILTERS: ReadonlyArray<{ readonly id: Filter; readonly label: string }> = [
  { id: "todos", label: "Todos" },
  { id: "proximos", label: "Próximos" },
  { id: "vencidos", label: "Vencidos" },
];

const MUTED_COLOR = "#929894";

function matchesFilter(view: MaintenanceView, filter: Filter): boolean {
  if (filter === "todos") return true;
  if (filter === "vencidos") return view.estado === "vencido";
  return view.estado === "proximo" || view.estado === "urgente";
}

function statusLabel(view: MaintenanceView): string {
  if (view.estado === "sin-datos") return "Sin datos";
  if (view.estado === "vencido") return "Vencido";
  if (view.estado === "urgente") return "Próximo";
  if (view.estado === "proximo") return "Próximo";
  return "Al día";
}

function statusColor(view: MaintenanceView): string {
  if (view.estado === "sin-datos") return MUTED_COLOR;
  return URGENCY_COLOR[view.estado];
}

export function MaintenanceListView() {
  const motoState = useMoto();
  const maintenancesState = useMaintenances();
  const kmState = useKmRecords();
  const referenceDate = useReferenceDate();
  const [filter, setFilter] = useState<Filter>("todos");
  const [logOpen, setLogOpen] = useState(false);

  const data = useMemo(() => {
    if (referenceDate === null || motoState.data === null) return null;

    return buildDashboard({
      referenceDate,
      moto: motoState.data,
      maintenances: maintenancesState.data ?? [],
      kmRecords: kmState.data ?? [],
    });
  }, [referenceDate, motoState.data, maintenancesState.data, kmState.data]);

  const loading =
    referenceDate === null ||
    motoState.loading ||
    maintenancesState.loading ||
    kmState.loading;
  const error = motoState.error ?? maintenancesState.error ?? kmState.error;
  const moto = motoState.data;

  function refresh() {
    motoState.refresh();
    maintenancesState.refresh();
    kmState.refresh();
  }

  if (loading) {
    return (
      <>
        <Header title="Mantenimiento" />
        <div className="space-y-3" role="status" aria-label="Cargando mantenimientos">
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24 rounded-full" />
            <Skeleton className="h-10 w-24 rounded-full" />
            <Skeleton className="h-10 w-24 rounded-full" />
          </div>
          <Skeleton className="h-28 rounded-3xl" />
          <Skeleton className="h-28 rounded-3xl" />
          <Skeleton className="h-28 rounded-3xl" />
        </div>
      </>
    );
  }

  if (error !== null) {
    return (
      <>
        <Header title="Mantenimiento" />
        <ErrorState
          title="No se pudieron cargar los mantenimientos"
          description={error.message}
          onRetry={refresh}
        />
      </>
    );
  }

  if (moto === null || data === null || referenceDate === null) {
    return (
      <>
        <Header title="Mantenimiento" />
        <EmptyState
          icon={Wrench}
          title="Sin datos de mantenimiento"
          description="Registra tu moto para ver el estado de tus mantenimientos."
        />
      </>
    );
  }

  const filtered = data.views.filter((view) => matchesFilter(view, filter));

  return (
    <>
      <Header title="Mantenimiento" />
      <div className="space-y-5 pb-24">
        <div className="flex gap-2" role="group" aria-label="Filtrar mantenimientos">
          {FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item.id)}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none",
                  active
                    ? "border-[#C1EB1D] bg-[#C1EB1D]/10 text-[#C1EB1D]"
                    : "border-white/10 bg-white/5 text-[#929894] hover:bg-white/10",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Wrench}
            title="Nada por aquí"
            description="No hay mantenimientos para este filtro."
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((view) => {
              const { nombre, Icon } = getMaintenanceMeta(view.tipo);
              const metric = formatMetric(view);
              const color = statusColor(view);
              const progress = urgencyProgress(view.estado);
              const label = statusLabel(view);

              return (
                <Link
                  key={view.id}
                  href={`/mantenimiento/${encodeURIComponent(view.tipo)}`}
                  className="block rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]"
                >
                  <GlassCard className="p-5 transition-colors hover:bg-white/[0.06]" style={{ borderColor: `${color}33` }}>
                    <div className="flex items-start gap-4">
                      <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5"
                        style={{ color }}
                      >
                        <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#F5F5F5]">{nombre}</p>
                            <p className="mt-0.5 text-xs text-[#929894]">
                              {metric.detail ?? (metric.unit ? `${metric.value} ${metric.unit}` : "Sin datos suficientes")}
                            </p>
                          </div>
                          {view.estado === "sin-datos" ? (
                            <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#929894]">
                              {label}
                            </span>
                          ) : (
                            <Badge status={URGENCY_BADGE[view.estado]} className="shrink-0" />
                          )}
                        </div>
                        <div className="mt-3 flex items-baseline gap-1.5">
                          <span className="text-2xl font-bold leading-none tabular-nums" style={{ color }}>
                            {metric.value}
                          </span>
                          {metric.unit !== "" && (
                            <span className="text-xs font-semibold text-[#929894]">{metric.unit}</span>
                          )}
                        </div>
                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
                            style={{ width: `${progress}%`, backgroundColor: color, boxShadow: `0 0 12px ${color}66` }}
                          />
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 px-5">
        <div className="mx-auto max-w-md">
          <PillButton onClick={() => setLogOpen(true)} className="w-full shadow-[0_12px_30px_rgba(193,235,29,0.2)]">
            Registrar mantenimiento
          </PillButton>
        </div>
      </div>

      {logOpen && (
        <MaintenanceLogModal
          currentKm={moto.km_actual}
          defaultDate={referenceDate}
          onClose={() => setLogOpen(false)}
          onSuccess={refresh}
        />
      )}
    </>
  );
}
