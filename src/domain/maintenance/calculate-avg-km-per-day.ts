import { AVG_KM_MIN_READINGS, AVG_KM_WINDOW_DAYS } from "./constants";
import { diffDays, parseIsoDate, parseIsoTimestamp } from "./date";
import { DomainValidationError } from "./errors";
import type { CalculateAvgKmPerDayInput } from "./types";
import { assertNonNegativeInteger } from "./validation";

interface NormalizedReading {
  readonly date: string;
  readonly timeMs: number;
  readonly km: number;
  readonly index: number;
}

export function calculateAvgKmPerDay(input: CalculateAvgKmPerDayInput): number {
  parseIsoDate(input.referenceDate);

  const readings = input.readings
    .map((reading, index): NormalizedReading => {
      const parsed = parseIsoTimestamp(reading.recordedAt);
      assertNonNegativeInteger(
        reading.km,
        "invalid_km",
        `km must be a non-negative integer: ${reading.km}`,
      );

      return {
        date: parsed.date,
        timeMs: parsed.timeMs,
        km: reading.km,
        index,
      };
    })
    .filter((reading) => {
      const ageInDays = diffDays(reading.date, input.referenceDate);

      if (ageInDays < 0) {
        throw new DomainValidationError(
          "invalid_date",
          `Reading is in the future: ${reading.date}`,
        );
      }

      return ageInDays <= AVG_KM_WINDOW_DAYS - 1;
    })
    .sort(
      (left, right) =>
        left.timeMs - right.timeMs || left.index - right.index,
    );

  if (readings.length < AVG_KM_MIN_READINGS) {
    throw new DomainValidationError(
      "insufficient_data",
      `At least ${AVG_KM_MIN_READINGS} readings are required`,
    );
  }

  for (let index = 1; index < readings.length; index += 1) {
    if (readings[index].km <= readings[index - 1].km) {
      throw new DomainValidationError(
        "invalid_km",
        "Odometer readings must strictly increase",
      );
    }
  }

  const first = readings[0];
  const last = readings[readings.length - 1];
  const days = diffDays(first.date, last.date);

  if (days <= 0) {
    throw new DomainValidationError(
      "insufficient_data",
      "Readings must span at least one day",
    );
  }

  return (last.km - first.km) / days;
}
