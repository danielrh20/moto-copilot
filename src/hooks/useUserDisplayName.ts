"use client";

import type { UseDataResult } from "./useCachedData";
import { useUserProfile } from "./useUserProfile";

export function useUserDisplayName(): UseDataResult<string> {
  const profile = useUserProfile();

  return {
    data: profile.data?.name ?? null,
    loading: profile.loading,
    error: profile.error,
    refresh: profile.refresh,
  };
}
