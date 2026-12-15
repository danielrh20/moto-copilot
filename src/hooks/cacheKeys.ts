"use client";

import { mutate } from "swr";

export const CACHE_KEYS = {
  moto: "moto-copilot:moto",
  maintenances: "moto-copilot:maintenances",
  kmRecords: "moto-copilot:km-records",
  maintenanceLogs: "moto-copilot:maintenance-logs",
  maintenanceTypes: "moto-copilot:maintenance-types",
  userProfile: "moto-copilot:user-profile",
} as const;

export function revalidateCache(keys: readonly string[]): void {
  for (const key of keys) {
    void mutate(key);
  }
}
