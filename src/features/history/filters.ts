import type { MaintenanceTypeId } from "@/features/motorcycles/maintenanceTypes";

export type HistoryFilter =
  | "todo"
  | "motor"
  | "frenos"
  | "llantas"
  | "cadena"
  | "bateria";

export interface HistoryFilterOption {
  readonly id: HistoryFilter;
  readonly label: string;
}

export const HISTORY_FILTERS: readonly HistoryFilterOption[] = [
  { id: "todo", label: "Todo" },
  { id: "motor", label: "Motor" },
  { id: "frenos", label: "Frenos" },
  { id: "llantas", label: "Llantas" },
  { id: "cadena", label: "Cadena" },
  { id: "bateria", label: "Batería" },
];

const MOTOR_TYPES: ReadonlySet<string> = new Set<MaintenanceTypeId>([
  "aceite",
  "filtro",
]);

export function matchesHistoryFilter(
  tipo: string,
  filter: HistoryFilter,
): boolean {
  if (filter === "todo") {
    return true;
  }

  if (filter === "motor") {
    return MOTOR_TYPES.has(tipo);
  }

  return tipo === filter;
}
