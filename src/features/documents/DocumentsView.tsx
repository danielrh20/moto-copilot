"use client";

import { ClipboardCheck, Plus, ShieldCheck, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { Skeleton } from "@/components/ui/Skeleton";
import { useReferenceDate } from "@/features/dashboard/useReferenceDate";
import { diffDays } from "@/domain/maintenance/date";
import { useMoto } from "@/hooks/useMoto";
import { isValidIsoDate } from "@/lib/validation/input";

interface DocState {
  readonly days: number | null;
  readonly label: string;
  readonly color: string;
  readonly bg: string;
  readonly progress: number;
}

function docState(expiration: string | null, referenceDate: string): DocState {
  if (expiration === null || !isValidIsoDate(expiration)) {
    return { days: null, label: "Sin fecha registrada", color: "#929894", bg: "rgba(255,255,255,0.04)", progress: 0 };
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

function formatDate(iso: string | null): string {
  if (iso === null || !isValidIsoDate(iso)) return "Sin fecha";
  return new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}

interface DocCardProps {
  readonly title: string;
  readonly Icon: LucideIcon;
  readonly expiration: string | null;
  readonly referenceDate: string;
}

function DocCard({ title, Icon, expiration, referenceDate }: DocCardProps) {
  const state = docState(expiration, referenceDate);

  return (
    <GlassCard className="p-6" style={{ borderColor: `${state.color}33`, background: state.bg }}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5" style={{ color: state.color }}>
            <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#929894]">{title}</p>
            <p className="mt-0.5 text-sm text-[#929894]">Vence: {formatDate(expiration)}</p>
          </div>
        </div>
        <span className="rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: state.color, borderColor: `${state.color}44`, background: `${state.color}12` }}>
          {state.days !== null && state.days < 0 ? "Vencido" : state.days !== null && state.days <= 30 ? "Por vencer" : "Vigente"}
        </span>
      </div>

      <div className="mt-6 flex items-baseline gap-2">
        <span className="text-5xl font-bold leading-none tracking-tight tabular-nums" style={{ color: state.color }}>
          {state.days === null ? "—" : Math.abs(state.days)}
        </span>
        <span className="text-sm font-semibold text-[#929894]">
          {state.days === null ? "" : state.days < 0 ? (Math.abs(state.days) === 1 ? "día vencido" : "días vencidos") : state.days === 1 ? "día restante" : "días restantes"}
        </span>
      </div>

      <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{ width: `${state.progress}%`, backgroundColor: state.color, boxShadow: `0 0 12px ${state.color}66` }}
        />
      </div>
    </GlassCard>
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
          <Skeleton className="h-44 rounded-3xl" />
          <Skeleton className="h-44 rounded-3xl" />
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
        <DocCard title="SOAT" Icon={ShieldCheck} expiration={moto.soat_expira} referenceDate={referenceDate} />
        <DocCard title="Tecnomecánica" Icon={ClipboardCheck} expiration={moto.tecno_expira} referenceDate={referenceDate} />

        <section aria-labelledby="other-docs-title" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="other-docs-title" className="text-lg font-bold">Otros vencimientos</h2>
            <PillButton variant="secondary" className="gap-1 px-4 text-xs" onClick={() => setOtherOpen((v) => !v)}>
              <Plus size={14} aria-hidden="true" /> Agregar
            </PillButton>
          </div>
          {otherOpen ? (
            <GlassCard className="p-5">
              <p className="text-sm text-[#929894]">Impuesto, licencia y otros vencimientos estarán disponibles próximamente.</p>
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
