"use client";

import { ClipboardList } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { GlassCard } from "@/components/ui/GlassCard";
import type { MaintenanceView } from "./buildDashboard";
import { getMaintenanceMeta } from "./maintenanceMeta";
import {
  formatMetric,
  URGENCY_BADGE,
  URGENCY_COLOR,
  urgencyProgress,
} from "./urgency";

const MUTED_COLOR = "#A3A3A3";

export interface UpcomingListProps {
  readonly views: readonly MaintenanceView[];
  readonly title?: string;
  readonly onRegister?: (tipo?: string) => void;
  readonly registerLabel?: string;
  readonly limit?: number;
}

function UrgentCard({
  view,
  onRegister,
}: {
  readonly view: MaintenanceView;
  readonly onRegister?: (tipo?: string) => void;
}) {
  const { nombre, Icon } = getMaintenanceMeta(view.tipo);
  const metric = formatMetric(view);
  const color = URGENCY_COLOR[view.estado === "sin-datos" ? "ok" : view.estado];

  return (
    <GlassCard className="relative overflow-hidden p-5" style={{ borderColor: `${color}44`, background: `linear-gradient(135deg, ${color}14, rgba(26,26,26,0.7))` }}>
      <div className="flex items-start gap-4">
        <span
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
          style={{ backgroundColor: `${color}22`, color }}
        >
          <Icon size={28} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.14em]" style={{ color }}>
                Urgente ahora
              </p>
              <p className="mt-1 text-[20px] font-bold leading-tight text-[#F5F5F5]">{nombre}</p>
            </div>
            {view.estado !== "sin-datos" && <Badge status={URGENCY_BADGE[view.estado]} className="shrink-0" />}
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-[36px] font-bold leading-none tracking-tight tabular-nums" style={{ color }}>
              {metric.value}
            </span>
            {metric.unit !== "" && <span className="text-[13px] font-semibold text-[#A3A3A3]">{metric.unit}</span>}
          </div>
          {metric.detail !== null && <p className="mt-1 text-[13px] text-[#A3A3A3]">{metric.detail}</p>}
        </div>
      </div>
      {onRegister !== undefined && (
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={() => onRegister(view.tipo)}
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#C1EB1D] px-6 text-[14px] font-bold text-[#101300] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]"
        >
          Ya lo hice
        </motion.button>
      )}
    </GlassCard>
  );
}

export function UpcomingList({
  views,
  title = "Próximos Vencimientos",
  onRegister,
  registerLabel = "Ya lo hice",
  limit,
}: UpcomingListProps) {
  const reduced = useReducedMotion() === true;
  const visibleViews = limit === undefined ? views : views.slice(0, limit);
  const urgent = visibleViews.find((v) => v.estado === "vencido" || v.estado === "urgente") ?? null;
  const rest = urgent ? visibleViews.filter((v) => v.id !== urgent.id) : visibleViews;
  const next = rest[0] ?? null;
  const others = next ? rest.slice(1) : rest;

  return (
    <section aria-labelledby="upcoming-title">
      <h2 id="upcoming-title" className="mb-3 text-[20px] font-bold">
        {title}
      </h2>
      {visibleViews.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Sin mantenimientos todavía"
          description="Registra tu moto y sus mantenimientos para ver los próximos vencimientos."
          action={onRegister === undefined ? undefined : { label: registerLabel, onClick: () => onRegister() }}
        />
      ) : (
        <div className="space-y-3">
          {urgent !== null && <UrgentCard view={urgent} onRegister={onRegister} />}

          {next !== null && (
            <GlassCard className="p-4">
              <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#A3A3A3]">Lo siguiente</p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="text-[16px] font-semibold text-[#F5F5F5]">
                  {getMaintenanceMeta(next.tipo).nombre}
                </p>
                <p className="shrink-0 text-[13px] font-medium text-[#A3A3A3]">
                  {next.daysRemaining !== null ? `en ${next.daysRemaining} días` : next.kmRemaining !== null ? `en ${next.kmRemaining} km` : "sin datos"}
                  {next.daysRemaining !== null && next.kmRemaining !== null ? ` o ${next.kmRemaining} km` : ""}
                </p>
              </div>
            </GlassCard>
          )}

          {others.map((view, index) => {
            const { nombre, Icon } = getMaintenanceMeta(view.tipo);
            const metric = formatMetric(view);
            const color = view.estado === "sin-datos" ? MUTED_COLOR : URGENCY_COLOR[view.estado];
            const progress = urgencyProgress(view.estado);
            const content = (
              <GlassCard className="p-5" style={{ borderColor: `${color}33` }}>
                <Link
                  href={`/mantenimiento/${encodeURIComponent(view.tipo)}`}
                  aria-label={`Ver detalle de ${nombre}`}
                  className="block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5" style={{ color }}>
                      <Icon size={26} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-[16px] font-semibold text-[#A3A3A3]">{nombre}</p>
                        {view.estado === "sin-datos" ? (
                          <span className="shrink-0 text-[13px] text-[#A3A3A3]">Sin datos</span>
                        ) : (
                          <Badge status={URGENCY_BADGE[view.estado]} className="shrink-0" />
                        )}
                      </div>
                      <div className="mt-1.5 flex items-baseline gap-1.5">
                        <span className="text-[28px] font-bold leading-none tracking-tight tabular-nums" style={{ color }}>
                          {metric.value}
                        </span>
                        {metric.unit !== "" && <span className="text-[13px] font-semibold text-[#A3A3A3]">{metric.unit}</span>}
                      </div>
                      {metric.detail !== null && <p className="mt-1.5 text-[13px] text-[#A3A3A3]">{metric.detail}</p>}
                    </div>
                  </div>
                </Link>
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
                    style={{ width: `${progress}%`, backgroundColor: color, boxShadow: `0 0 12px ${color}66` }}
                  />
                </div>
                {onRegister !== undefined && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onRegister(view.tipo)}
                    className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 text-[13px] font-bold text-[#F5F5F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]"
                  >
                    {registerLabel}
                  </motion.button>
                )}
              </GlassCard>
            );

            if (reduced) return <div key={view.id}>{content}</div>;

            return (
              <motion.div
                key={view.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.4, ease: "easeOut", delay: index * 0.1 }}
              >
                {content}
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
