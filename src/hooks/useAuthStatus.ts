"use client";

import { useEffect, useState } from "react";
import { useSupabaseClient } from "./useSupabaseClient";

export type AuthStatus = "loading" | "guest" | "authenticated";

export function useAuthStatus(): AuthStatus {
  const client = useSupabaseClient();
  const [status, setStatus] = useState<AuthStatus>(
    client === null ? "guest" : "loading",
  );

  useEffect(() => {
    if (client === null) {
      return;
    }

    let active = true;

    void client.auth
      .getUser()
      .then(({ data }) => {
        if (active) {
          setStatus(data.user === null ? "guest" : "authenticated");
        }
      })
      .catch(() => {
        if (active) {
          setStatus("guest");
        }
      });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION" || !active) {
        return;
      }

      setStatus(session === null ? "guest" : "authenticated");
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [client]);

  return status;
}
