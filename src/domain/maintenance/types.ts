export type IsoDate = string;
export type IsoTimestamp = string;
export type Urgency = "vencido" | "urgente" | "proximo" | "ok";

export interface KmReading {
  readonly recordedAt: IsoTimestamp;
  readonly km: number;
}

export interface CalculateAvgKmPerDayInput {
  readonly readings: readonly KmReading[];
  readonly referenceDate: IsoDate;
}

export interface GetUrgencyInput {
  readonly referenceDate: IsoDate;
  readonly dueDate: IsoDate;
  readonly kmRemaining: number | null;
}

export interface CalculateNextDueInput {
  readonly referenceDate: IsoDate;
  readonly currentKm: number;
  readonly lastDoneAt: IsoDate;
  readonly lastDoneKm: number;
  readonly intervalKm: number | null;
  readonly intervalMonths: number | null;
  readonly averageKmPerDay: number | null;
  readonly tieneIntervaloKm: boolean;
  readonly tieneIntervaloTiempo: boolean;
}

export type UrgencyLevel = "ok" | "soon" | "urgent" | "overdue";

export interface NextDue {
  readonly dueDate: IsoDate;
  readonly dueByKmDate: IsoDate | null;
  readonly dueByTimeDate: IsoDate | null;
  readonly kmRemaining: number | null;
  readonly daysRemaining: number;
  readonly isOverdue: boolean;
  readonly urgencyLevel: UrgencyLevel;
  /** @deprecated Use urgencyLevel */
  readonly urgency: Urgency;
}

export interface CalculateMotoScoreInput {
  readonly statuses: readonly Urgency[];
}

export interface MotoScore {
  readonly score: number;
  readonly deductedPoints: number;
  readonly overdueCount: number;
  readonly urgentCount: number;
}
