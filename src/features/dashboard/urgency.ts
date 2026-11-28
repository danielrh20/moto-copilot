import type { UrgencyBadgeStatus } from "@/components/ui/Badge";
import type { Urgency } from "@/domain/maintenance";
import type { MaintenanceView } from "./buildDashboard";

export const URGENCY_COLOR: Readonly<Record<Urgency, string>> = {
  vencido: "#EF4444",
  urgente: "#F5B942",
  proximo: "#C1EB1D",
  ok: "#C1EB1D",
};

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
