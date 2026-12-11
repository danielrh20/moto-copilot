"use client";

import { ClipboardList, Download, Search } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { MaintenanceLogModal } from "@/components/modals/MaintenanceLogModal";
import { EmptyHistoryIllustration } from "@/components/ui/illustrations/EmptyHistoryIllustration";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  getMaintenanceLogTitle,
  getMaintenanceMeta,
} from "@/features/dashboard/maintenanceMeta";
import { useReferenceDate } from "@/features/dashboard/useReferenceDate";
import { useMaintenanceLogs } from "@/hooks/useMaintenanceLogs";
import { useMoto } from "@/hooks/useMoto";
import { cn } from "@/lib/utils/cn";

const TYPE_FILTERS = [
  { id: "todo", label: "Todo" },
  { id: "aceite", label: "Aceite" },
  { id: "frenos", label: "Frenos" },
  { id: "docs", label: "Docs" },
] as const;

type TypeFilter = (typeof TYPE_FILTERS)[number]["id"];

const NUMBER_FORMAT = new Intl.NumberFormat("es-CO");
const COST_FORMAT = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});
const MONTH_LONG = new Intl.DateTimeFormat("es-CO", {
  month: "long",
  timeZone: "UTC",
});
const SHORT_DATE = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

function formatMonthLabel(key: string, referenceYear: string): string {
  const [year, month] = key.split("-");
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, 1));
  const raw = MONTH_LONG.format(date);
  const label = raw.charAt(0).toUpperCase() + raw.slice(1);

  return year === referenceYear ? label : `${label} ${year}`;
}

function formatLogDate(iso: string, referenceYear: string): string {
  const parts = SHORT_DATE.formatToParts(new Date(`${iso}T00:00:00Z`));
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  const month = (parts.find((part) => part.type === "month")?.value ?? "").replace(
    ".",
    "",
  );
  const year = iso.slice(0, 4);

  return year === referenceYear ? `${day} ${month}` : `${day} ${month} ${year}`;
}

export function HistoryView() {
  const reduced = useReducedMotion() === true;
  const logsState = useMaintenanceLogs();
  const motoState = useMoto();
  const referenceDate = useReferenceDate();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("todo");
  const [modalOpen, setModalOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const loading = logsState.loading || motoState.loading || referenceDate === null;
  const error = logsState.error ?? motoState.error;
  const logs = useMemo(() => logsState.data ?? [], [logsState.data]);
  const currentKm = motoState.data?.km_actual ?? 0;
  const normalizedQuery = query.trim().toLowerCase();

  const filteredLogs = useMemo(
    () =>
      logs
        .filter((log) => typeFilter === "todo" || log.tipo === typeFilter)
        .filter((log) => {
          if (normalizedQuery === "") {
            return true;
          }

          const title = getMaintenanceLogTitle(log.tipo).toLowerCase();
          return (
            title.includes(normalizedQuery) ||
            (log.notas ?? "").toLowerCase().includes(normalizedQuery)
          );
        })
        .sort((a, b) => b.fecha.localeCompare(a.fecha)),
    [logs, typeFilter, normalizedQuery],
  );

  const groups = useMemo(() => {
    const map = new Map<
      string,
      { logs: Array<(typeof filteredLogs)[number]>; total: number }
    >();

    for (const log of filteredLogs) {
      const key = log.fecha.slice(0, 7);
      const entry = map.get(key);

      if (entry === undefined) {
        map.set(key, { logs: [log], total: log.costo ?? 0 });
      } else {
        entry.logs.push(log);
        entry.total += log.costo ?? 0;
      }
    }

    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredLogs]);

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
            <Skeleton className="h-10 w-20 rounded-full" />
          </div>
          <Skeleton className="h-6 w-28 rounded-full" />
          <Skeleton className="h-20 rounded-3xl" />
          <Skeleton className="h-20 rounded-3xl" />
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

  const referenceYear = referenceDate.slice(0, 4);

  return (
    <>
      <Header
        title="Historial"
        action={
          <button
            type="button"
            aria-label={
              searchOpen ? "Cerrar búsqueda" : "Buscar en el historial"
            }
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((value) => !value)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/5 bg-[#1A1A1A] text-[#A3A3A3] transition-colors hover:bg-white/10 hover:text-[#F5F5F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none"
          >
            <Search size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        }
      />

      <div className="print-content space-y-5 pb-4">
        {searchOpen && (
          <label className="no-print relative flex items-center">
            <Search
              size={16}
              strokeWidth={1.8}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 text-[#A3A3A3]"
            />
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar en el historial"
              className="h-11 w-full rounded-full border border-white/10 bg-[#1C1C1F] pl-10 pr-4 text-sm text-[#F9F9F9] outline-none placeholder:text-[#A3A3A3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]"
            />
          </label>
        )}

        <div
          className="no-print flex gap-2 overflow-x-auto pb-1"
          role="group"
          aria-label="Filtrar por tipo"
        >
          {TYPE_FILTERS.map((option) => {
            const active = typeFilter === option.id;

            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTypeFilter(option.id)}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-[13px] font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none",
                  active
                    ? "border-[#C1EB1D] bg-[#C1EB1D]/10 text-[#C1EB1D]"
                    : "border-white/10 bg-[#1C1C1F] text-[#A3A3A3] hover:bg-[#232327]",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {filteredLogs.length === 0 ? (
          <EmptyState
            illustration={<EmptyHistoryIllustration className="h-28 w-auto" />}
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
          <div className="space-y-6">
            {groups.map(([key, group]) => {
              const label = formatMonthLabel(key, referenceYear);

              return (
                <section
                  key={key}
                  aria-label={`Registros de ${label}`}
                  className="space-y-2.5"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="text-[15px] font-bold text-[#F9F9F9]">
                      {label}
                    </h2>
                    <p className="text-[11px] font-medium text-[#A3A3A3]">
                      {group.logs.length}{" "}
                      {group.logs.length === 1 ? "registro" : "registros"} ·{" "}
                      {COST_FORMAT.format(group.total)}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {group.logs.map((log, index) => {
                      const { Icon } = getMaintenanceMeta(log.tipo);
                      const card = (
                        <div className="flex items-center gap-3 rounded-3xl border border-white/5 bg-[#1C1C1F] p-4">
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/5 text-[#C1EB1D]">
                            <Icon
                              size={19}
                              strokeWidth={1.8}
                              aria-hidden="true"
                            />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[15px] font-semibold text-[#F9F9F9]">
                              {getMaintenanceLogTitle(log.tipo)}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#A3A3A3]">
                              {formatLogDate(log.fecha, referenceYear)} ·{" "}
                              {NUMBER_FORMAT.format(log.km)} km
                            </p>
                          </div>
                          {log.costo !== null ? (
                            <p className="shrink-0 text-[15px] font-bold tabular-nums text-[#F9F9F9]">
                              {COST_FORMAT.format(log.costo)}
                            </p>
                          ) : (
                            <span className="shrink-0 text-[13px] text-[#A3A3A3]">
                              —
                            </span>
                          )}
                        </div>
                      );

                      if (reduced) {
                        return <div key={log.id}>{card}</div>;
                      }

                      return (
                        <motion.div
                          key={log.id}
                          initial={{ opacity: 0, y: 16 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: "-20px" }}
                          transition={{
                            duration: 0.35,
                            ease: "easeOut",
                            delay: Math.min(index, 6) * 0.05,
                          }}
                        >
                          {card}
                        </motion.div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print relative flex min-h-[60px] w-full items-center justify-center gap-2 rounded-3xl border border-white/5 bg-[#1C1C1F] px-4 text-sm font-semibold text-[#F9F9F9] transition-colors hover:bg-[#232327] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none"
        >
          <Download
            size={17}
            strokeWidth={1.9}
            aria-hidden="true"
            className="text-[#C1EB1D]"
          />
          Exportar historial a PDF
        </button>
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
