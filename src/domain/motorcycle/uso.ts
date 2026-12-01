export const MOTO_USOS = [
  {
    id: "diario",
    label: "Diario",
    description: "La usas todos los días, ciudad o trabajo.",
  },
  {
    id: "fines_de_semana",
    label: "Fines de semana",
    description: "La sacas principalmente sábados y domingos.",
  },
  {
    id: "ocasional",
    label: "Ocasional",
    description: "Solo la usas de vez en cuando.",
  },
] as const;

export type MotoUso = (typeof MOTO_USOS)[number]["id"];

export function isMotoUso(value: unknown): value is MotoUso {
  return MOTO_USOS.some((uso) => uso.id === value);
}
