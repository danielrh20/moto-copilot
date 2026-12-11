const PROTECTED_PREFIXES = [
  "/home",
  "/history",
  "/historial",
  "/documentos",
  "/gastos",
  "/mantenimiento",
  "/moto",
  "/usuario",
] as const;

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
