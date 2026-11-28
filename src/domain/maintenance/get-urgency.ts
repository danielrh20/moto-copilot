import {
  PROXIMO_DAYS,
  URGENT_DAYS,
  URGENT_KM,
} from "./constants";
import { diffDays } from "./date";
import type { GetUrgencyInput, Urgency } from "./types";
import { assertNonNegativeInteger } from "./validation";

export function getUrgency(input: GetUrgencyInput): Urgency {
  if (input.kmRemaining !== null) {
    assertNonNegativeInteger(
      input.kmRemaining,
      "invalid_km",
      `kmRemaining must be a non-negative integer: ${input.kmRemaining}`,
    );
  }

  const daysRemaining = diffDays(input.referenceDate, input.dueDate);

  if (daysRemaining < 0) {
    return "vencido";
  }

  if (
    daysRemaining <= URGENT_DAYS ||
    (input.kmRemaining !== null && input.kmRemaining <= URGENT_KM)
  ) {
    return "urgente";
  }

  if (daysRemaining <= PROXIMO_DAYS) {
    return "proximo";
  }

  return "ok";
}
