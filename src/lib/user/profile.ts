export interface UserProfile {
  readonly name: string;
  readonly email: string | null;
  readonly initials: string;
  readonly notificationsEnabled: boolean;
}

interface UserLike {
  readonly email?: string | null;
  readonly user_metadata?: unknown;
}

interface ProfileRowLike {
  readonly full_name?: string | null;
  readonly nombre?: string | null;
  readonly apellido?: string | null;
  readonly email?: string | null;
  readonly notificaciones_activas?: boolean | null;
}

function readMetadataName(metadata: unknown): string | null {
  if (typeof metadata !== "object" || metadata === null) {
    return null;
  }

  const record = metadata as Record<string, unknown>;

  for (const key of ["full_name", "name"] as const) {
    const value = record[key];

    if (typeof value === "string" && value.trim() !== "") {
      return value.trim();
    }
  }

  return null;
}

function readProfileName(profile: ProfileRowLike | null | undefined): string | null {
  if (profile === undefined || profile === null) {
    return null;
  }

  const fullName = profile.full_name?.trim();
  if (fullName) {
    return fullName;
  }

  const composed = [profile.nombre, profile.apellido]
    .filter((part): part is string => typeof part === "string" && part.trim() !== "")
    .map((part) => part.trim())
    .join(" ");

  return composed === "" ? null : composed;
}

export function buildInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part !== "");

  if (parts.length === 0) {
    return "MC";
  }

  const first = parts[0]?.[0] ?? "";
  const second = parts[1]?.[0] ?? "";
  const initials = `${first}${second}`.toUpperCase();

  return initials === "" ? "MC" : initials;
}

export function resolveUserProfile(
  user: UserLike,
  profile?: ProfileRowLike | null,
): UserProfile {
  const rawEmail = typeof user.email === "string" ? user.email.trim() : "";
  const profileEmail =
    typeof profile?.email === "string" && profile.email.trim() !== ""
      ? profile.email.trim()
      : null;
  const email = rawEmail.includes("@") ? rawEmail : profileEmail;
  const metadataName = readMetadataName(user.user_metadata);
  const profileName = readProfileName(profile);
  const emailName = email === null ? null : email.slice(0, email.indexOf("@"));
  const name = profileName ?? metadataName ?? emailName ?? "motociclista";

  return {
    name,
    email,
    initials: buildInitials(name),
    notificationsEnabled: profile?.notificaciones_activas ?? true,
  };
}
