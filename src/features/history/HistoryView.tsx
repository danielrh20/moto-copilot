"use client";

import { ClipboardList, Plus } from "lucide-react";
import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { MaintenanceLogModal } from "@/components/modals/MaintenanceLogModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { Skeleton } from "@/components/ui/Skeleton";
import { getMaintenanceMeta } from "@/features/dashboard/maintenanceMeta";
import { useReferenceDate } from "@/features/dashboard/useReferenceDate";
import {
  HISTORY_FILTERS,
  matchesHistoryFilter,
  type HistoryFilter,
} from "./filters";
import { formatHistoryDate } from "./formatDate";
import { useMaintenanceLogs } from "@/hooks/useMaintenanceLogs";
import { useMoto } from "@/hooks/useMoto";

const costFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

export function HistoryView() {
  const logsState = useMaintenanceLogs();
  const motoState = useMoto();
  const referenceDate = useReferenceDate();
  const [filter, setFilter] = useState<HistoryFilter>("todo");
  const [modalOpen, setModalOpen] = useState(false);

  const loading = logsState.loading || motoState.loading || referenceDate === null;
  const error = logsState.error ?? motoState.error;
  const logs = logsState.data ?? [];
  const filteredLogs = logs.filter((log) =>
    matchesHistoryFilter(log.tipo, filter),
  );
  const currentKm = motoState.data?.km_actual ?? 0;

  function handleRefresh() {
    logsState.refresh();
    motoState.refresh();
  }

  if (loading) {
    return (
      <>
        <Header title="Historial" />
        <div className="space-y-3" role="status" aria-label="Cargando historial">
          <div className="flex gap-2 overflow-hidden pb-1" aria-hidden="true">
            <Skeleton className="h-10 w-20 rounded-full" />
            <Skeleton className="h-10 w-24 rounded-full" />
            <Skeleton className="h-10 w-24 rounded-full" />
            <Skeleton className="h-10 w-24 rounded-full" />
            <Skeleton className="h-10 w-24 rounded-full" />
            <Skeleton className="h-10 w-24 rounded-full" />
          </div>
          <div className="space-y-3 border-l border-white/10 pl-5">
            {[0, 1, 2].map((item) => (
              <div key={item} className="relative">
                <span className="absolute -left-[26px] top-7 h-2 w-2 rounded-full bg-white/10" />
                <Skeleton className="h-32 rounded-3xl" />
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }

  if (error !== null || referenceDate === null) {
    return (
      <>
        <Header title="Historial" />
        <ErrorState
          title="No se pudo cargar el historial"
          description={error?.message ?? "Inténtalo de nuevo."}
          onRetry={handleRefresh}
        />
      </>
    );
  }

  return (
    <>
      <Header
        title="Historial"
        action={
          <PillButton
            variant="secondary"
            className="gap-1 px-4 text-xs"
            onClick={() => setModalOpen(true)}
          >
            <Plus size={15} />
            Registrar
          </PillButton>
        }
      />
      <div className="flex gap-2 overflow-x-auto pb-1">
        {HISTORY_FILTERS.map((option) => (
          <PillButton
            key={option.id}
            type="button"
            variant={filter === option.id ? "primary" : "secondary"}
            aria-pressed={filter === option.id}
            className="shrink-0 px-4 text-xs"
            onClick={() => setFilter(option.id)}
          >
            {option.label}
          </PillButton>
        ))}
      </div>
      {filteredLogs.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={
            logs.length === 0
              ? "Aún no hay mantenimientos registrados"
              : "No hay registros para este filtro"
          }
          description={
            logs.length === 0
              ? "Registra el primero para empezar tu historial."
              : "Prueba con otro filtro para ver tus registros."
          }
          action={
            logs.length === 0
              ? {
                  label: "Registrar el primer mantenimiento",
                  onClick: () => setModalOpen(true),
                }
              : undefined
          }
        />
      ) : (
        <div className="space-y-3 border-l border-white/10 pl-5">
          {filteredLogs.map((log) => {
            const { nombre, Icon } = getMaintenanceMeta(log.tipo);

            return (
              <div key={log.id} className="relative">
                <span className="absolute -left-[26px] top-7 h-2 w-2 rounded-full bg-[#C1EB1D]" />
                <GlassCard className="p-5">
                  <p className="text-2xl font-bold text-[#F5F5F5]">
                    {formatHistoryDate(log.fecha)}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                        <Icon
                          size={19}
                          strokeWidth={1.8}
                          className="text-[#C1EB1D]"
                        />
                      </span>
                      <p className="truncate font-bold">{nombre}</p>
                    </div>
                    <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-[#F5F5F5]">
                      {log.km} km
                    </span>
                  </div>
                  {log.costo !== null && (
                    <p className="mt-3 text-sm text-[#929894]">
                      Costo: {costFormatter.format(log.costo)}
                    </p>
                  )}
                  {log.notas !== null && log.notas !== "" && (
                    <p className="mt-2 text-sm text-[#929894]">{log.notas}</p>
                  )}
                </GlassCard>
              </div>
            );
          })}
        </div>
      )}
      {modalOpen && (
        <MaintenanceLogModal
          currentKm={currentKm}
          defaultDate={referenceDate}
          onClose={() => setModalOpen(false)}
          onSuccess={handleRefresh}
        />
      )}
    </>
  );
}
