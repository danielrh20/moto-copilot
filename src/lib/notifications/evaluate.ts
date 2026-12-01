import { diffDays } from "@/domain/maintenance/date";
import { getAlertDays } from "@/domain/maintenance/get-alert-days";
import { getMaintenanceMeta } from "@/features/dashboard/maintenanceMeta";
import { buildDashboard } from "@/features/dashboard/buildDashboard";
import type { Database } from "@/types/database.types";
import type { EmailItem } from "./email";

type MotoRow = Database["public"]["Tables"]["motos"]["Row"];
type MaintenanceRow = Database["public"]["Tables"]["maintenances"]["Row"];
type KmRecordRow = Database["public"]["Tables"]["km_records"]["Row"];

export interface MaintenanceAlert {
  readonly tipo: string;
  readonly nombre: string;
  readonly daysRemaining: number;
  readonly kmRemaining: number | null;
  readonly isOverdue: boolean;
  readonly urgencyLevel: "urgent" | "overdue";
}

export interface DocumentAlert {
  readonly tipo: "soat" | "tecnomecanica";
  readonly label: string;
  readonly daysRemaining: number;
}

export interface AlertEvaluation {
  readonly items: readonly EmailItem[];
  readonly maintenanceAlerts: readonly MaintenanceAlert[];
  readonly documentAlerts: readonly DocumentAlert[];
}

export function evaluateAlerts(input: {
  readonly referenceDate: string;
  readonly moto: MotoRow;
  readonly maintenances: readonly MaintenanceRow[];
  readonly kmRecords: readonly KmRecordRow[];
}): AlertEvaluation {
  const items: EmailItem[] = [];
  const maintenanceAlerts: MaintenanceAlert[] = [];
  const documentAlerts: DocumentAlert[] = [];
  const dashboard = buildDashboard(input);
  const maintenanceAlertDays = new Set(getAlertDays("maintenance"));

  for (const view of dashboard.views) {
    if (view.estado === "sin-datos" || view.daysRemaining === null) continue;
    if (view.estado !== "vencido" && view.estado !== "urgente") continue;
    if (view.daysRemaining >= 0 && !maintenanceAlertDays.has(view.daysRemaining)) continue;

    const { nombre } = getMaintenanceMeta(view.tipo);
    const isOverdue = view.daysRemaining < 0;
    const urgencyLevel = isOverdue ? "overdue" : "urgent";
    maintenanceAlerts.push({
      tipo: view.tipo,
      nombre,
      daysRemaining: view.daysRemaining,
      kmRemaining: view.kmRemaining,
      isOverdue,
      urgencyLevel,
    });

    if (isOverdue) {
      const overdue = Math.abs(view.daysRemaining);
      items.push({
        label: nombre,
        detail: `Vencido hace ${overdue} ${overdue === 1 ? "día" : "días"}${view.kmRemaining !== null ? ` · ${view.kmRemaining} km pendientes` : ""}`,
        tone: "danger",
      });
    } else {
      items.push({
        label: nombre,
        detail:
          view.daysRemaining === 0
            ? "Vence hoy, parcero"
            : `Le quedan ${view.daysRemaining} ${view.daysRemaining === 1 ? "día" : "días"}`,
        tone: view.daysRemaining <= 3 ? "danger" : "warn",
      });
    }
  }

  for (const [tipo, label, expiration] of [
    ["soat", "SOAT", input.moto.soat_expira],
    ["tecnomecanica", "Tecnomecánica", input.moto.tecno_expira],
  ] as const) {
    if (!expiration) continue;
    const days = diffDays(input.referenceDate, expiration);
    const alertDays = new Set(getAlertDays(tipo));

    if (days < 0) {
      const overdue = Math.abs(days);
      documentAlerts.push({ tipo, label, daysRemaining: days });
      items.push({ label, detail: `Vencido hace ${overdue} ${overdue === 1 ? "día" : "días"}`, tone: "danger" });
      continue;
    }

    if (alertDays.has(days)) {
      documentAlerts.push({ tipo, label, daysRemaining: days });
      items.push({
        label,
        detail: days === 0 ? "Vence hoy" : `Vence en ${days} ${days === 1 ? "día" : "días"}`,
        tone: days <= 7 ? "danger" : "warn",
      });
    }
  }

  return { items, maintenanceAlerts, documentAlerts };
}
