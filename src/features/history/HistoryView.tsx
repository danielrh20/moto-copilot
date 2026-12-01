"use client";

import { ClipboardList, Download, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { MaintenanceLogModal } from "@/components/modals/MaintenanceLogModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { Skeleton } from "@/components/ui/Skeleton";
import { getMaintenanceMeta } from "@/features/dashboard/maintenanceMeta";
import { useReferenceDate } from "@/features/dashboard/useReferenceDate";
import { MAINTENANCE_TYPE_IDS } from "@/features/motorcycles/maintenanceTypes";
import { useMaintenanceLogs } from "@/hooks/useMaintenanceLogs";
import { useMoto } from "@/hooks/useMoto";
import { cn } from "@/lib/utils/cn";
import { formatHistoryDate } from "./formatDate";

type TypeFilter = "todo" | (typeof MAINTENANCE_TYPE_IDS)[number];
type DateFilter = "todo" | "mes" | "anio";

const DATE_FILTERS: ReadonlyArray<{ readonly id: DateFilter; readonly label: string }> = [
  { id: "todo", label: "Todo" },
  { id: "mes", label: "Este mes" },
  { id: "anio", label: "Este año" },
];

const TYPE_FILTERS: ReadonlyArray<{ readonly id: TypeFilter; readonly label: string }> = [
  { id: "todo", label: "Todo" },
  ...MAINTENANCE_TYPE_IDS.map((id) => ({ id, label: getMaintenanceMeta(id).nombre })),
];

const costFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

function matchesDateFilter(fecha: string, filter: DateFilter, referenceDate: string): boolean {
  if (filter === "todo") return true;
  if (filter === "mes") return fecha.slice(0, 7) === referenceDate.slice(0, 7);
  return fecha.slice(0, 4) === referenceDate.slice(0, 4);
}

export function HistoryView() {
  const logsState = useMaintenanceLogs();
  const motoState = useMoto();
  const referenceDate = useReferenceDate();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("todo");
  const [dateFilter, setDateFilter] = useState<DateFilter>("todo");
  const [modalOpen, setModalOpen] = useState(false);

  const loading = logsState.loading || motoState.loading || referenceDate === null;
  const error = logsState.error ?? motoState.error;
  const logs = useMemo(() => logsState.data ?? [], [logsState.data]);
  const currentKm = motoState.data?.km_actual ?? 0;

  const filteredLogs = useMemo(() => {
    if (referenceDate === null) return [];
    return logs.filter(
      (log) =>
        (typeFilter === "todo" || log.tipo === typeFilter) &&
        matchesDateFilter(log.fecha, dateFilter, referenceDate),
    );
  }, [logs, typeFilter, dateFilter, referenceDate]);

  function handleRefresh() {
    logsState.refresh();
    motoState.refresh();
  }

  if (loading) {
    return (
      <>
        <Header title="Historial" />
        <div className="space-y-3" role="status" aria-label="Cargando historial">
          <div className="flex gap-2 overflow-hidden pb-1">
            <Skeleton className="h-10 w-20 rounded-full" />
            <Skeleton className="h-10 w-24 rounded-full" />
            <Skeleton className="h-10 w-24 rounded-full" />
          </div>
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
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
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              aria-label="Exportar historial"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#929894] transition-colors hover:bg-white/10 hover:text-[#F5F5F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]"
            >
              <Download size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <PillButton variant="secondary" className="gap-1 px-4 text-xs" onClick={() => setModalOpen(true)}>
              <Plus size={15} aria-hidden="true" />
              Registrar
            </PillButton>
          </div>
        }
      />

      <div className="print-content">
        <div className="space-y-3">
          <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filtrar por fecha">
            {DATE_FILTERS.map((option) => {
              const active = dateFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDateFilter(option.id)}
                  className={cn(
                    "shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]",
                    active ? "border-[#C1EB1D] bg-[#C1EB1D]/10 text-[#C1EB1D]" : "border-white/10 bg-white/5 text-[#929894] hover:bg-white/10",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filtrar por tipo">
            {TYPE_FILTERS.map((option) => {
              const active = typeFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTypeFilter(option.id)}
                  className={cn(
                    "shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]",
                    active ? "border-[#C1EB1D] bg-[#C1EB1D]/10 text-[#C1EB1D]" : "border-white/10 bg-white/5 text-[#929894] hover:bg-white/10",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={logs.length === 0 ? "Aún no hay mantenimientos registrados" : "No hay registros para este filtro"}
            description={logs.length === 0 ? "Registra el primero para empezar tu historial." : "Prueba con otro filtro para ver tus registros."}
            action={logs.length === 0 ? { label: "Registrar el primer mantenimiento", onClick: () => setModalOpen(true) } : undefined}
          />
        ) : (
          <div className="space-y-3 border-l border-white/10 pl-5">
            {filteredLogs.map((log) => {
              const { nombre, Icon } = getMaintenanceMeta(log.tipo);
              return (
                <div key={log.id} className="relative">
                  <span className="absolute -left-[26px] top-7 h-2 w-2 rounded-full bg-[#C1EB1D]" />
                  <GlassCard className="p-5">
                    <p className="text-xl font-bold text-[#F5F5F5]">{formatHistoryDate(log.fecha)}</p>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                          <Icon size={19} strokeWidth={1.8} className="text-[#C1EB1D]" aria-hidden="true" />
                        </span>
                        <p className="truncate font-bold">{nombre}</p>
                      </div>
                      <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-[#F5F5F5]">
                        {log.km} km
                      </span>
                    </div>
                    
                    {/* Miniatura de la foto */}
                    {log.foto_url && (
                      <div className="mt-3">
                        <img 
                          src={log.foto_url} 
                          alt={`Factura de ${nombre}`} 
                          className="h-20 w-20 rounded-xl object-cover border border-white/10" 
                        />
                      </div>
                    )}

                    {log.costo !== null && <p className="mt-3 text-sm text-[#929894]">Costo: {costFormatter.format(log.costo)}</p>}
                    {log.notas !== null && log.notas !== "" && <p className="mt-2 text-sm text-[#929894]">{log.notas}</p>}
                  </GlassCard>
                </div>
              );
            })}
          </div>
        )}
      </div>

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