"use client";

import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { KmUpdateModal } from "@/components/modals/KmUpdateModal";
import { MaintenanceLogModal } from "@/components/modals/MaintenanceLogModal";
import { ErrorState } from "@/components/ui/ErrorState";
import { Reveal } from "@/components/ui/Reveal";
import { useKmRecords } from "@/hooks/useKmRecords";
import { useMaintenanceLogs } from "@/hooks/useMaintenanceLogs";
import { useMaintenances } from "@/hooks/useMaintenances";
import { useMoto } from "@/hooks/useMoto";
import { useUserDisplayName } from "@/hooks/useUserDisplayName";
import { buildDashboard } from "./buildDashboard";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { DocumentsSection } from "./DocumentsSection";
import { ExpensesCard } from "./ExpensesCard";
import { HealthSection } from "./HealthSection";
import { MotoUpdateCard } from "./MotoUpdateCard";
import { NextCareCard } from "./NextCareCard";
import { UpcomingRangeCard } from "./UpcomingRangeCard";
import { useReferenceDate } from "./useReferenceDate";

function greeting(name: string): string {
  const hour = new Date().getHours();
  if (hour < 12) return `Buenos días ${name}`;
  if (hour < 19) return `Buenas tardes ${name}`;
  return `Buenas noches ${name}`;
}

export function AuthenticatedDashboard() {
  const motoState = useMoto();
  const maintenancesState = useMaintenances();
  const kmState = useKmRecords();
  const logsState = useMaintenanceLogs();
  const userNameState = useUserDisplayName();
  const referenceDate = useReferenceDate();
  const [kmModalOpen, setKmModalOpen] = useState(false);
  const [maintenanceTarget, setMaintenanceTarget] = useState<string | null>(null);

  const data = useMemo(() => {
    if (referenceDate === null || motoState.data === null) return null;
    return buildDashboard({
      referenceDate,
      moto: motoState.data,
      maintenances: maintenancesState.data ?? [],
      kmRecords: kmState.data ?? [],
      logs: logsState.data ?? [],
    });
  }, [referenceDate, motoState.data, maintenancesState.data, kmState.data, logsState.data]);

  const loading =
    referenceDate === null || motoState.loading || maintenancesState.loading || kmState.loading || logsState.loading || userNameState.loading;
  const error = motoState.error ?? maintenancesState.error ?? kmState.error ?? logsState.error ?? userNameState.error;
  const moto = motoState.data;

  function handleRefresh() {
    motoState.refresh(); maintenancesState.refresh(); kmState.refresh(); logsState.refresh(); userNameState.refresh();
  }

  if (loading) return <DashboardSkeleton />;

  if (error !== null) {
    return (
      <>
        <Header title="Home" showBell />
        <ErrorState title="No se pudo cargar el inicio" description={error.message} onRetry={handleRefresh} />
      </>
    );
  }

  if (moto === null || data === null || referenceDate === null) {
    return (
      <>
        <Header title="Home" showBell />
        <ErrorState title="No encontramos tu moto" description="Vuelve a cargar la información o completa el onboarding." onRetry={handleRefresh} />
      </>
    );
  }

  const name = userNameState.data ?? "motociclista";

  return (
    <>
      <Header title={greeting(name)} showMenu showBell bellBadge={Boolean(data.hero && (data.hero.estado === "vencido" || data.hero.estado === "urgente"))} />
      <div className="space-y-5">
        <HealthSection score={data.score?.score ?? null} stats={data.stats} />
        <Reveal delay={0.05}>
          <NextCareCard hero={data.hero} onOpen={() => setMaintenanceTarget(data.hero?.tipo ?? "aceite")} />
        </Reveal>
        <MotoUpdateCard onUpdateKm={() => setKmModalOpen(true)} />
        <UpcomingRangeCard hero={data.hero} currentKm={moto.km_actual} />
        <DocumentsSection moto={moto} referenceDate={referenceDate} />
        <ExpensesCard logs={logsState.data ?? []} referenceDate={referenceDate} />
      </div>

      {kmModalOpen && (
        <KmUpdateModal currentKm={moto.km_actual} defaultDate={referenceDate} onClose={() => setKmModalOpen(false)} onSuccess={handleRefresh} />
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
