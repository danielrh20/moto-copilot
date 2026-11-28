"use client";

import { Bike, ClipboardList } from "lucide-react";
import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { MaintenanceLogModal } from "@/components/modals/MaintenanceLogModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { useKmRecords } from "@/hooks/useKmRecords";
import { useMaintenances } from "@/hooks/useMaintenances";
import { useMoto } from "@/hooks/useMoto";
import { useUserDisplayName } from "@/hooks/useUserDisplayName";
import { buildDashboard } from "./buildDashboard";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { HeroCard } from "./HeroCard";
import { MaintenanceList } from "./MaintenanceList";
import { QuickActions } from "./QuickActions";
import { ScoreCard } from "./ScoreCard";
import { useReferenceDate } from "./useReferenceDate";

export function Dashboard() {
  const motoState = useMoto();
  const maintenancesState = useMaintenances();
  const kmState = useKmRecords();
  const userNameState = useUserDisplayName();
  const referenceDate = useReferenceDate();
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

  if (data === null || referenceDate === null || moto === null) {
    return (
      <>
        <Header title="Inicio" showBell />
        <EmptyState
          icon={Bike}
          title="Aún no hay una moto registrada"
          description="Crea tu moto para empezar a usar el copiloto."
        />
      </>
    );
  }

  const hasMaintenances = (maintenancesState.data?.length ?? 0) > 0;

  return (
    <>
      <Header title={`Hola, ${userNameState.data ?? "motociclista"}`} showBell />
      <div className="space-y-5">
        <ScoreCard score={data.score} />
        {data.hero === null ? (
          <EmptyState
            icon={ClipboardList}
            title={
              hasMaintenances
                ? "Aún no hay datos suficientes"
                : "Registra tu primer mantenimiento para empezar"
            }
            description={
              hasMaintenances
                ? "Añade lecturas de kilometraje o registros de mantenimiento para calcular prioridades."
                : "Cuando registres uno, verás aquí el más urgente."
            }
            action={
              hasMaintenances
                ? undefined
                : {
                    label: "Registrar mantenimiento",
                    onClick: () => setMaintenanceModalOpen(true),
                  }
            }
          />
        ) : (
          <HeroCard view={data.hero} />
        )}
        <QuickActions
          currentKm={moto.km_actual}
          defaultDate={referenceDate}
          onSuccess={handleRefresh}
        />
        <MaintenanceList
          views={data.views.filter((view) => view.id !== data.hero?.id)}
        />
      </div>
      {maintenanceModalOpen && (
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
