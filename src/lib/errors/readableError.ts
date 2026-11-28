import { toSupabaseErrorLike } from "@/lib/supabase/logError";

const NETWORK_MARKERS = [
  "fetch failed",
  "failed to fetch",
  "networkerror",
  "network request failed",
];

const AUTH_CODES = new Set(["401", "403", "42501", "PGRST301"]);
const MISSING_TABLE_CODES = new Set(["42P01", "PGRST205"]);

export function toReadableError(cause: unknown): Error {
  const error = toSupabaseErrorLike(cause);
  const message = error.message?.toLowerCase() ?? "";
  const code = error.code?.toUpperCase() ?? "";

  if (message.includes("supabase no está configurado")) {
    return new Error(
      "La app no está configurada correctamente. Vuelve a intentarlo más tarde.",
    );
  }

  if (
    message.includes("sesión no válida") ||
    message.includes("jwt") ||
    AUTH_CODES.has(code) ||
    error.status === 401 ||
    error.status === 403
  ) {
    return new Error(
      "Tu sesión venció o no tienes permisos. Vuelve a iniciar sesión.",
    );
  }

  if (message.includes("no hay una moto registrada")) {
    return new Error("Aún no hay una moto registrada para este usuario.");
  }

  if (NETWORK_MARKERS.some((marker) => message.includes(marker))) {
    return new Error(
      "No hay conexión. Revisa tu internet e inténtalo de nuevo.",
    );
  }

  if (MISSING_TABLE_CODES.has(code)) {
    return new Error(
      "La información no está disponible temporalmente. Inténtalo de nuevo.",
    );
  }

  return new Error("No se pudo cargar la información. Inténtalo de nuevo.");
}
