"use client";

import { ClipboardCheck, Plus, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { GlassCard } from "@/components/ui/GlassCard";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { Skeleton } from "@/components/ui/Skeleton";
import { useReferenceDate } from "@/features/dashboard/useReferenceDate";
import { diffDays } from "@/domain/maintenance/date";
import { useMoto } from "@/hooks/useMoto";
import { isValidIsoDate } from "@/lib/validation/input";
import { cn } from "@/lib/utils/cn";

interface DocState {
  readonly days: number | null;
  readonly label: string;
  readonly color: string;
  readonly bg: string;
  readonly progress: number;
}

function docState(expiration: string | null, referenceDate: string): DocState {
  if (expiration === null || !isValidIsoDate(expiration)) {
    return { days: null, label: "Sin fecha registrada", color: "#A3A3A3", bg: "rgba(255,255,255,0.04)", progress: 0 };
  }

  const days = diffDays(referenceDate, expiration);

  if (days < 0) {
    const overdue = Math.abs(days);
    return {
      days,
      label: `Vencido hace ${overdue} ${overdue === 1 ? "día" : "días"}`,
      color: "#EF4444",
      bg: "rgba(239,68,68,0.08)",
      progress: 100,
    };
  }

  if (days <= 30) {
    return {
      days,
      label: days === 1 ? "1 día restante" : `${days} días restantes`,
      color: "#F59E0B",
      bg: "rgba(245,158,11,0.08)",
      progress: Math.max(8, 100 - (days / 30) * 100),
    };
  }

  const progress = Math.max(8, Math.min(100, 100 - (days / 365) * 100));
  return {
    days,
    label: `${days} días restantes`,
    color: "#C1EB1D",
    bg: "rgba(193,235,29,0.06)",
    progress,
  };
}

const SHORT_DATE = new Intl.DateTimeFormat("es-CO", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(iso: string | null): string {
  if (iso === null || !isValidIsoDate(iso)) return "Sin fecha";
  const parts = SHORT_DATE.formatToParts(new Date(`${iso}T00:00:00Z`));
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  const month = (parts.find((part) => part.type === "month")?.value ?? "").replace(".", "");
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  return `${day} ${month} ${year}`;
}

function statusLabel(days: number | null): string {
  if (days === null) return "Sin fecha";
  if (days < 0) return "Vencido";
  if (days <= 30) return "Por vencer";
  return "Vigente";
}

function daysText(days: number | null): { readonly value: string; readonly unit: string } {
  if (days === null) return { value: "—", unit: "" };
  const absolute = Math.abs(days);
  return { value: String(absolute), unit: absolute === 1 ? "día" : "días" };
}

interface DocCardProps {
  readonly expiration: string | null;
  readonly referenceDate: string;
}

function SoatCard({ expiration, referenceDate }: DocCardProps) {
  const state = docState(expiration, referenceDate);
  const { value, unit } = daysText(state.days);
  const badge = statusLabel(state.days);
  const badgeClass =
    state.days !== null && state.days < 0
      ? "bg-[#EF4444] text-white"
      : state.days !== null && state.days <= 30
        ? "bg-[#131313] text-[#C1EB1D]"
        : "bg-[#131313]/10 text-[#131313]";

  return (
    <section
      aria-label="SOAT"
      className="relative overflow-hidden rounded-3xl bg-[#C1EB1D] p-5 text-[#131313]"
    >
      <span
        className={cn(
          "absolute right-4 top-4 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider",
          badgeClass,
        )}
      >
        {badge}
      </span>

      <div className="mt-1">
        <p className="text-lg font-bold leading-none">SOAT</p>
        <p className="mt-2 text-sm font-medium text-[#131313]/60">
          Vence el {formatDate(expiration)}
        </p>
      </div>

      <div className="mt-10 flex items-end justify-between gap-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#131313]/50">
          Restante
        </p>
        <p className="flex items-baseline gap-1 text-[#131313]">
          <span className="text-4xl font-bold leading-none tracking-tight tabular-nums">
            {value}
          </span>
          {unit !== "" && (
            <span className="text-sm font-semibold text-[#131313]/60">{unit}</span>
          )}
        </p>
      </div>

      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#131313]/15">
        <div
          className="h-full rounded-full bg-[#131313] transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{ width: `${state.progress}%` }}
        />
      </div>
    </section>
  );
}

function TecnoCard({ expiration, referenceDate }: DocCardProps) {
  const state = docState(expiration, referenceDate);
  const { value, unit } = daysText(state.days);
  const badgeClass =
    state.days !== null && state.days < 0
      ? "bg-[#EF4444]/15 text-[#FF9B9B]"
      : "bg-[#C1EB1D]/15 text-[#D8F57A]";

  return (
    <section
      aria-label="Tecnomecánica"
      className="relative rounded-3xl border border-white/10 bg-[#1C1C1F] p-5"
    >
      <span
        className={cn(
          "absolute right-4 top-4 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider",
          badgeClass,
        )}
      >
        {statusLabel(state.days)}
      </span>

      <div className="mt-1 pr-24">
        <p className="text-lg font-bold leading-none text-[#F9F9F9]">Tecnomecánica</p>
        <p className="mt-2 text-sm font-medium text-[#A3A3A3]">
          Vence el {formatDate(expiration)}
        </p>
      </div>

      <div className="mt-6 flex items-end justify-between gap-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A3A3A3]">
          Restante
        </p>
        <ProgressRing
          progress={state.progress}
          color={state.color}
          size={96}
          strokeWidth={8}
          label="Días restantes de tecnomecánica"
          display={value}
          caption={unit === "" ? undefined : unit}
          displayClassName="text-3xl"
          valueText={unit === "" ? "Sin datos" : `${value} ${unit}`}
        />
      </div>
    </section>
  );
}

export function DocumentsView() {
  const motoState = useMoto();
  const referenceDate = useReferenceDate();
  const [otherOpen, setOtherOpen] = useState(false);

  const loading = motoState.loading || referenceDate === null;
  const error = motoState.error;
  const moto = motoState.data;

  if (loading) {
    return (
      <>
        <Header title="Documentos" />
        <div className="space-y-4" role="status" aria-label="Cargando documentos">
          <Skeleton className="h-48 rounded-3xl" />
          <Skeleton className="h-48 rounded-3xl" />
        </div>
      </>
    );
  }

  if (error !== null) {
    return (
      <>
        <Header title="Documentos" />
        <ErrorState title="No se pudieron cargar los documentos" description={error.message} onRetry={motoState.refresh} />
      </>
    );
  }

  if (moto === null || referenceDate === null) {
    return (
      <>
        <Header title="Documentos" />
        <EmptyState icon={ShieldCheck} title="Sin datos" description="No encontramos tu moto." />
      </>
    );
  }

  return (
    <>
      <Header title="Documentos" />
      <div className="space-y-5 pb-4">
        <SoatCard expiration={moto.soat_expira} referenceDate={referenceDate} />
        <TecnoCard expiration={moto.tecno_expira} referenceDate={referenceDate} />

        <section aria-labelledby="other-docs-title" className="space-y-3">
          <h2 id="other-docs-title" className="text-lg font-bold">Otros vencimientos</h2>
          <button
            type="button"
            onClick={() => setOtherOpen((value) => !value)}
            className="flex min-h-14 w-full items-center justify-center gap-2 rounded-3xl border border-dashed border-white/15 bg-[#1C1C1F]/60 text-sm font-semibold text-[#A3A3A3] transition-colors hover:border-[#C1EB1D]/40 hover:text-[#F9F9F9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none"
          >
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            Agregar
          </button>
          {otherOpen ? (
            <GlassCard className="p-5">
              <p className="text-sm text-[#A3A3A3]">
                Impuesto, licencia y otros vencimientos estarán disponibles próximamente.
              </p>
            </GlassCard>
          ) : null}
        </section>

        <section aria-labelledby="renewal-title" className="space-y-3">
          <h2 id="renewal-title" className="text-lg font-bold">Historial de renovaciones</h2>
          <EmptyState
            icon={ClipboardCheck}
            title="Sin renovaciones registradas"
            description="Cuando registres una renovación, aparecerá aquí con fecha y costo."
          />
        </section>
      </div>
    </>
  );
}
