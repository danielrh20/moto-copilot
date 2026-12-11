"use client";

import { ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { EmptyExpensesIllustration } from "@/components/ui/illustrations/EmptyExpensesIllustration";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { GlassCard } from "@/components/ui/GlassCard";
import { Reveal } from "@/components/ui/Reveal";
import { Skeleton } from "@/components/ui/Skeleton";
import { getMaintenanceMeta } from "@/features/dashboard/maintenanceMeta";
import { useReferenceDate } from "@/features/dashboard/useReferenceDate";
import { useMaintenanceLogs } from "@/hooks/useMaintenanceLogs";

const COP = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

function monthLabel(key: string): string {
  const [y, m] = key.split("-");
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, 1));
  return new Intl.DateTimeFormat("es-CO", { month: "short", timeZone: "UTC" }).format(date).replace(".", "");
}

function monthsOfYear(year: string): string[] {
  return Array.from({ length: 12 }, (_, index) => `${year}-${String(index + 1).padStart(2, "0")}`);
}

function compactCOP(value: number): string {
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1).replace(".", ",")}M`;
  }
  if (value >= 1_000) {
    return `$${Math.round(value / 1_000)}k`;
  }
  return `$${value}`;
}

export function ExpensesView() {
  const logsState = useMaintenanceLogs();
  const referenceDate = useReferenceDate();
  const [selectedYear, setSelectedYear] = useState("");

  const loading = logsState.loading || referenceDate === null;
  const error = logsState.error;
  const logs = useMemo(() => logsState.data ?? [], [logsState.data]);

  const years = useMemo(() => {
    const set = new Set<string>();
    for (const log of logs) {
      if ((log.costo ?? 0) > 0) set.add(log.fecha.slice(0, 4));
    }
    if (referenceDate !== null) set.add(referenceDate.slice(0, 4));
    return [...set].sort((a, b) => b.localeCompare(a));
  }, [logs, referenceDate]);

  const currentYear = referenceDate?.slice(0, 4) ?? "";
  const activeYear =
    selectedYear !== "" && years.includes(selectedYear) ? selectedYear : currentYear;

  const summary = useMemo(() => {
    if (referenceDate === null || activeYear === "") return null;

    const months = monthsOfYear(activeYear);
    const byMonth = new Map<string, number>(months.map((key) => [key, 0]));
    const byCategory = new Map<string, number>();
    let totalYear = 0;

    for (const log of logs) {
      const cost = log.costo ?? 0;
      if (cost <= 0) continue;
      const key = monthKey(log.fecha);
      if (byMonth.has(key)) byMonth.set(key, (byMonth.get(key) ?? 0) + cost);
      if (key.slice(0, 4) === activeYear) {
        totalYear += cost;
        byCategory.set(log.tipo, (byCategory.get(log.tipo) ?? 0) + cost);
      }
    }

    const monthBars = months.map((key) => ({ key, label: monthLabel(key), value: byMonth.get(key) ?? 0 }));
    const max = Math.max(1, ...monthBars.map((bar) => bar.value));
    const monthsWithData = monthBars.filter((bar) => bar.value > 0);
    const averageMonth = monthsWithData.length > 0 ? Math.round(totalYear / monthsWithData.length) : 0;
    const categories = [...byCategory.entries()]
      .map(([tipo, value]) => ({ tipo, value }))
      .sort((a, b) => b.value - a.value);

    const currentMonth = referenceDate.slice(0, 7);

    return { totalYear, averageMonth, monthBars, max, categories, currentMonth };
  }, [logs, referenceDate, activeYear]);

  if (loading) {
    return (
      <>
        <Header title="Gastos" />
        <div className="space-y-4" role="status" aria-label="Cargando gastos">
          <Skeleton className="h-56 rounded-3xl" />
          <Skeleton className="h-28 rounded-3xl" />
          <Skeleton className="h-40 rounded-3xl" />
        </div>
      </>
    );
  }

  if (error !== null) {
    return (
      <>
        <Header title="Gastos" />
        <ErrorState title="No se pudieron cargar los gastos" description={error.message} onRetry={logsState.refresh} />
      </>
    );
  }

  if (summary === null) return null;

  return (
    <>
      <Header title="Gastos" />
      <div className="space-y-5 pb-4">
        <Reveal>
          <section aria-labelledby="progress-title" className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 id="progress-title" className="text-[22px] font-bold tracking-tight">
                Tu progreso
              </h2>
              <label className="relative inline-flex items-center">
                <span className="sr-only">Año</span>
                <select
                  value={activeYear}
                  onChange={(event) => setSelectedYear(event.target.value)}
                  className="appearance-none rounded-full border border-white/10 bg-[#1C1C1F] py-2 pl-4 pr-9 text-sm font-semibold text-[#F9F9F9] transition-[transform,background-color,border-color] duration-150 ease-out hover:border-white/20 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  {years.map((year) => (
                    <option key={year} value={year} className="bg-[#1C1C1F] text-[#F9F9F9]">
                      {year}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 text-[#A3A3A3]"
                />
              </label>
            </div>

            <GlassCard className="p-5">
              <div
                role="img"
                aria-label={`Gastos de ${activeYear} por mes`}
                className="mt-8 flex h-40 items-end gap-1.5"
              >
                {summary.monthBars.map((bar) => {
                  const height = bar.value <= 0 ? 4 : Math.max(10, (bar.value / summary.max) * 100);
                  const isCurrent = bar.key === summary.currentMonth;

                  return (
                    <div key={bar.key} className="relative flex h-full flex-1 items-end">
                      {isCurrent && bar.value > 0 ? (
                        <span
                          className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#F9F9F9] px-2 py-0.5 text-[10px] font-bold leading-none text-[#131313]"
                          style={{ bottom: `calc(${height}% + 0.4rem)` }}
                        >
                          {compactCOP(bar.value)}
                        </span>
                      ) : null}
                      <div
                        className="w-full rounded-t-md transition-[height] duration-300 ease-out motion-reduce:transition-none"
                        style={{
                          height: `${height}%`,
                          background: isCurrent ? "#C1EB1D" : "rgba(255,255,255,0.04)",
                          backgroundImage: isCurrent
                            ? undefined
                            : "repeating-linear-gradient(135deg, rgba(182, 182, 182, 0.35) 0 2px, transparent 2px 6px)",
                          boxShadow: isCurrent ? "0 0 12px rgba(193,235,29,0.35)" : undefined,
                        }}
                        title={COP.format(bar.value)}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex gap-1.5" aria-hidden="true">
                {summary.monthBars.map((bar) => (
                  <span
                    key={bar.key}
                    className={`flex-1 text-center text-[10px] font-semibold uppercase ${
                      bar.key === summary.currentMonth ? "text-[#C1EB1D]" : "text-[#A3A3A3]"
                    }`}
                  >
                    {bar.label}
                  </span>
                ))}
              </div>
            </GlassCard>
          </section>
        </Reveal>

        <Reveal delay={0.1}>
          <section aria-label="Resumen del año" className="grid grid-cols-2 gap-3">
            <div className="rounded-3xl border border-white/5 bg-[#1C1C1F] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A3A3A3]">
                Promedio mes
              </p>
              <p className="mt-3 text-[22px] font-bold leading-none tracking-tight tabular-nums text-[#F9F9F9]">
                {COP.format(summary.averageMonth)}
              </p>
            </div>
            <div className="rounded-3xl bg-[#C1EB1D] p-4 text-[#131313]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#131313]/70">
                Total año
              </p>
              <p className="mt-3 text-[22px] font-bold leading-none tracking-tight tabular-nums">
                {COP.format(summary.totalYear)}
              </p>
            </div>
          </section>
        </Reveal>

        <Reveal delay={0.2}>
          <section aria-labelledby="breakdown-title" className="space-y-3">
            <h2 id="breakdown-title" className="text-[20px] font-bold">
              Desglose
            </h2>
            {summary.categories.length === 0 ? (
              <EmptyState
                illustration={<EmptyExpensesIllustration className="h-28 w-auto" />}
                title="Sin gastos este año"
                description="Cuando registres un mantenimiento con costo, verás aquí cómo se reparte."
              />
            ) : (
              <div className="space-y-3">
                {summary.categories.map((item) => {
                  const { nombre, Icon } = getMaintenanceMeta(item.tipo);
                  const share =
                    summary.totalYear > 0
                      ? Math.round((item.value / summary.totalYear) * 100)
                      : 0;

                  return (
                    <div
                      key={item.tipo}
                      className="rounded-3xl border border-white/5 bg-[#1C1C1F] p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/5 text-[#C1EB1D]">
                            <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-base font-semibold text-[#F9F9F9]">
                              {nombre}
                            </p>
                            <p className="text-[11px] text-[#A3A3A3]">{share}% del total</p>
                          </div>
                        </div>
                        <p className="shrink-0 text-base font-bold tabular-nums text-[#F9F9F9]">
                          {COP.format(item.value)}
                        </p>
                      </div>
                      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#C1EB1D] transition-[width] duration-300 ease-out motion-reduce:transition-none"
                          style={{ width: `${Math.max(4, share)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </Reveal>
      </div>
    </>
  );
}
