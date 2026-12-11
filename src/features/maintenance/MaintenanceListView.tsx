"use client";

import { ChevronRight, Wrench } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { MaintenanceLogModal } from "@/components/modals/MaintenanceLogModal";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { GlassCard } from "@/components/ui/GlassCard";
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

const MUTED_COLOR = "#A3A3A3";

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

function statusShadow(view: MaintenanceView): string | undefined {
  if (view.estado === "urgente") {
    return "shadow-[0_18px_44px_-30px_rgba(245,185,66,0.65)]";
  }

  if (view.estado === "vencido") {
    return "shadow-[0_18px_44px_-30px_rgba(255,93,93,0.55)]";
  }

  return undefined;
}

export function MaintenanceListView() {
  const reduced = useReducedMotion() === true;
  const motoState = useMoto();
  const maintenancesState = useMaintenances();
  const kmState = useKmRecords();
  const referenceDate = useReferenceDate();
  const [filter, setFilter] = useState<Filter>("todos");
  const [logOpen, setLogOpen] = useState(false);
  const [logTipo, setLogTipo] = useState<string | undefined>(undefined);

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

  function openLog(tipo?: string) {
    setLogTipo(tipo);
    setLogOpen(true);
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
                  "rounded-full border px-4 py-2 text-[13px] font-bold transition-[transform,background-color,border-color] duration-150 ease-out active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100",
                  active
                    ? "border-[#C1EB1D] bg-[#C1EB1D]/10 text-[#C1EB1D]"
                    : "border-white/10 bg-white/5 text-[#A3A3A3] hover:bg-white/10",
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
            {filtered.map((view, index) => {
              const { nombre, Icon } = getMaintenanceMeta(view.tipo);
              const metric = formatMetric(view);
              const color = statusColor(view);
              const progress = urgencyProgress(view.estado);
              const label = statusLabel(view);
              const card = (
                <Link
                  href={`/mantenimiento/${encodeURIComponent(view.tipo)}`}
                  className="block rounded-3xl transition-transform duration-150 ease-out active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  <GlassCard
                    className={cn(
                      "p-5 transition-[background-color,box-shadow] duration-200 ease-out hover:bg-white/[0.06]",
                      statusShadow(view),
                    )}
                    style={{ borderColor: `${color}33` }}
                  >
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
                            <p className="mt-0.5 text-[13px] text-[#A3A3A3]">
                              {metric.detail ??
                                (metric.unit
                                  ? `${metric.value} ${metric.unit}`
                                  : "Sin datos suficientes")}
                            </p>
                          </div>
                          {view.estado === "sin-datos" ? (
                            <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3]">
                              {label}
                            </span>
                          ) : (
                            <Badge status={URGENCY_BADGE[view.estado]} className="shrink-0" />
                          )}
                        </div>
                        <div className="mt-3 flex items-baseline gap-1.5">
                          <span
                            className="text-[28px] font-bold leading-none tabular-nums"
                            style={{ color }}
                          >
                            {metric.value}
                          </span>
                          {metric.unit !== "" && (
                            <span className="text-[13px] font-semibold text-[#A3A3A3]">
                              {metric.unit}
                            </span>
                          )}
                        </div>
                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
                            style={{
                              width: `${progress}%`,
                              backgroundColor: color,
                              boxShadow: `0 0 12px ${color}66`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                </Link>
              );

              if (reduced) return <div key={view.id}>{card}</div>;
              return (
                <motion.div
                  key={view.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{
                    duration: 0.3,
                    ease: [0.23, 1, 0.32, 1],
                    delay: Math.min(index, 6) * 0.04,
                  }}
                >
                  {card}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-30 px-5">
        <div className="mx-auto max-w-md">
          <button
            type="button"
            onClick={() => openLog()}
            className="relative flex min-h-[68px] w-full items-center justify-center rounded-3xl border border-white/5 bg-[#1C1C1F] p-3 shadow-[0_12px_30px_rgba(0,0,0,0.35)] transition-[transform,background-color] duration-150 ease-out hover:bg-[#232327] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <span className="absolute left-3 grid h-11 w-11 place-items-center rounded-full bg-[#C1EB1D] text-[#131313]">
              <Wrench size={20} strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="text-base font-semibold text-[#F9F9F9]">
              Registrar mantenimiento
            </span>
            <span
              aria-hidden="true"
              className="absolute right-4 flex items-center text-[#A3A3A3]"
            >
              <ChevronRight size={17} strokeWidth={2.2} />
              <ChevronRight size={17} strokeWidth={2.2} className="-ml-2" />
              <ChevronRight size={17} strokeWidth={2.2} className="-ml-2" />
            </span>
          </button>
        </div>
      </div>

      {logOpen && (
        <MaintenanceLogModal
          currentKm={moto.km_actual}
          defaultDate={referenceDate}
          initialTipo={logTipo}
          onClose={() => {
            setLogOpen(false);
            setLogTipo(undefined);
          }}
          onSuccess={refresh}
        />
      )}
    </>
  );
}
