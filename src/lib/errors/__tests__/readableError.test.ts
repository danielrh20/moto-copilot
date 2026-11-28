import { describe, expect, it } from "vitest";
import { toReadableError } from "@/lib/errors/readableError";

describe("toReadableError", () => {
  it("translates expired sessions", () => {
    expect(toReadableError(new Error("Sesión no válida")).message).toContain(
      "venció",
    );
    expect(
      toReadableError({ code: "42501", message: "permission denied" }).message,
    ).toContain("permisos");
  });

  it("translates missing motos", () => {
    expect(
      toReadableError(new Error("No hay una moto registrada")).message,
    ).toContain("moto registrada");
  });

  it("translates network failures", () => {
    expect(toReadableError(new TypeError("Failed to fetch")).message).toContain(
      "No hay conexión",
    );
  });

  it("does not leak raw database errors", () => {
    const message = toReadableError({
      code: "PGRST205",
      message: 'Could not find the table "public.maintenances" in the schema cache',
    }).message;

    expect(message).not.toContain("maintenances");
    expect(message).toContain("temporalmente");
  });

  it("uses a safe generic message for unknown causes", () => {
    expect(toReadableError("boom").message).toBe(
      "No se pudo cargar la información. Inténtalo de nuevo.",
    );
  });
});
