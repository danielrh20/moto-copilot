import { describe, expect, it } from "vitest";
import { isProtectedPath } from "@/lib/supabase/protectedPaths";

describe("isProtectedPath", () => {
  it("allows onboarding without a session", () => {
    expect(isProtectedPath("/onboarding")).toBe(false);
  });

  it("protects the app Home and write-oriented routes", () => {
    expect(isProtectedPath("/home")).toBe(true);
    expect(isProtectedPath("/moto")).toBe(true);
    expect(isProtectedPath("/historial")).toBe(true);
    expect(isProtectedPath("/mantenimiento")).toBe(true);
  });
});
