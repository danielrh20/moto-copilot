export type MutationField =
  | "km"
  | "fecha"
  | "tipo"
  | "costo"
  | "notas"
  | "intervaloKm"
  | "intervaloMeses"
  | "activo"
  | "general";

export type MutationResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly field: MutationField; readonly error: string };

export function mutationError(
  field: MutationField,
  error: string,
): MutationResult {
  return { ok: false, field, error };
}
