"use client";

import { Bike, Wrench } from "lucide-react";
import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { Skeleton } from "@/components/ui/Skeleton";
import { Toggle } from "@/components/ui/Toggle";
import { calculateAvgKmPerDay } from "@/domain/maintenance/calculate-avg-km-per-day";
import { DomainValidationError } from "@/domain/maintenance/errors";
import { diffDays } from "@/domain/maintenance/date";
import { getMaintenanceMeta } from "@/features/dashboard/maintenanceMeta";
import { useReferenceDate } from "@/features/dashboard/useReferenceDate";
import { saveMaintenanceSettings } from "@/features/maintenance/actions";
import type { MaintenanceIntervalInput } from "@/features/maintenance/buildMaintenanceUpdates";
import { useKmRecords } from "@/hooks/useKmRecords";
import { useMaintenanceTypes } from "@/hooks/useMaintenanceTypes";
import { useMaintenances } from "@/hooks/useMaintenances";
import { useMoto } from "@/hooks/useMoto";
import { isValidIsoDate } from "@/lib/validation/input";

const numberFormatter = new Intl.NumberFormat("es-CO");
const averageFormatter = new Intl.NumberFormat("es-CO", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

interface IntervalDraft {
  readonly activo: boolean;
  readonly intervaloKm: string;
  readonly intervaloMeses: string;
}

interface IntervalRow extends IntervalDraft {
  readonly id: string;
  readonly tipo: string;
}

interface ExpirationStatus {
  readonly status: "ok" | "overdue";
  readonly label: string;
}

function expirationStatus(
  value: string | null,
  referenceDate: string,
): ExpirationStatus | null {
  if (value === null || !isValidIsoDate(value)) {
    return null;
  }

  return diffDays(referenceDate, value) < 0
    ? { status: "overdue", label: "Vencido" }
    : { status: "ok", label: "Al día" };
}

export function MotoView() {
  const motoState = useMoto();
  const kmState = useKmRecords();
  const maintenancesState = useMaintenances();
  const typesState = useMaintenanceTypes();
  const referenceDate = useReferenceDate();
  const [overrides, setOverrides] = useState<Record<string, IntervalDraft>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const moto = motoState.data;
  const kmRecords = useMemo(() => kmState.data ?? [], [kmState.data]);
  const maintenances = useMemo(
    () => maintenancesState.data ?? [],
    [maintenancesState.data],
  );
  const catalog = useMemo(() => typesState.data ?? [], [typesState.data]);

  const catalogMap = useMemo(
    () => new Map(catalog.map((item) => [item.id, item])),
    [catalog],
  );

  const rows = useMemo<IntervalRow[]>(
    () =>
      maintenances.map((maintenance) => {
        const override = overrides[maintenance.id];

        return {
          id: maintenance.id,
          tipo: maintenance.tipo,
          activo: override?.activo ?? maintenance.activo,
          intervaloKm:
            override?.intervaloKm ?? String(maintenance.intervalo_km ?? 0),
          intervaloMeses:
            override?.intervaloMeses ?? String(maintenance.intervalo_meses ?? 0),
        };
      }),
    [maintenances, overrides],
  );

  const hasChanges = rows.some((row) => {
    const original = maintenances.find((item) => item.id === row.id);

    if (original === undefined) {
      return false;
    }

    return (
      row.activo !== original.activo ||
      row.intervaloKm !== String(original.intervalo_km ?? 0) ||
      row.intervaloMeses !== String(original.intervalo_meses ?? 0)
    );
  });

  const average = useMemo(() => {
    if (referenceDate === null) {
      return null;
    }

    try {
      return calculateAvgKmPerDay({
        readings: kmRecords.map((record) => ({
          recordedAt: record.created_at,
          km: record.km,
        })),
        referenceDate,
      });
    } catch (cause: unknown) {
      if (cause instanceof DomainValidationError) {
        return null;
      }

      throw cause;
    }
  }, [kmRecords, referenceDate]);

  const loading =
    motoState.loading ||
    kmState.loading ||
    maintenancesState.loading ||
    typesState.loading ||
    referenceDate === null;
  const loadError =
    motoState.error ??
    kmState.error ??
    maintenancesState.error ??
    typesState.error;

  function updateDraft(id: string, patch: Partial<IntervalDraft>) {
    setOverrides((current) => ({
      ...current,
      [id]: { ...current[id], ...patch },
    }));
  }

  async function handleSave() {
    if (saving || referenceDate === null) {
      return;
    }

    setSaving(true);
    setError(null);

    const inputs: readonly MaintenanceIntervalInput[] = rows.map((row) => ({
      id: row.id,
      activo: row.activo,
      intervaloKm: row.intervaloKm,
      intervaloMeses: row.intervaloMeses,
    }));
    const result = await saveMaintenanceSettings(inputs);

    if (result.ok) {
      setOverrides({});
      maintenancesState.refresh();
    } else {
      setError(result.error);
    }

    setSaving(false);
  }

  function handleRefresh() {
    motoState.refresh();
    kmState.refresh();
    maintenancesState.refresh();
    typesState.refresh();
  }

  if (loading) {
    return (
      <>
        <Header title="Mi moto" />
        <div className="space-y-5" role="status" aria-label="Cargando mi moto">
          <Skeleton className="h-40 rounded-3xl" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-28 rounded-3xl" />
            <Skeleton className="h-28 rounded-3xl" />
            <Skeleton className="h-28 rounded-3xl" />
            <Skeleton className="h-28 rounded-3xl" />
          </div>
          <Skeleton className="h-64 rounded-3xl" />
        </div>
      </>
    );
  }

  if (loadError !== null) {
    return (
      <>
        <Header title="Mi moto" />
        <ErrorState
          title="No se pudo cargar tu moto"
          description={loadError.message}
          onRetry={handleRefresh}
        />
      </>
    );
  }

  if (moto === null || referenceDate === null) {
    return (
      <>
        <Header title="Mi moto" />
        <EmptyState
          icon={Bike}
          title="Aún no hay una moto registrada"
          description="Crea tu moto para empezar a usar el copiloto."
        />
      </>
    );
  }

  const soat = expirationStatus(moto.soat_expira, referenceDate);
  const tecnomecanica = expirationStatus(moto.tecno_expira, referenceDate);

  return (
    <>
      <Header title="Mi moto" />
      <div className="space-y-5">
        <GlassCard className="p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#929894]">
            Mi motocicleta
          </p>
          <p className="mt-2 text-3xl font-bold text-[#F5F5F5]">
            {moto.marca} {moto.modelo}
          </p>
          <div className="mt-5 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#929894]">
                Marca
              </p>
              <p className="mt-1 font-semibold">{moto.marca}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#929894]">
                Modelo
              </p>
              <p className="mt-1 font-semibold">{moto.modelo}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#929894]">
                Año
              </p>
              <p className="mt-1 font-semibold">{moto.anio ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#929894]">
                Placa
              </p>
              <p className="mt-1 font-semibold">{moto.placa ?? "—"}</p>
            </div>
          </div>
        </GlassCard>

        <div className="grid grid-cols-2 gap-3">
          <GlassCard className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#929894]">
              Km actual
            </p>
            <p className="mt-3 text-3xl font-bold text-[#C1EB1D]">
              {numberFormatter.format(moto.km_actual)}
            </p>
            <p className="mt-1 text-xs text-[#929894]">kilómetros</p>
          </GlassCard>
          <GlassCard className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#929894]">
              Promedio diario
            </p>
            <p className="mt-3 text-3xl font-bold text-[#F5F5F5]">
              {average === null ? "—" : averageFormatter.format(average)}
            </p>
            <p className="mt-1 text-xs text-[#929894]">
              {average === null
                ? "Se necesitan 2 lecturas"
                : "km por día · últimos 30 días"}
            </p>
          </GlassCard>
          <GlassCard className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#929894]">
              SOAT
            </p>
            <p className="mt-3 font-semibold">{moto.soat_expira ?? "Sin fecha"}</p>
            <div className="mt-3">
              {soat === null ? (
                <span className="text-xs text-[#929894]">Sin vencimiento</span>
              ) : (
                <Badge status={soat.status} label={soat.label} />
              )}
            </div>
          </GlassCard>
          <GlassCard className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#929894]">
              Tecnomecánica
            </p>
            <p className="mt-3 font-semibold">
              {moto.tecno_expira ?? "Sin fecha"}
            </p>
            <div className="mt-3">
              {tecnomecanica === null ? (
                <span className="text-xs text-[#929894]">Sin vencimiento</span>
              ) : (
                <Badge
                  status={tecnomecanica.status}
                  label={tecnomecanica.label}
                />
              )}
            </div>
          </GlassCard>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Configuración de intervalos</h2>
            <PillButton
              className="px-5 text-xs"
              disabled={!hasChanges || saving}
              onClick={handleSave}
            >
              {saving ? "Guardando..." : "Guardar"}
            </PillButton>
          </div>
          {error !== null && (
            <p role="alert" className="text-sm text-[#FF5D5D]">
              {error}
            </p>
          )}
          {rows.map((row) => {
            const type = catalogMap.get(row.tipo);
            const { nombre, Icon } = getMaintenanceMeta(row.tipo);

            return (
              <GlassCard key={row.id} className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                      <Icon
                        size={19}
                        strokeWidth={1.8}
                        className="text-[#C1EB1D]"
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold">{nombre}</p>
                      <p className="text-xs text-[#929894]">
                        {row.activo ? "Activo" : "Inactivo"}
                      </p>
                    </div>
                  </div>
                  <Toggle
                    checked={row.activo}
                    onCheckedChange={(checked) =>
                      updateDraft(row.id, { activo: checked })
                    }
                    label={`Activar ${nombre}`}
                    disabled={saving}
                  />
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {type?.tiene_intervalo_km === true && (
                    <div>
                      <label
                        htmlFor={`${row.id}-km`}
                        className="text-xs uppercase tracking-wider text-[#929894]"
                      >
                        Intervalo km
                      </label>
                      <input
                        id={`${row.id}-km`}
                        type="number"
                        min={1}
                        step={1}
                        inputMode="numeric"
                        value={row.intervaloKm}
                        onChange={(event) =>
                          updateDraft(row.id, {
                            intervaloKm: event.target.value,
                          })
                        }
                        disabled={saving}
                        className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-black/30 px-3 text-base text-[#F5F5F5] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C1EB1D] disabled:opacity-50"
                      />
                    </div>
                  )}
                  {type?.tiene_intervalo_tiempo === true && (
                    <div>
                      <label
                        htmlFor={`${row.id}-meses`}
                        className="text-xs uppercase tracking-wider text-[#929894]"
                      >
                        Intervalo meses
                      </label>
                      <input
                        id={`${row.id}-meses`}
                        type="number"
                        min={1}
                        step={1}
                        inputMode="numeric"
                        value={row.intervaloMeses}
                        onChange={(event) =>
                          updateDraft(row.id, {
                            intervaloMeses: event.target.value,
                          })
                        }
                        disabled={saving}
                        className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-black/30 px-3 text-base text-[#F5F5F5] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C1EB1D] disabled:opacity-50"
                      />
                    </div>
                  )}
                </div>
              </GlassCard>
            );
          })}
          {rows.length === 0 && (
            <EmptyState
              icon={Wrench}
              title="No hay intervalos configurados"
              description="Completa el onboarding para crear los mantenimientos iniciales."
            />
          )}
        </div>
        <button 
          onClick={() => alert("Próximamente podrás agregar otra moto")}
          className="w-full mt-6 py-3 border border-dashed border-[#C1EB1D]/50 text-[#C1EB1D] rounded-2xl text-sm font-semibold hover:bg-[#C1EB1D]/10 transition"
        >
          + Agregar otra moto
        </button>
      </div>
    </>
  );
}
