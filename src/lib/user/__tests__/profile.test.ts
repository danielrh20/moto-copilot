import { describe, expect, it } from "vitest";
import { buildInitials, resolveUserProfile } from "@/lib/user/profile";

describe("resolveUserProfile", () => {
  it("prefers full_name metadata", () => {
    const profile = resolveUserProfile({
      email: "daniel@mail.com",
      user_metadata: { full_name: "Daniel Rivera" },
    });

    expect(profile).toEqual({
      name: "Daniel Rivera",
      email: "daniel@mail.com",
      initials: "DR",
      notificationsEnabled: true,
    });
  });

  it("falls back to name metadata", () => {
    const profile = resolveUserProfile({
      email: "daniel@mail.com",
      user_metadata: { name: "Dani" },
    });

    expect(profile.name).toBe("Dani");
    expect(profile.initials).toBe("D");
  });

  it("falls back to the email local part", () => {
    const profile = resolveUserProfile({ email: "daniel@mail.com" });

    expect(profile.name).toBe("daniel");
    expect(profile.initials).toBe("D");
  });

  it("ignores invalid emails and metadata", () => {
    const profile = resolveUserProfile({
      email: "not-an-email",
      user_metadata: { full_name: "   " },
    });

    expect(profile).toEqual({
      name: "motociclista",
      email: null,
      initials: "M",
      notificationsEnabled: true,
    });
  });

  it("prefers persisted profile name and notification setting", () => {
    const profile = resolveUserProfile(
      {
        email: "daniel@mail.com",
        user_metadata: { full_name: "Daniel Auth" },
      },
      {
        full_name: "Daniel Perfil",
        notificaciones_activas: false,
      },
    );

    expect(profile).toEqual({
      name: "Daniel Perfil",
      email: "daniel@mail.com",
      initials: "DP",
      notificationsEnabled: false,
    });
  });
});

describe("buildInitials", () => {
  it("uses the first letter of the first two words", () => {
    expect(buildInitials("Daniel Rivera Hernandez")).toBe("DR");
  });

  it("uses a fallback when the name is empty", () => {
    expect(buildInitials("   ")).toBe("MC");
  });
});
