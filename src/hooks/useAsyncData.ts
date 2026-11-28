"use client";

import { useCallback, useEffect, useState } from "react";
import { toReadableError } from "@/lib/errors/readableError";

export interface UseDataResult<T> {
  readonly data: T | null;
  readonly loading: boolean;
  readonly error: Error | null;
  readonly refresh: () => void;
}

export function useAsyncData<T>(load: () => Promise<T>): UseDataResult<T> {
  const [state, setState] = useState<Omit<UseDataResult<T>, "refresh">>({
    data: null,
    loading: true,
    error: null,
  });
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => {
    setVersion((current) => current + 1);
  }, []);

  useEffect(() => {
    let active = true;

    void load()
      .then((data) => {
        if (active) {
          setState({ data, loading: false, error: null });
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setState({
            data: null,
            loading: false,
            error: toReadableError(cause),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [load, version]);

  return { ...state, refresh };
}
