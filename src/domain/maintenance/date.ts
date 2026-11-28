import { DomainValidationError } from "./errors";

const MS_PER_DAY = 86_400_000;
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_TIMESTAMP_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

interface IsoDateParts {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

interface ParsedTimestamp {
  readonly date: string;
  readonly timeMs: number;
}

function createUtcDate(parts: IsoDateParts): Date {
  const date = new Date(0);
  date.setUTCFullYear(parts.year, parts.month - 1, parts.day);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

function invalidDate(message: string): DomainValidationError {
  return new DomainValidationError("invalid_date", message);
}

export function parseIsoDate(value: string): IsoDateParts {
  const match = ISO_DATE_PATTERN.exec(value);

  if (match === null) {
    throw invalidDate(`Invalid ISO date: ${value}`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = createUtcDate({ year, month, day });

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCDate() !== day
  ) {
    throw invalidDate(`Invalid ISO date: ${value}`);
  }

  return { year, month, day };
}

function formatIsoDate(parts: IsoDateParts): string {
  const year = String(parts.year).padStart(4, "0");
  const month = String(parts.month).padStart(2, "0");
  const day = String(parts.day).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toUtcMs(value: string): number {
  return createUtcDate(parseIsoDate(value)).getTime();
}

export function addDays(value: string, days: number): string {
  const date = new Date(toUtcMs(value) + days * MS_PER_DAY);

  return formatIsoDate({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  });
}

export function addMonths(value: string, months: number): string {
  const parts = parseIsoDate(value);
  const firstDay = createUtcDate({
    year: parts.year,
    month: parts.month + months,
    day: 1,
  });
  const year = firstDay.getUTCFullYear();
  const month = firstDay.getUTCMonth() + 1;
  const lastDay = createUtcDate({ year, month: month + 1, day: 0 }).getUTCDate();

  return formatIsoDate({ year, month, day: Math.min(parts.day, lastDay) });
}

export function diffDays(from: string, to: string): number {
  const difference = toUtcMs(to) - toUtcMs(from);
  return Math.round(difference / MS_PER_DAY);
}

export function parseIsoTimestamp(value: string): ParsedTimestamp {
  if (!ISO_TIMESTAMP_PATTERN.test(value)) {
    throw invalidDate(`Invalid ISO timestamp: ${value}`);
  }

  const date = value.slice(0, 10);
  parseIsoDate(date);
  const timeMs = Date.parse(value);

  if (!Number.isFinite(timeMs)) {
    throw invalidDate(`Invalid ISO timestamp: ${value}`);
  }

  return { date, timeMs };
}
