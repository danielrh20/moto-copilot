export interface SupabaseErrorLike {
  readonly name?: string;
  readonly message?: string;
  readonly details?: string | null;
  readonly hint?: string | null;
  readonly code?: string | null;
  readonly status?: number | null;
}

export function toSupabaseErrorLike(cause: unknown): SupabaseErrorLike {
  if (cause === null || typeof cause !== "object") {
    return { message: String(cause) };
  }

  const error = cause as Partial<SupabaseErrorLike>;

  return {
    name: typeof error.name === "string" ? error.name : undefined,
    message:
      typeof error.message === "string" ? error.message : String(cause),
    details: typeof error.details === "string" ? error.details : null,
    hint: typeof error.hint === "string" ? error.hint : null,
    code: typeof error.code === "string" ? error.code : null,
    status: typeof error.status === "number" ? error.status : null,
  };
}

export function logSupabaseError(scope: string, cause: unknown): void {
  const error = toSupabaseErrorLike(cause);

  console.error(`[supabase] ${scope}`, {
    name: error.name ?? null,
    message: error.message ?? null,
    details: error.details ?? null,
    hint: error.hint ?? null,
    code: error.code ?? null,
    status: error.status ?? null,
  });
}
