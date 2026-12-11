import {
  Battery,
  Circle,
  Disc3,
  Droplet,
  Link,
  Wind,
  type LucideIcon,
} from "lucide-react";

export interface MaintenanceMeta {
  readonly nombre: string;
  readonly Icon: LucideIcon;
}

const CATALOG: Readonly<Record<string, MaintenanceMeta>> = {
  aceite: { nombre: "Aceite", Icon: Droplet },
  frenos: { nombre: "Pastillas de freno", Icon: Disc3 },
  llantas: { nombre: "Llantas", Icon: Circle },
  cadena: { nombre: "Cadena", Icon: Link },
  filtro: { nombre: "Filtro de aire", Icon: Wind },
  bateria: { nombre: "Batería", Icon: Battery },
};

const LOG_TITLES: Readonly<Record<string, string>> = {
  aceite: "Cambio de aceite",
  frenos: "Cambio de pastillas",
  llantas: "Cambio de llantas",
  cadena: "Cambio de cadena",
  filtro: "Cambio de filtro",
  bateria: "Cambio de batería",
};

export function getMaintenanceMeta(tipo: string): MaintenanceMeta {
  return CATALOG[tipo] ?? { nombre: tipo, Icon: Circle };
}

export function getMaintenanceLogTitle(tipo: string): string {
  return (
    LOG_TITLES[tipo] ?? `Cambio de ${getMaintenanceMeta(tipo).nombre.toLowerCase()}`
  );
}
