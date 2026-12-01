"use client";

import { Receipt } from "lucide-react";
import { useMemo } from "react";
import { Header } from "@/components/layout/Header";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { GlassCard } from "@/components/ui/GlassCard";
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

function lastNMonths(referenceDate: string, n: number): string[] {
  const [y, m] = referenceDate.slice(0, 7).split("-").map(Number);
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(y, m - 1 - i, 1));
    out.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}

export function ExpensesView() {
  const logsState = useMaintenanceLogs();
  const referenceDate = useReferenceDate();

  const loading = logsState.loading || referenceDate === null;
  const error = logsState.error;
  const logs = useMemo(() => logsState.data ?? [], [logsState.data]);

  const summary = useMemo(() => {
    if (referenceDate === null) return null;
    const currentMonth = monthKey(referenceDate);
    const months = lastNMonths(referenceDate, 6);
    const byMonth = new Map<string, number>(months.map((k) => [k, 0]));
    const byCategory = new Map<string, number>();
    let totalMonth = 0;

    for (const log of logs) {
      const cost = log.costo ?? 0;
      if (cost <= 0) continue;
      const mk = monthKey(log.fecha);
      if (byMonth.has(mk)) byMonth.set(mk, (byMonth.get(mk) ?? 0) + cost);
      if (mk === currentMonth) {
        totalMonth += cost;
        byCategory.set(log.tipo, (byCategory.get(log.tipo) ?? 0) + cost);
      }
    }

    const monthBars = months.map((k) => ({ key: k, label: monthLabel(k), value: byMonth.get(k) ?? 0 }));
    const max = Math.max(1, ...monthBars.map((b) => b.value));
    const categories = [...byCategory.entries()]
      .map(([tipo, value]) => ({ tipo, value }))
      .sort((a, b) => b.value - a.value);

    return { totalMonth, monthBars, max, categories, currentMonth };
  }, [logs, referenceDate]);

  if (loading) {
    return (
      <>
        <Header title="Gastos" />
        <div className="space-y-4" role="status" aria-label="Cargando gastos">
          <Skeleton className="h-36 rounded-3xl" />
          <Skeleton className="h-52 rounded-3xl" />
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
        <GlassCard className="p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#929894]">Total del mes</p>
          <p className="mt-3 text-4xl font-bold leading-none tracking-tight tabular-nums text-[#C1EB1D]">
            {COP.format(summary.totalMonth)}
          </p>
          <p className="mt-2 text-sm text-[#929894]">
            {summary.totalMonth > 0 ? "Suma de mantenimientos registrados este mes" : "Aún no hay gastos registrados este mes"}
          </p>
        </GlassCard>

        <section aria-labelledby="months-title" className="space-y-3">
          <h2 id="months-title" className="text-lg font-bold">Últimos 6 meses</h2>
          <GlassCard className="p-5">
            <div className="flex h-40 items-end justify-between gap-2" role="img" aria-label="Gastos de los últimos 6 meses">
              {summary.monthBars.map((bar) => {
                const height = bar.value <= 0 ? 6 : Math.max(10, (bar.value / summary.max) * 100);
                const isCurrent = bar.key === summary.currentMonth;
                return (
                  <div key={bar.key} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                    <div className="flex h-28 w-full items-end">
                      <div
                        className="w-full rounded-t-md transition-[height] duration-500 ease-out motion-reduce:transition-none"
                        style={{
                          height: `${height}%`,
                          background: isCurrent
                            ? "linear-gradient(to top, rgba(193,235,29,0.35), #C1EB1D)"
                            : "linear-gradient(to top, rgba(255,255,255,0.08), rgba(255,255,255,0.28))",
                          boxShadow: isCurrent ? "0 0 12px rgba(193,235,29,0.35)" : undefined,
                        }}
                        title={COP.format(bar.value)}
                      />
                    </div>
                    <span className={`text-[10px] font-semibold uppercase ${isCurrent ? "text-[#C1EB1D]" : "text-[#929894]"}`}>
                      {bar.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </section>

        <section aria-labelledby="category-title" className="space-y-3">
          <h2 id="category-title" className="text-lg font-bold">Desglose por categoría</h2>
          {summary.categories.length === 0 ? (
            <EmptyState icon={Receipt} title="Sin gastos este mes" description="Registra un mantenimiento con costo para ver el desglose." />
          ) : (
            <GlassCard className="divide-y divide-white/10 p-0">
              {summary.categories.map((item) => {
                const { nombre, Icon } = getMaintenanceMeta(item.tipo);
                return (
                  <div key={item.tipo} className="flex items-center justify-between gap-4 px-5 py-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#929894]">
                        <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <span className="truncate text-sm font-semibold text-[#F5F5F5]">{nombre}</span>
                    </div>
                    <span className="shrink-0 text-sm font-bold tabular-nums text-[#C1EB1D]">{COP.format(item.value)}</span>
                  </div>
                );
              })}
            </GlassCard>
          )}
        </section>
      </div>
    </>
  );
}
