"use client";

import useSWR, { type SWRConfiguration } from "swr";
import { toReadableError } from "@/lib/errors/readableError";

export interface UseDataResult<T> {
  readonly data: T | null;
  readonly loading: boolean;
  readonly error: Error | null;
  readonly refresh: () => void;
}

export const CACHE_STALE_TIME_MS = 5 * 60 * 1000;

const CACHE_CONFIG = {
  dedupingInterval: CACHE_STALE_TIME_MS,
  revalidateOnFocus: false,
  shouldRetryOnError: false,
} satisfies SWRConfiguration;

export function useCachedData<T>(
  key: string,
  load: () => Promise<T>,
): UseDataResult<T> {
  const { data, error, isLoading, mutate } = useSWR<T, Error>(
    key,
    load,
    CACHE_CONFIG,
  );

  return {
    data: data ?? null,
    loading: isLoading,
    error: error === undefined ? null : toReadableError(error),
    refresh: () => {
      void mutate();
    },
  };
}
