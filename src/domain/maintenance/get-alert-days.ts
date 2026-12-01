export type AlertKind = "maintenance" | "document";

const ALERT_DAYS: Readonly<Record<AlertKind, readonly number[]>> = {
  document: [30, 15, 7, 1],
  maintenance: [7, 3, 1],
};

const DOCUMENT_TYPES = new Set([
  "document",
  "documento",
  "soat",
  "tecno",
  "tecnomecanica",
  "tecnomecánica",
]);

export function getAlertDays(tipo: AlertKind | string): readonly number[] {
  const normalized = tipo.trim().toLowerCase();
  if (DOCUMENT_TYPES.has(normalized)) {
    return ALERT_DAYS.document;
  }
  return ALERT_DAYS.maintenance;
}
