"use client";

import { ArrowLeft, Calendar, Gauge, Wrench } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { IntervalAdjustModal } from "@/components/modals/IntervalAdjustModal";
import { MaintenanceLogModal } from "@/components/modals/MaintenanceLogModal";
import { SnoozeMaintenanceModal } from "@/components/modals/SnoozeMaintenanceModal";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { Skeleton } from "@/components/ui/Skeleton";
import { addDays } from "@/domain/maintenance/date";
import { buildDashboard } from "@/features/dashboard/buildDashboard";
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


const MUTED_COLOR = "#929894";
const NUMBER_FORMAT = new Intl.NumberFormat("es-CO");
const AVG_FORMAT = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1 });
const DATE_FORMAT = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

function formatDate(iso: string): string {
  return DATE_FORMAT.format(new Date(`${iso}T00:00:00Z`));
}

function formatRange(dueDate: string): string {
  const start = addDays(dueDate, -5);
  const end = addDays(dueDate, 5);
  const startDate = new Date(`${start}T00:00:00Z`);
  const endDate = new Date(`${end}T00:00:00Z`);
  const sameMonth =
    startDate.getUTCMonth() === endDate.getUTCMonth() &&
    startDate.getUTCFullYear() === endDate.getUTCFullYear();

  if (sameMonth) {
    const month = new Intl.DateTimeFormat("es-CO", {
      month: "long",
      timeZone: "UTC",
    }).format(endDate);
    return `Entre el ${startDate.getUTCDate()} y el ${endDate.getUTCDate()} de ${month}`;
  }

  return `Entre el ${formatDate(start)} y el ${formatDate(end)}`;
}

export interface MaintenanceDetailViewProps {
  readonly tipo: string;
}

export function MaintenanceDetailView({ tipo }: MaintenanceDetailViewProps) {
  const motoState = useMoto();
  const maintenancesState = useMaintenances();
  const kmState = useKmRecords();
  const referenceDate = useReferenceDate();
  const [logOpen, setLogOpen] = useState(false);
  const [intervalOpen, setIntervalOpen] = useState(false);
  const [snoozeOpen, setSnoozeOpen] = useState(false);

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
  const maintenance = (maintenancesState.data ?? []).find((item) => item.tipo === tipo);
  const view = data?.views.find((item) => item.tipo === tipo);

  function refresh() {
    motoState.refresh();
    maintenancesState.refresh();
    kmState.refresh();
  }

  if (loading) {
    return (
      <>
        <Header title="Mantenimiento" />
        <div className="space-y-4" role="status" aria-label="Cargando detalle">
          <Skeleton className="h-40 rounded-3xl" />
          <Skeleton className="h-44 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
        </div>
      </>
    );
  }

  if (error !== null) {
    return (
      <>
        <Header title="Mantenimiento" />
        <ErrorState
          title="No se pudo cargar el mantenimiento"
          description={error.message}
          onRetry={refresh}
        />
      </>
    );
  }

  if (moto === null || data === null || referenceDate === null || maintenance === undefined || view === undefined) {
    return (
      <>
        <Header title="Mantenimiento" />
        <EmptyState
          icon={Wrench}
          title="Mantenimiento no encontrado"
          description="No encontramos este mantenimiento para tu moto."
        />
        <div className="mt-4 flex justify-center">
          <Link href="/mantenimiento" className="text-sm font-bold text-[#C1EB1D] underline-offset-4 hover:underline">
            Volver a la lista
          </Link>
        </div>
      </>
    );
  }

  const { nombre, Icon } = getMaintenanceMeta(tipo);
  const metric = formatMetric(view);
  const color = view.estado === "sin-datos" ? MUTED_COLOR : URGENCY_COLOR[view.estado];
  const progress = urgencyProgress(view.estado);
  const supportsKm = (maintenance.intervalo_km ?? 0) > 0;
  const supportsMeses = (maintenance.intervalo_meses ?? 0) > 0;

  return (
    <>
      <div className="mb-4">
        <Link
          href="/mantenimiento"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#929894] transition-colors hover:text-[#F5F5F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]"
        >
          <ArrowLeft size={16} strokeWidth={1.8} aria-hidden="true" />
          Mantenimientos
        </Link>
      </div>
      <Header title={nombre} />

      <div className="space-y-5 pb-4">
        <GlassCard className="p-6" style={{ borderColor: `${color}33` }}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5"
                style={{ color }}
              >
                <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#929894]">Estado</p>
                <div className="mt-2">
                  {view.estado === "sin-datos" ? (
                    <span className="text-sm font-bold text-[#929894]">Sin datos</span>
                  ) : (
                    <Badge status={URGENCY_BADGE[view.estado]} />
                  )}
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold leading-none tabular-nums" style={{ color }}>
                {metric.value}
              </p>
              {metric.unit !== "" && <p className="mt-1 text-xs text-[#929894]">{metric.unit}</p>}
            </div>
          </div>
          <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
              style={{ width: `${progress}%`, backgroundColor: color, boxShadow: `0 0 12px ${color}66` }}
            />
          </div>
        </GlassCard>

        <section aria-labelledby="estimate-title" className="space-y-3">
          <h2 id="estimate-title" className="text-lg font-bold">Estimación</h2>
          <GlassCard className="p-5">
            <div className="flex items-start gap-3">
              <Calendar size={18} className="mt-0.5 shrink-0 text-[#C1EB1D]" aria-hidden="true" />
              <div>
                <p className="text-sm text-[#929894]">Fecha estimada</p>
                <p className="mt-1 text-xl font-bold text-[#F5F5F5]">
                  {view.dueDate !== null ? formatRange(view.dueDate) : "Sin fecha estimada"}
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-start gap-3 border-t border-white/10 pt-4">
              <Gauge size={18} className="mt-0.5 shrink-0 text-[#929894]" aria-hidden="true" />
              <div>
                <p className="text-sm text-[#929894]">Km restantes</p>
                <p className="mt-1 text-xl font-bold text-[#F5F5F5]">
                  {view.kmRemaining !== null ? `${NUMBER_FORMAT.format(view.kmRemaining)} km` : "—"}
                </p>
              </div>
            </div>
          </GlassCard>
        </section>

        <section aria-labelledby="cycle-title" className="space-y-3">
          <h2 id="cycle-title" className="text-lg font-bold">Datos del ciclo</h2>
          <GlassCard className="divide-y divide-white/10 p-0">
            <div className="flex items-center justify-between gap-4 px-5 py-4">
              <span className="text-sm text-[#929894]">Último cambio</span>
              <span className="text-right text-sm font-semibold text-[#F5F5F5]">
                {maintenance.ultima_fecha !== null ? formatDate(maintenance.ultima_fecha) : "Sin registro"}
                {maintenance.ultimo_km !== null ? ` · ${NUMBER_FORMAT.format(maintenance.ultimo_km)} km` : ""}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-4">
              <span className="text-sm text-[#929894]">Intervalo actual</span>
              <span className="text-right text-sm font-semibold text-[#F5F5F5]">
                {[
                  supportsKm ? `${NUMBER_FORMAT.format(maintenance.intervalo_km ?? 0)} km` : null,
                  supportsMeses ? `${maintenance.intervalo_meses ?? 0} meses` : null,
                ]
                  .filter(Boolean)
                  .join(" · ") || "—"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-4">
              <span className="text-sm text-[#929894]">Ritmo de uso</span>
              <span className="text-right text-sm font-semibold text-[#F5F5F5]">
                {data.averageKmPerDay !== null ? `${AVG_FORMAT.format(data.averageKmPerDay)} km/día` : "Sin datos"}
              </span>
            </div>
          </GlassCard>
        </section>

        <section aria-labelledby="actions-title" className="space-y-3">
          <h2 id="actions-title" className="text-lg font-bold">Acciones</h2>
          <div className="grid gap-3">
            <PillButton variant="secondary" onClick={() => setIntervalOpen(true)} className="w-full">
              Ajustar intervalo
            </PillButton>
            <PillButton variant="secondary" onClick={() => setSnoozeOpen(true)} className="w-full">
              Posponer
            </PillButton>
            <PillButton onClick={() => setLogOpen(true)} className="w-full">
              Ya lo hice
            </PillButton>
          </div>
        </section>
      </div>

      {logOpen && (
        <MaintenanceLogModal
          currentKm={moto.km_actual}
          defaultDate={referenceDate}
          initialTipo={tipo}
          onClose={() => setLogOpen(false)}
          onSuccess={refresh}
        />
      )}

      {intervalOpen && (
        <IntervalAdjustModal
          maintenanceId={maintenance.id}
          title={nombre}
          currentIntervalKm={maintenance.intervalo_km}
          currentIntervalMeses={maintenance.intervalo_meses}
          supportsKm={supportsKm}
          supportsMeses={supportsMeses}
          onClose={() => setIntervalOpen(false)}
          onSuccess={refresh}
        />
      )}

      {snoozeOpen && (
        <SnoozeMaintenanceModal
          maintenanceId={maintenance.id}
          title={nombre}
          onClose={() => setSnoozeOpen(false)}
          onSuccess={refresh}
        />
      )}
    </>
  );
}
