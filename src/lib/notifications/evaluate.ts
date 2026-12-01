import { diffDays } from "@/domain/maintenance/date";
import { getMaintenanceMeta } from "@/features/dashboard/maintenanceMeta";
import { buildDashboard } from "@/features/dashboard/buildDashboard";
import type { Database } from "@/types/database.types";
import type { EmailItem } from "./email";

type MotoRow = Database["public"]["Tables"]["motos"]["Row"];
type MaintenanceRow = Database["public"]["Tables"]["maintenances"]["Row"];
type KmRecordRow = Database["public"]["Tables"]["km_records"]["Row"];

const DOC_ALERT_DAYS = new Set([30, 15, 7, 1, 0]);

export interface AlertEvaluation {
  readonly items: readonly EmailItem[];
  readonly hasDueSoon: boolean;
}

export function evaluateAlerts(input: {
  readonly referenceDate: string;
  readonly moto: MotoRow;
  readonly maintenances: readonly MaintenanceRow[];
  readonly kmRecords: readonly KmRecordRow[];
}): AlertEvaluation {
  const items: EmailItem[] = [];
  const dashboard = buildDashboard(input);

  for (const view of dashboard.views) {
    if (view.estado === "sin-datos" || view.daysRemaining === null) continue;
    if (view.daysRemaining > 7) continue;

    const { nombre } = getMaintenanceMeta(view.tipo);
    if (view.daysRemaining < 0) {
      const overdue = Math.abs(view.daysRemaining);
      items.push({
        label: nombre,
        detail: `Vencido hace ${overdue} ${overdue === 1 ? "día" : "días"}`,
        tone: "danger",
      });
    } else {
      items.push({
        label: nombre,
        detail: view.daysRemaining === 0 ? "Vence hoy" : `Vence en ${view.daysRemaining} ${view.daysRemaining === 1 ? "día" : "días"}`,
        tone: view.daysRemaining <= 3 ? "danger" : "warn",
      });
    }
  }

  for (const [label, expiration] of [["SOAT", input.moto.soat_expira], ["Tecnomecánica", input.moto.tecno_expira]] as const) {
    if (!expiration) continue;
    const days = diffDays(input.referenceDate, expiration);
    if (days < 0) {
      const overdue = Math.abs(days);
      items.push({ label, detail: `Vencido hace ${overdue} ${overdue === 1 ? "día" : "días"}`, tone: "danger" });
      continue;
    }
    if (DOC_ALERT_DAYS.has(days)) {
      items.push({
        label,
        detail: days === 0 ? "Vence hoy" : `Vence en ${days} ${days === 1 ? "día" : "días"}`,
        tone: days <= 7 ? "danger" : "warn",
      });
    }
  }

  return { items, hasDueSoon: items.length > 0 };
}
