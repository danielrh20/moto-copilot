"use client";

import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { KmUpdateModal } from "@/components/modals/KmUpdateModal";
import { MaintenanceLogModal } from "@/components/modals/MaintenanceLogModal";
import { ErrorState } from "@/components/ui/ErrorState";
import { useKmRecords } from "@/hooks/useKmRecords";
import { useMaintenanceLogs } from "@/hooks/useMaintenanceLogs";
import { useMaintenances } from "@/hooks/useMaintenances";
import { useMoto } from "@/hooks/useMoto";
import { useUserDisplayName } from "@/hooks/useUserDisplayName";
import { buildDashboard } from "./buildDashboard";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { DocumentsSection } from "./DocumentsSection";
import { ExpensesCard } from "./ExpensesCard";
import { HomeHero } from "./HomeHero";
import { MileageCard } from "./MileageCard";
import { UpcomingList } from "./UpcomingList";
import { useReferenceDate } from "./useReferenceDate";

const UPCOMING_LIMIT = 3;

export function AuthenticatedDashboard() {
  const motoState = useMoto();
  const maintenancesState = useMaintenances();
  const kmState = useKmRecords();
  const logsState = useMaintenanceLogs();
  const userNameState = useUserDisplayName();
  const referenceDate = useReferenceDate();
  const [kmModalOpen, setKmModalOpen] = useState(false);
  const [maintenanceTarget, setMaintenanceTarget] = useState<string | null>(
    null,
  );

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
    logsState.loading ||
    userNameState.loading;
  const error =
    motoState.error ?? maintenancesState.error ?? kmState.error ?? logsState.error ?? userNameState.error;
  const moto = motoState.data;

  function handleRefresh() {
    motoState.refresh();
    maintenancesState.refresh();
    kmState.refresh();
    logsState.refresh();
    userNameState.refresh();
  }

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error !== null) {
    return (
      <>
        <Header title="Home" showBell />
        <ErrorState
          title="No se pudo cargar el inicio"
          description={error.message}
          onRetry={handleRefresh}
        />
      </>
    );
  }

  if (moto === null || data === null || referenceDate === null) {
    return (
      <>
        <Header title="Home" showBell />
        <ErrorState
          title="No encontramos tu moto"
          description="Vuelve a cargar la información o completa el onboarding."
          onRetry={handleRefresh}
        />
      </>
    );
  }

  return (
    <>
      <Header title={`Hola, ${userNameState.data ?? "motociclista"}`} showBell />
      <div className="space-y-8">
        <HomeHero moto={moto} hero={data.hero} score={data.score} />
        <MileageCard
          currentKm={moto.km_actual}
          onUpdate={() => setKmModalOpen(true)}
        />
        <UpcomingList
          title="Lo que viene"
          views={data.views}
          limit={UPCOMING_LIMIT}
          onRegister={(tipo) => setMaintenanceTarget(tipo ?? "aceite")}
        />
        <DocumentsSection moto={moto} referenceDate={referenceDate} />
        <ExpensesCard logs={logsState.data ?? []} referenceDate={referenceDate} />
      </div>

      {kmModalOpen && (
        <KmUpdateModal
          currentKm={moto.km_actual}
          defaultDate={referenceDate}
          onClose={() => setKmModalOpen(false)}
          onSuccess={handleRefresh}
        />
      )}

      {maintenanceTarget !== null && (
        <MaintenanceLogModal
          currentKm={moto.km_actual}
          defaultDate={referenceDate}
          initialTipo={maintenanceTarget}
          onClose={() => setMaintenanceTarget(null)}
          onSuccess={handleRefresh}
        />
      )}
    </>
  );
}
