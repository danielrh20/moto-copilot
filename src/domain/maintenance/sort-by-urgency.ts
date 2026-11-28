import type { Urgency } from "./types";

export interface UrgencySortable {
  readonly urgency: Urgency;
}

const URGENCY_RANK: Record<Urgency, number> = {
  vencido: 0,
  urgente: 1,
  proximo: 2,
  ok: 3,
};

export function sortByUrgency<T extends UrgencySortable>(
  items: readonly T[],
): T[] {
  return [...items].sort(
    (left, right) => URGENCY_RANK[left.urgency] - URGENCY_RANK[right.urgency],
  );
}
