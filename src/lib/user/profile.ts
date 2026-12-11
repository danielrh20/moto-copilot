export interface UserProfile {
  readonly name: string;
  readonly email: string | null;
  readonly initials: string;
}

interface UserLike {
  readonly email?: string | null;
  readonly user_metadata?: unknown;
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

export function resolveUserProfile(user: UserLike): UserProfile {
  const rawEmail = typeof user.email === "string" ? user.email.trim() : "";
  const email = rawEmail.includes("@") ? rawEmail : null;
  const metadataName = readMetadataName(user.user_metadata);
  const emailName = email === null ? null : email.slice(0, email.indexOf("@"));
  const name = metadataName ?? emailName ?? "motociclista";

  return {
    name,
    email,
    initials: buildInitials(name),
  };
}
