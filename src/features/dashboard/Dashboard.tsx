"use client";

import { useAuthStatus } from "@/hooks/useAuthStatus";
import { AuthenticatedDashboard } from "./AuthenticatedDashboard";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { GuestDashboard } from "./GuestDashboard";

export function Dashboard() {
  const authStatus = useAuthStatus();

  if (authStatus === "loading") {
    return <DashboardSkeleton />;
  }

  if (authStatus === "guest") {
    return <GuestDashboard />;
  }

  return <AuthenticatedDashboard />;
}
