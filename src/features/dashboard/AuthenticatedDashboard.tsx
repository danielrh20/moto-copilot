"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { MaintenanceLogModal } from "@/components/modals/MaintenanceLogModal";
import { ErrorState } from "@/components/ui/ErrorState";
import { useKmRecords } from "@/hooks/useKmRecords";
import { useMaintenances } from "@/hooks/useMaintenances";
import { useMoto } from "@/hooks/useMoto";
import { useUserDisplayName } from "@/hooks/useUserDisplayName";
import { ActivityGrid } from "./ActivityGrid";
import { buildDashboard } from "./buildDashboard";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { HeroCarousel } from "./HeroCarousel";
import { QuickActions } from "./QuickActions";
import { useReferenceDate } from "./useReferenceDate";

export function AuthenticatedDashboard() {
  const motoState = useMoto();
  const maintenancesState = useMaintenances();
  const kmState = useKmRecords();
  const userNameState = useUserDisplayName();
  const referenceDate = useReferenceDate();
  const router = useRouter();
  const [maintenanceModalOpen, setMaintenanceModalOpen] = useState(false);

  const data = useMemo(() => {
    if (referenceDate === null || motoState.data === null) {
      return null;
    }

    return buildDashboard({
      referenceDate,
      moto: motoState.data,
      maintenances: maintenancesState.data ?? [],
      kmRecords: kmState.data ?? [],
    });
  }, [
    referenceDate,
    motoState.data,
    maintenancesState.data,
    kmState.data,
  ]);

  const loading =
    referenceDate === null ||
    motoState.loading ||
    maintenancesState.loading ||
    kmState.loading ||
    userNameState.loading;
  const error =
    motoState.error ??
    maintenancesState.error ??
    kmState.error ??
    userNameState.error;
  const moto = motoState.data;

  function handleRefresh() {
    motoState.refresh();
    maintenancesState.refresh();
    kmState.refresh();
    userNameState.refresh();
  }

  function handleRegisterMoto() {
    router.push("/onboarding");
  }

  function handleRegisterMaintenance() {
    if (moto === null || referenceDate === null) {
      handleRegisterMoto();
      return;
    }

    setMaintenanceModalOpen(true);
  }

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error !== null) {
    return (
      <>
        <Header title="Inicio" showBell />
        <ErrorState
          title="No se pudo cargar el inicio"
          description={error.message}
          onRetry={handleRefresh}
        />
      </>
    );
  }

  return (
    <>
      <Header title={`Hola, ${userNameState.data ?? "motociclista"}`} showBell />
      <div className="space-y-8">
        <HeroCarousel
          score={data?.score ?? null}
          onRegisterMoto={handleRegisterMoto}
        />
        {moto !== null && data !== null && referenceDate !== null && (
          <QuickActions
            currentKm={moto.km_actual}
            defaultDate={referenceDate}
            onSuccess={handleRefresh}
          />
        )}
        <ActivityGrid
          views={data?.views ?? []}
          onRegister={handleRegisterMaintenance}
          registerLabel={
            moto === null ? "Registrar moto" : "Registrar mantenimiento"
          }
        />
      </div>
      {maintenanceModalOpen && moto !== null && referenceDate !== null && (
        <MaintenanceLogModal
          currentKm={moto.km_actual}
          defaultDate={referenceDate}
          onClose={() => setMaintenanceModalOpen(false)}
          onSuccess={handleRefresh}
        />
      )}
    </>
  );
}
