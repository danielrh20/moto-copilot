import {
  OVERDUE_PENALTY,
  SCORE_BASE,
  SCORE_FLOOR,
  URGENT_PENALTY,
} from "./constants";
import { DomainValidationError } from "./errors";
import type { CalculateMotoScoreInput, MotoScore } from "./types";

export function calculateMotoScore(input: CalculateMotoScoreInput): MotoScore {
  let overdueCount = 0;
  let urgentCount = 0;

  for (const status of input.statuses) {
    if (status === "vencido") {
      overdueCount += 1;
    } else if (status === "urgente") {
      urgentCount += 1;
    } else if (status !== "proximo" && status !== "ok") {
      throw new DomainValidationError(
        "invalid_status",
        `Unknown urgency status: ${String(status)}`,
      );
    }
  }

  const rawDeductions =
    overdueCount * OVERDUE_PENALTY + urgentCount * URGENT_PENALTY;
  const score = Math.max(SCORE_FLOOR, SCORE_BASE - rawDeductions);

  return {
    score,
    deductedPoints: SCORE_BASE - score,
    overdueCount,
    urgentCount,
  };
}
