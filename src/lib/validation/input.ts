const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const NON_NEGATIVE_INTEGER = /^\d+$/;
const COST = /^\d+(?:\.\d{1,2})?$/;

export function isValidIsoDate(value: string): boolean {
  const match = ISO_DATE.exec(value);

  if (match === null) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function parseNonNegativeInteger(
  value: string,
): number | null {
  const normalized = value.trim();

  if (!NON_NEGATIVE_INTEGER.test(normalized)) {
    return null;
  }

  const parsed = Number(normalized);

  return Number.isSafeInteger(parsed) ? parsed : null;
}

export type CostParseResult =
  | { readonly ok: true; readonly value: number | null }
  | { readonly ok: false };

export function parseCost(value: string): CostParseResult {
  const normalized = value.trim();

  if (normalized === "") {
    return { ok: true, value: null };
  }

  if (!COST.test(normalized)) {
    return { ok: false };
  }

  const parsed = Number(normalized);

  if (!Number.isFinite(parsed)) {
    return { ok: false };
  }

  return { ok: true, value: parsed };
}
