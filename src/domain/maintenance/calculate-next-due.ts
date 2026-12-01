import { addDays, addMonths, diffDays, parseIsoDate } from "./date";
import { DomainValidationError } from "./errors";
import { getUrgency } from "./get-urgency";
import type { CalculateNextDueInput, NextDue, Urgency, UrgencyLevel } from "./types";
import {
  assertNonNegativeInteger,
  assertPositiveInteger,
} from "./validation";

const EPOCH = "1970-01-01";

function earliest(left: string | null, right: string | null): string | null {
  if (left === null) {
    return right;
  }

  if (right === null) {
    return left;
  }

  return diffDays(EPOCH, left) <= diffDays(EPOCH, right) ? left : right;
}

export function calculateNextDue(input: CalculateNextDueInput): NextDue {
  parseIsoDate(input.referenceDate);
  parseIsoDate(input.lastDoneAt);
  assertNonNegativeInteger(
    input.currentKm,
    "invalid_km",
    `currentKm must be a non-negative integer: ${input.currentKm}`,
  );
  assertNonNegativeInteger(
    input.lastDoneKm,
    "invalid_km",
    `lastDoneKm must be a non-negative integer: ${input.lastDoneKm}`,
  );

  if (input.lastDoneKm > input.currentKm) {
    throw new DomainValidationError(
      "invalid_km",
      "lastDoneKm cannot be greater than currentKm",
    );
  }

  if (!input.tieneIntervaloKm && !input.tieneIntervaloTiempo) {
    throw new DomainValidationError(
      "insufficient_data",
      "At least one maintenance interval must be active",
    );
  }

  const intervalKm = input.intervalKm;
  const intervalMonths = input.intervalMonths;
  const averageKmPerDay = input.averageKmPerDay;

  if (input.tieneIntervaloKm) {
    if (intervalKm === null) {
      throw new DomainValidationError(
        "invalid_interval",
        "intervalKm is required when the km interval is active",
      );
    }

    assertPositiveInteger(
      intervalKm,
      "invalid_interval",
      `intervalKm must be a positive integer: ${intervalKm}`,
    );

    if (
      averageKmPerDay === null ||
      !Number.isFinite(averageKmPerDay) ||
      averageKmPerDay <= 0
    ) {
      throw new DomainValidationError(
        "insufficient_data",
        "averageKmPerDay is required when the km interval is active",
      );
    }
  } else if (intervalKm !== null && intervalKm !== 0) {
    throw new DomainValidationError(
      "invalid_interval",
      "intervalKm must be null or 0 when the km interval is inactive",
    );
  }

  if (input.tieneIntervaloTiempo) {
    if (intervalMonths === null) {
      throw new DomainValidationError(
        "invalid_interval",
        "intervalMonths is required when the time interval is active",
      );
    }

    assertPositiveInteger(
      intervalMonths,
      "invalid_interval",
      `intervalMonths must be a positive integer: ${intervalMonths}`,
    );
  } else if (intervalMonths !== null && intervalMonths !== 0) {
    throw new DomainValidationError(
      "invalid_interval",
      "intervalMonths must be null or 0 when the time interval is inactive",
    );
  }

  let dueByKmDate: string | null = null;
  let kmRemaining: number | null = null;

  if (
    input.tieneIntervaloKm &&
    intervalKm !== null &&
    averageKmPerDay !== null
  ) {
    const targetKm = input.lastDoneKm + intervalKm;
    kmRemaining = Math.max(0, targetKm - input.currentKm);

    if (kmRemaining === 0) {
      dueByKmDate = input.referenceDate;
    } else {
      const daysNeeded = Math.ceil(kmRemaining / averageKmPerDay);
      dueByKmDate = addDays(input.referenceDate, daysNeeded);
    }
  }

  const dueByTimeDate = input.tieneIntervaloTiempo && intervalMonths !== null
    ? addMonths(input.lastDoneAt, intervalMonths)
    : null;
  const dueDate = earliest(dueByKmDate, dueByTimeDate);

  if (dueDate === null) {
    throw new DomainValidationError(
      "insufficient_data",
      "No active interval produced a due date",
    );
  }

  const daysRemaining = diffDays(input.referenceDate, dueDate);
  const urgency: Urgency = getUrgency({
    referenceDate: input.referenceDate,
    dueDate,
    kmRemaining,
  });
  const urgencyLevel: UrgencyLevel =
    urgency === "vencido"
      ? "overdue"
      : urgency === "urgente"
        ? "urgent"
        : urgency === "proximo"
          ? "soon"
          : "ok";

  return {
    dueDate,
    dueByKmDate,
    dueByTimeDate,
    kmRemaining,
    daysRemaining,
    isOverdue: daysRemaining < 0,
    urgencyLevel,
    urgency,
  };
}
