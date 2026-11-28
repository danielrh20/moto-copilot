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

export function getMaintenanceMeta(tipo: string): MaintenanceMeta {
  return CATALOG[tipo] ?? { nombre: tipo, Icon: Circle };
}
