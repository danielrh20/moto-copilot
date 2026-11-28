export const MAINTENANCE_TYPE_IDS = [
  "aceite",
  "frenos",
  "llantas",
  "cadena",
  "filtro",
  "bateria",
] as const;

export type MaintenanceTypeId = (typeof MAINTENANCE_TYPE_IDS)[number];
