"use client";

import Link from "next/link";
import { useMemo } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Reveal } from "@/components/ui/Reveal";
import { useCountUp } from "@/hooks/useCountUp";
import type { Database } from "@/types/database.types";

type MaintenanceLogRow = Database["public"]["Tables"]["maintenance_logs"]["Row"];
const COP = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

function monthKey(iso: string): string { return iso.slice(0, 7); }
function monthLabel(key: string): string {
  const [y, m] = key.split("-");
  return new Intl.DateTimeFormat("es-CO", { month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(Number(y), Number(m) - 1, 1))).replace(".", "");
}
function lastMonths(referenceDate: string, n: number): string[] {
  const [y, m] = referenceDate.slice(0, 7).split("-").map(Number);
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 - (n - 1 - i), 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

export interface ExpensesCardProps {
  readonly logs: readonly MaintenanceLogRow[];
  readonly referenceDate: string;
}

export function ExpensesCard({ logs, referenceDate }: ExpensesCardProps) {
  const currentMonth = monthKey(referenceDate);
  const months = useMemo(() => lastMonths(referenceDate, 6), [referenceDate]);
  const byMonth = useMemo(() => {
    const map = new Map<string, number>(months.map((k) => [k, 0]));
    for (const log of logs) {
      const cost = log.costo ?? 0;
      if (cost <= 0) continue;
      const k = monthKey(log.fecha);
      if (map.has(k)) map.set(k, (map.get(k) ?? 0) + cost);
    }
    return months.map((k) => ({ key: k, label: monthLabel(k), value: map.get(k) ?? 0 }));
  }, [logs, months]);

  const total = byMonth.find((b) => b.key === currentMonth)?.value ?? 0;
  const animatedTotal = useCountUp(total);
  const max = Math.max(1, ...byMonth.map((b) => b.value));

  return (
    <Reveal>
      <section aria-labelledby="expenses-title">
        <Link href="/gastos" className="block rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]">
          <GlassCard className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="expenses-title" className="text-[20px] font-bold">Gastos</h2>
                <p className="mt-1 text-[13px] text-[#A3A3A3]">Este mes</p>
              </div>
              <p className="text-[20px] font-bold tabular-nums text-[#C1EB1D]">{COP.format(animatedTotal)}</p>
            </div>
            <div className="mt-5 flex h-28 items-end justify-between gap-2" role="img" aria-label="Gastos últimos 6 meses">
              {byMonth.map((bar) => {
                const height = bar.value <= 0 ? 8 : Math.max(10, (bar.value / max) * 100);
                const isCurrent = bar.key === currentMonth;
                return (
                  <div key={bar.key} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                    <div className="flex h-20 w-full items-end">
                      <div
                        className="w-full rounded-t-md"
                        style={{
                          height: `${height}%`,
                          background: isCurrent ? "#C1EB1D" : "rgba(255,255,255,0.16)",
                          boxShadow: isCurrent ? "0 0 14px rgba(193,235,29,0.35)" : undefined,
                        }}
                      />
                    </div>
                    <span className={`text-[10px] font-semibold uppercase ${isCurrent ? "text-[#C1EB1D]" : "text-[#A3A3A3]"}`}>{bar.label}</span>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </Link>
      </section>
    </Reveal>
  );
}
