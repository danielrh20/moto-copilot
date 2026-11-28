"use client";

import { useSyncExternalStore } from "react";
import { todayIso } from "./todayIso";

function subscribe(): () => void {
  return () => {};
}

function getSnapshot(): string {
  return todayIso(new Date());
}

function getServerSnapshot(): null {
  return null;
}

export function useReferenceDate(): string | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
