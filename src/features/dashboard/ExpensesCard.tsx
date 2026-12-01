import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import type { Database } from "@/types/database.types";

type MaintenanceLogRow = Database["public"]["Tables"]["maintenance_logs"]["Row"];

const COP = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

export interface ExpensesCardProps {
  readonly logs: readonly MaintenanceLogRow[];
  readonly referenceDate: string;
}

export function ExpensesCard({ logs, referenceDate }: ExpensesCardProps) {
  const currentMonth = monthKey(referenceDate);
  const total = logs.reduce((sum, log) => (monthKey(log.fecha) === currentMonth ? sum + (log.costo ?? 0) : sum), 0);
  const recent = logs.filter((log) => monthKey(log.fecha) === currentMonth && (log.costo ?? 0) > 0).slice(0, 7);
  const max = Math.max(1, ...recent.map((log) => log.costo ?? 0));

  return (
    <section aria-labelledby="expenses-title">
      <Link href="/gastos" className="block rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]">
        <GlassCard className="p-5 transition-colors hover:bg-white/[0.06]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="expenses-title" className="text-lg font-bold">
                Este mes
              </h2>
              <p className="mt-2 text-3xl font-bold leading-none tracking-tight tabular-nums text-[#C1EB1D]">
                {COP.format(total)}
              </p>
            </div>
            <span className="text-xs font-bold text-[#929894]">Ver gastos</span>
          </div>

          <div
            role="img"
            aria-label="Gastos recientes del mes"
            className="mt-6 flex h-24 items-end justify-between gap-2"
          >
            {(recent.length > 0 ? recent : [{ id: "empty", costo: 0 }]).map((item, index) => {
              const value = "costo" in item ? (item.costo ?? 0) : 0;
              const height = recent.length === 0 ? 12 : Math.max(12, (value / max) * 100);
              return (
                <div
                  key={"id" in item ? item.id : `empty-${index}`}
                  aria-hidden="true"
                  className="flex-1 rounded-t-md bg-gradient-to-t from-[#C1EB1D]/25 to-[#C1EB1D]"
                  style={{ height: `${height}%`, opacity: recent.length === 0 ? 0.25 : 1 }}
                />
              );
            })}
          </div>
        </GlassCard>
      </Link>
    </section>
  );
}
