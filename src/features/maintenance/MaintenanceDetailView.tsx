"use client";

import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  SlidersHorizontal,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { IntervalAdjustModal } from "@/components/modals/IntervalAdjustModal";
import { MaintenanceLogModal } from "@/components/modals/MaintenanceLogModal";
import { SnoozeMaintenanceModal } from "@/components/modals/SnoozeMaintenanceModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { Skeleton } from "@/components/ui/Skeleton";
import { addDays, diffDays } from "@/domain/maintenance/date";
import { buildDashboard } from "@/features/dashboard/buildDashboard";
import { getMaintenanceMeta } from "@/features/dashboard/maintenanceMeta";
import { URGENCY_COLOR } from "@/features/dashboard/urgency";
import { useReferenceDate } from "@/features/dashboard/useReferenceDate";
import { useKmRecords } from "@/hooks/useKmRecords";
import { useMaintenances } from "@/hooks/useMaintenances";
import { useMoto } from "@/hooks/useMoto";
import { cn } from "@/lib/utils/cn";

const MUTED_COLOR = "#A3A3A3";
const NUMBER_FORMAT = new Intl.NumberFormat("es-CO");
const AVG_FORMAT = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1 });
const SHORT_DATE = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const SHORT_MONTH = new Intl.DateTimeFormat("es-CO", {
  month: "short",
  timeZone: "UTC",
});
const RULER_MARKS = 20;

function formatShortDate(iso: string): string {
  const parts = SHORT_DATE.formatToParts(new Date(`${iso}T00:00:00Z`));
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  const month = (parts.find((part) => part.type === "month")?.value ?? "").replace(".", "");
  return `${day} ${month}`;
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
    const month = SHORT_MONTH.format(endDate).replace(".", "");
    return `${startDate.getUTCDate()} - ${endDate.getUTCDate()} ${month}`;
  }

  return `${formatShortDate(start)} - ${formatShortDate(end)}`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

interface CycleCardProps {
  readonly label: string;
  readonly value: string;
  readonly hint: string;
}

function CycleCard({ label, value, hint }: CycleCardProps) {
  return (
    <div className="rounded-3xl border border-white/5 bg-[#1C1C1F] p-3 text-center">
      <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#A3A3A3]">
        {label}
      </p>
      <p className="mt-2 truncate text-xl font-bold leading-none tabular-nums text-[#F9F9F9]">
        {value}
      </p>
      <p className="mt-1 truncate text-[10px] font-medium text-[#A3A3A3]">
        {hint}
      </p>
    </div>
  );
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
          <Skeleton className="h-64 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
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

  const { nombre } = getMaintenanceMeta(tipo);
  const color = view.estado === "sin-datos" ? MUTED_COLOR : URGENCY_COLOR[view.estado];
  const supportsKm = (maintenance.intervalo_km ?? 0) > 0;
  const supportsMeses = (maintenance.intervalo_meses ?? 0) > 0;

  const weeks =
    view.daysRemaining !== null ? Math.max(0, Math.ceil(view.daysRemaining / 7)) : null;
  const weeksCaption = weeks === 1 ? "semana" : "semanas";

  const kmText =
    view.kmRemaining === null
      ? "Sin kilometraje estimado"
      : view.kmRemaining === 0
        ? "Estás en el límite del intervalo"
        : `Faltan unos ${NUMBER_FORMAT.format(view.kmRemaining)} km`;

  const kmTarget =
    maintenance.ultimo_km !== null && (maintenance.intervalo_km ?? 0) > 0
      ? maintenance.ultimo_km + (maintenance.intervalo_km ?? 0)
      : null;

  let showRuler = false;
  let rulerRatio = 0;
  let rulerStartLabel = "";
  let rulerEndLabel = "";

  if (maintenance.ultimo_km !== null && kmTarget !== null) {
    const span = Math.max(1, kmTarget - maintenance.ultimo_km);
    rulerRatio = clamp((moto.km_actual - maintenance.ultimo_km) / span, 0, 1);
    rulerStartLabel = `${NUMBER_FORMAT.format(maintenance.ultimo_km)} km`;
    rulerEndLabel = `${NUMBER_FORMAT.format(kmTarget)} km`;
    showRuler = true;
  } else if (maintenance.ultima_fecha !== null && view.dueDate !== null) {
    const span = Math.max(1, diffDays(maintenance.ultima_fecha, view.dueDate));
    rulerRatio = clamp(
      diffDays(maintenance.ultima_fecha, referenceDate) / span,
      0,
      1,
    );
    rulerStartLabel = formatShortDate(maintenance.ultima_fecha);
    rulerEndLabel = formatShortDate(view.dueDate);
    showRuler = true;
  }

  const progress = Math.round(rulerRatio * 100);
  const currentMark = Math.round((RULER_MARKS - 1) * rulerRatio);

  const intervalValue =
    supportsKm && maintenance.intervalo_km !== null
      ? NUMBER_FORMAT.format(maintenance.intervalo_km)
      : supportsMeses && maintenance.intervalo_meses !== null
        ? String(maintenance.intervalo_meses)
        : "—";
  const intervalHint = supportsKm
    ? supportsMeses && maintenance.intervalo_meses !== null
      ? `km · ${maintenance.intervalo_meses} m`
      : "km"
    : supportsMeses
      ? "meses"
      : "sin intervalo";

  return (
    <>
      <div className="mb-4">
        <Link
          href="/mantenimiento"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#A3A3A3] transition-[color,opacity] duration-150 ease-out hover:text-[#F5F5F5] active:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none"
        >
          <ArrowLeft size={16} strokeWidth={1.8} aria-hidden="true" />
          Mantenimientos
        </Link>
      </div>
      <Header title={nombre} />

      <div className="space-y-5 pb-4">
        <GlassCard
          className={cn(
            "p-6",
            view.estado === "urgente" &&
              "shadow-[0_20px_60px_-40px_rgba(245,185,66,0.55)]",
            view.estado === "vencido" &&
              "shadow-[0_20px_60px_-40px_rgba(255,93,93,0.45)]",
          )}
        >
          <div className="flex flex-col items-center text-center">
            <ProgressRing
              progress={progress}
              color={color}
              size={220}
              strokeWidth={12}
              label={`${weeks ?? 0} ${weeksCaption} restantes`}
              display={weeks === null ? "—" : String(weeks)}
              displayClassName="text-6xl"
              caption={weeks === null ? undefined : weeksCaption}
              valueText={weeks === null ? "Sin datos" : `${weeks} ${weeksCaption}`}
            />
            <p className="mt-6 text-lg font-bold text-[#F9F9F9]">
              {view.dueDate !== null ? formatRange(view.dueDate) : "Sin fecha estimada"}
            </p>
            <p className="mt-1 text-sm font-medium text-[#A3A3A3]">{kmText}</p>
          </div>
        </GlassCard>

        {showRuler ? (
          <section aria-label="Kilometraje del ciclo">
            <GlassCard className="p-5">
              <div
                className="flex h-6 w-full items-end justify-between"
                aria-hidden="true"
              >
                {Array.from({ length: RULER_MARKS }).map((_, index) => (
                  <div
                    key={index}
                    className={
                      index === currentMark
                        ? "h-6 w-[6px] shrink-0 rounded-full bg-[#C1EB1D]"
                        : "h-4 w-[6px] shrink-0 rounded-full bg-[#A3A3A3]/50"
                    }
                  />
                ))}
              </div>

              <div
                role="progressbar"
                aria-label="Progreso del ciclo de mantenimiento"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                className="mt-1 h-2 w-full rounded-full bg-[#2A2A2A]"
              >
                <div
                  className="h-2 rounded-full bg-[#C1EB1D]"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-xs font-medium">
                <span className="text-[#A3A3A3]">{rulerStartLabel}</span>
                <span className="text-[#F9F9F9]">{rulerEndLabel}</span>
              </div>
            </GlassCard>
          </section>
        ) : null}

        <section aria-label="Datos del ciclo">
          <div className="grid grid-cols-3 gap-3">
            <CycleCard
              label="Último cambio"
              value={
                maintenance.ultima_fecha !== null
                  ? formatShortDate(maintenance.ultima_fecha)
                  : "—"
              }
              hint={
                maintenance.ultimo_km !== null
                  ? `${NUMBER_FORMAT.format(maintenance.ultimo_km)} km`
                  : "Sin registro"
              }
            />
            <CycleCard label="Intervalo" value={intervalValue} hint={intervalHint} />
            <CycleCard
              label="Ritmo"
              value={
                data.averageKmPerDay !== null
                  ? AVG_FORMAT.format(data.averageKmPerDay)
                  : "—"
              }
              hint="km/día"
            />
          </div>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <PillButton
            variant="secondary"
            onClick={() => setIntervalOpen(true)}
            className="w-full gap-2 px-3 text-[13px]"
          >
            <SlidersHorizontal size={16} strokeWidth={1.9} aria-hidden="true" />
            Cambiar intervalo
          </PillButton>
          <PillButton
            variant="secondary"
            onClick={() => setSnoozeOpen(true)}
            className="w-full gap-2 px-3 text-[13px]"
          >
            <Clock size={16} strokeWidth={1.9} aria-hidden="true" />
            Posponer
          </PillButton>
        </div>

        <button
          type="button"
          onClick={() => setLogOpen(true)}
          className="relative flex min-h-[68px] w-full items-center justify-center rounded-3xl border border-white/5 bg-[#1C1C1F] p-3 transition-[transform,background-color] duration-150 ease-out hover:bg-[#232327] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <span className="absolute left-3 grid h-11 w-11 place-items-center rounded-full bg-[#C1EB1D] text-[#131313]">
            <Check size={20} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="text-base font-semibold text-[#F9F9F9]">Desliza: ya lo hice</span>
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
