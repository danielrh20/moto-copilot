import {
  calculateAvgKmPerDay,
  calculateMotoScore,
  calculateNextDue,
  DomainValidationError,
  getUrgency,
  sortByUrgency,
  type MotoScore,
} from "@/domain/maintenance";
import { addMonths, diffDays } from "@/domain/maintenance/date";
import type { Database } from "@/types/database.types";
import { isValidIsoDate } from "@/lib/validation/input";

type MotoRow = Database["public"]["Tables"]["motos"]["Row"];
type MaintenanceRow = Database["public"]["Tables"]["maintenances"]["Row"];
type KmRecordRow = Database["public"]["Tables"]["km_records"]["Row"];
type MaintenanceLogRow = Database["public"]["Tables"]["maintenance_logs"]["Row"];

export type MaintenanceEstado = "vencido" | "urgente" | "proximo" | "ok" | "sin-datos";

export interface MaintenanceView {
  readonly id: string;
  readonly tipo: string;
  readonly estado: MaintenanceEstado;
  readonly urgency: "vencido" | "urgente" | "proximo" | "ok" | null;
  readonly daysRemaining: number | null;
  readonly kmRemaining: number | null;
  readonly dueDate: string | null;
}

type ComputedView = MaintenanceView & { readonly urgency: "vencido" | "urgente" | "proximo" | "ok" };

export interface BuildDashboardInput {
  readonly referenceDate: string;
  readonly moto: MotoRow;
  readonly maintenances: readonly MaintenanceRow[];
  readonly kmRecords: readonly KmRecordRow[];
  readonly logs?: readonly MaintenanceLogRow[];
}

export interface DashboardStats {
  readonly kmPerMonth: number | null;
  readonly totalSpent: number;
  readonly tasksPerDay: number;
  readonly daysToSoat: number | null;
}

export interface DashboardData {
  readonly score: MotoScore | null;
  readonly views: readonly MaintenanceView[];
  readonly hero: MaintenanceView | null;
  readonly averageKmPerDay: number | null;
  readonly stats: DashboardStats;
}

function resolveAverageKmPerDay(input: BuildDashboardInput): number | null {
  try {
    return calculateAvgKmPerDay({
      readings: input.kmRecords.map((record) => ({ recordedAt: record.created_at, km: record.km })),
      referenceDate: input.referenceDate,
    });
  } catch (cause: unknown) {
    if (cause instanceof DomainValidationError) return null;
    throw cause;
  }
}

function unknownView(row: MaintenanceRow): MaintenanceView {
  return { id: row.id, tipo: row.tipo, estado: "sin-datos", urgency: null, daysRemaining: null, kmRemaining: null, dueDate: null };
}

function computeStats(input: BuildDashboardInput, averageKmPerDay: number | null, views: readonly MaintenanceView[]): DashboardStats {
  const logs = input.logs ?? [];
  const totalSpent = logs.reduce((sum, log) => sum + (log.costo ?? 0), 0);
  const pending = views.filter((v) => v.urgency === "vencido" || v.urgency === "urgente").length;
  const soon = views.filter((v) => v.urgency === "proximo").length;
  const daysToSoat = input.moto.soat_expira && isValidIsoDate(input.moto.soat_expira)
    ? diffDays(input.referenceDate, input.moto.soat_expira)
    : null;
  return {
    kmPerMonth: averageKmPerDay === null ? null : Math.round(averageKmPerDay * 30),
    totalSpent,
    tasksPerDay: Math.round(((pending + soon * 0.5) / 30) * 10) / 10,
    daysToSoat,
  };
}

export function buildDashboard(input: BuildDashboardInput): DashboardData {
  const averageKmPerDay = resolveAverageKmPerDay(input);
  const computed: ComputedView[] = [];
  const unknown: MaintenanceView[] = [];

  for (const row of input.maintenances) {
    if (!row.activo) continue;
    const intervalKm = row.intervalo_km ?? 0;
    const intervalMonths = row.intervalo_meses ?? 0;
    const lastDoneAt = row.ultima_fecha;
    const lastDoneKm = row.ultimo_km;
    const kmAvailable = intervalKm > 0 && averageKmPerDay !== null && lastDoneKm !== null;
    const timeAvailable = intervalMonths > 0 && lastDoneAt !== null;

    if (!kmAvailable && !timeAvailable) { unknown.push(unknownView(row)); continue; }

    if (!kmAvailable && timeAvailable && lastDoneAt !== null) {
      const dueDate = addMonths(lastDoneAt, intervalMonths);
      const urgency = getUrgency({ referenceDate: input.referenceDate, dueDate, kmRemaining: null });
      computed.push({ id: row.id, tipo: row.tipo, estado: urgency, urgency, daysRemaining: diffDays(input.referenceDate, dueDate), kmRemaining: null, dueDate });
      continue;
    }

    try {
      const next = calculateNextDue({
        referenceDate: input.referenceDate,
        currentKm: input.moto.km_actual,
        lastDoneAt: timeAvailable && lastDoneAt !== null ? lastDoneAt : input.referenceDate,
        lastDoneKm: kmAvailable && lastDoneKm !== null ? lastDoneKm : input.moto.km_actual,
        intervalKm: kmAvailable ? intervalKm : null,
        intervalMonths: timeAvailable ? intervalMonths : null,
        averageKmPerDay: kmAvailable && averageKmPerDay !== null ? averageKmPerDay : null,
        tieneIntervaloKm: kmAvailable,
        tieneIntervaloTiempo: timeAvailable,
      });
      computed.push({ id: row.id, tipo: row.tipo, estado: next.urgency, urgency: next.urgency, daysRemaining: next.daysRemaining, kmRemaining: next.kmRemaining, dueDate: next.dueDate });
    } catch (cause: unknown) {
      if (cause instanceof DomainValidationError) { unknown.push(unknownView(row)); continue; }
      throw cause;
    }
  }

  const sorted = sortByUrgency(computed);
  const views: readonly MaintenanceView[] = [...sorted, ...unknown];
  const score = views.length > 0 && sorted.length === views.length
    ? calculateMotoScore({ statuses: sorted.map((v) => v.urgency) })
    : null;

  return { score, views, hero: sorted[0] ?? null, averageKmPerDay, stats: computeStats(input, averageKmPerDay, views) };
}
