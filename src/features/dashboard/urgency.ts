import type { UrgencyBadgeStatus } from "@/components/ui/Badge";
import type { Urgency } from "@/domain/maintenance";
import type { MaintenanceEstado, MaintenanceView } from "./buildDashboard";

export const URGENCY_COLOR: Readonly<Record<Urgency, string>> = {
  vencido: "#EF4444",
  urgente: "#F59E0B",
  proximo: "#F59E0B",
  ok: "#C1EB1D",
};

const URGENCY_PROGRESS: Readonly<Record<MaintenanceEstado, number>> = {
  vencido: 100,
  urgente: 82,
  proximo: 58,
  ok: 32,
  "sin-datos": 14,
};

export function urgencyProgress(estado: MaintenanceEstado): number {
  return URGENCY_PROGRESS[estado];
}

export const URGENCY_BADGE: Readonly<Record<Urgency, UrgencyBadgeStatus>> = {
  vencido: "overdue",
  urgente: "urgent",
  proximo: "soon",
  ok: "ok",
};

export interface MetricLabel {
  readonly value: string;
  readonly unit: string;
  readonly detail: string | null;
}

export function formatMetric(view: MaintenanceView): MetricLabel {
  if (view.estado === "sin-datos") {
    return { value: "—", unit: "", detail: "Sin datos suficientes" };
  }

  const kmDetail =
    view.kmRemaining === null ? null : `${view.kmRemaining} km restantes`;

  if (view.daysRemaining !== null && view.daysRemaining < 0) {
    const days = Math.abs(view.daysRemaining);

    return {
      value: String(days),
      unit: days === 1 ? "día vencido" : "días vencidos",
      detail: kmDetail,
    };
  }

  if (view.daysRemaining !== null) {
    return {
      value: String(view.daysRemaining),
      unit: view.daysRemaining === 1 ? "día" : "días",
      detail: kmDetail,
    };
  }

  if (view.kmRemaining !== null) {
    return { value: String(view.kmRemaining), unit: "km", detail: null };
  }

  return { value: "—", unit: "", detail: null };
}
