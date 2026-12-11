"use client";

import { Bike, Camera, Wrench } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import { Header } from "@/components/layout/Header";
import { KmUpdateModal } from "@/components/modals/KmUpdateModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { PillButton } from "@/components/ui/PillButton";
import { Skeleton } from "@/components/ui/Skeleton";
import { Toggle } from "@/components/ui/Toggle";
import { MOTO_USOS, type MotoUso } from "@/domain/motorcycle/uso";
import { calculateAvgKmPerDay } from "@/domain/maintenance/calculate-avg-km-per-day";
import { DomainValidationError } from "@/domain/maintenance/errors";
import { getMaintenanceMeta } from "@/features/dashboard/maintenanceMeta";
import { useReferenceDate } from "@/features/dashboard/useReferenceDate";
import { saveMaintenanceSettings } from "@/features/maintenance/actions";
import type { MaintenanceIntervalInput } from "@/features/maintenance/buildMaintenanceUpdates";
import { useKmRecords } from "@/hooks/useKmRecords";
import { useMaintenanceTypes } from "@/hooks/useMaintenanceTypes";
import { useMaintenances } from "@/hooks/useMaintenances";
import { useMoto } from "@/hooks/useMoto";

const numberFormatter = new Intl.NumberFormat("es-CO");
const KM_GOAL = 10_000;
const RULER_MARKS = 20;

interface IntervalDraft {
  readonly activo: boolean;
  readonly intervaloKm: string;
  readonly intervaloMeses: string;
}

interface IntervalRow extends IntervalDraft {
  readonly id: string;
  readonly tipo: string;
}

function intervalLabel(
  km: string,
  months: string,
  supportsKm: boolean,
  supportsMonths: boolean,
): string {
  const kmValue = Number(km);
  const monthValue = Number(months);
  const parts: string[] = [];

  if (supportsKm && Number.isFinite(kmValue) && kmValue > 0) {
    parts.push(`${numberFormatter.format(kmValue)} km`);
  }

  if (supportsMonths && Number.isFinite(monthValue) && monthValue > 0) {
    parts.push(`${monthValue} ${monthValue === 1 ? "mes" : "meses"}`);
  }

  return parts.length === 0 ? "Sin intervalo" : `Cada ${parts.join(" · ")}`;
}

function usoLabel(uso: MotoUso | null): string {
  if (uso === null) {
    return "—";
  }

  return MOTO_USOS.find((item) => item.id === uso)?.label ?? "—";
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
  const [kmModalOpen, setKmModalOpen] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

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

  useEffect(() => {
    return () => {
      if (photoUrl !== null) {
        URL.revokeObjectURL(photoUrl);
      }
    };
  }, [photoUrl]);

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

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];

    if (selected === undefined) {
      return;
    }

    setPhotoUrl(URL.createObjectURL(selected));
  }

  if (loading) {
    return (
      <>
        <Header title="Mi moto" />
        <div className="space-y-5" role="status" aria-label="Cargando mi moto">
          <Skeleton className="h-80 rounded-3xl" />
          <Skeleton className="h-44 rounded-3xl" />
          <Skeleton className="h-24 rounded-3xl" />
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

  const progress = Math.min(1, moto.km_actual / KM_GOAL);
  const progressPercent = Math.round(progress * 100);
  const currentMark = Math.round((RULER_MARKS - 1) * progress);
  const kmPerMonth = average === null ? null : Math.round(average * 30);
  const uso = usoLabel(moto.uso);

  return (
    <>
      <Header title="Mi moto" />
      <div className="space-y-5 pb-4">
        <section
          aria-label="Mi moto"
          className="rounded-3xl border border-white/5 bg-[#1C1C1F] p-4"
        >
          <div
            className="relative overflow-hidden rounded-2xl bg-[#131313]/60"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 42%, rgba(193,235,29,0.16), transparent 62%)",
            }}
          >
            <label className="absolute left-3 top-3 z-10 inline-flex max-w-[calc(100%-1.5rem)] cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-[#131313]/80 px-3 py-2 text-[11px] font-semibold text-[#F9F9F9] backdrop-blur transition-colors hover:bg-[#131313] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#C1EB1D] motion-reduce:transition-none">
              <Camera
                size={14}
                strokeWidth={2}
                aria-hidden="true"
                className="shrink-0 text-[#C1EB1D]"
              />
              <span className="truncate">Aquí va la foto de tu moto</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="sr-only"
              />
            </label>

            <div className="flex items-center justify-center px-5 pb-6 pt-14">
              {photoUrl !== null ? (
                <Image
                  src={photoUrl}
                  alt={`${moto.marca} ${moto.modelo}`}
                  width={560}
                  height={360}
                  unoptimized
                  className="h-auto w-full max-w-[280px] rounded-xl object-contain"
                />
              ) : (
                <Image
                  src="/moto-verde.svg"
                  alt={`Ilustración de ${moto.marca} ${moto.modelo}`}
                  width={560}
                  height={292}
                  className="h-auto w-full max-w-[280px] object-contain drop-shadow-2xl"
                />
              )}
            </div>
          </div>

          <div className="mt-4 px-1">
            <h2 className="text-[24px] font-bold leading-tight tracking-[-0.02em] text-[#F9F9F9]">
              {moto.marca} {moto.modelo}
            </h2>
            <p className="mt-1 text-[13px] font-medium text-[#A3A3A3]">
              {moto.anio ?? "—"} · {moto.placa ?? "—"}
            </p>
          </div>
        </section>

        <section
          aria-label="Kilometraje"
          className="rounded-3xl border border-white/5 bg-[#1C1C1F] p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A3A3A3]">
                Kilometraje
              </p>
              <p className="mt-2 text-[36px] font-bold leading-none tracking-[-0.03em] tabular-nums text-[#F9F9F9]">
                {numberFormatter.format(moto.km_actual)}
                <span className="ml-1 text-[13px] font-semibold text-[#A3A3A3]">
                  km
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setKmModalOpen(true)}
              className="shrink-0 rounded-full bg-[#C1EB1D] px-4 py-2 text-[12px] font-bold text-[#131313] transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              Actualizar
            </button>
          </div>

          <div className="mt-6">
            <div
              className="flex h-6 w-full items-end justify-between"
              aria-hidden="true"
            >
              {Array.from({ length: RULER_MARKS }).map((_, index) => (
                <div
                  key={index}
                  className={
                    index === currentMark
                      ? "h-6 w-[6px] shrink-0 rounded-full bg-[#C1EB1D]"
                      : "h-4 w-[6px] shrink-0 rounded-full bg-[#A3A3A3]/50"
                  }
                />
              ))}
            </div>

            <div
              role="progressbar"
              aria-label="Progreso hacia la meta de kilometraje"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
              className="mt-1 h-2 w-full rounded-full bg-[#2A2A2A]"
            >
              <div
                className="h-2 rounded-full bg-[#C1EB1D]"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between text-[11px] font-medium">
              <span className="text-[#A3A3A3]">
                {progressPercent}% de la meta
              </span>
              <span className="text-[#F9F9F9]">
                Meta {numberFormatter.format(KM_GOAL)} km
              </span>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="uso-title"
          className="rounded-3xl border border-white/5 bg-[#1C1C1F] p-5"
        >
          <h2
            id="uso-title"
            className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A3A3A3]"
          >
            Uso
          </h2>
          <p className="mt-3 text-[30px] font-bold leading-none tracking-[-0.02em] tabular-nums text-[#F9F9F9]">
            {kmPerMonth === null ? "—" : numberFormatter.format(kmPerMonth)}
          </p>
          <p className="mt-1.5 text-[12px] font-medium text-[#A3A3A3]">
            km/mes promedio
          </p>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
            <span className="shrink-0 text-[12px] font-medium text-[#A3A3A3]">
              Frecuencia
            </span>
            <span className="text-right text-[14px] font-semibold leading-tight text-[#F9F9F9]">
              {uso}
            </span>
          </div>
        </section>

        <section aria-labelledby="plan-title" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="plan-title"
              className="text-[20px] font-bold tracking-tight text-[#F9F9F9]"
            >
              Plan de Mantenimiento
            </h2>
            <PillButton
              className="min-h-9 px-4 text-[12px]"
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

          {rows.length === 0 ? (
            <EmptyState
              icon={Wrench}
              title="No hay intervalos configurados"
              description="Completa el onboarding para crear los mantenimientos iniciales."
            />
          ) : (
            <div className="space-y-3">
              {rows.map((row) => {
                const { nombre, Icon } = getMaintenanceMeta(row.tipo);
                const type = catalogMap.get(row.tipo);

                return (
                  <div
                    key={row.id}
                    className="flex items-center gap-3 rounded-3xl border border-white/5 bg-[#1C1C1F] p-4"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/5 text-[#C1EB1D]">
                      <Icon
                        size={19}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold text-[#F9F9F9]">
                        {nombre}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#A3A3A3]">
                        {intervalLabel(
                          row.intervaloKm,
                          row.intervaloMeses,
                          type?.tiene_intervalo_km ?? true,
                          type?.tiene_intervalo_tiempo ?? true,
                        )}
                      </p>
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
                );
              })}
            </div>
          )}
        </section>

        <button
          type="button"
          onClick={() => alert("Próximamente podrás agregar otra moto")}
          className="w-full rounded-2xl border border-dashed border-[#C1EB1D]/50 py-3 text-sm font-semibold text-[#C1EB1D] transition-[transform,background-color] duration-150 ease-out hover:bg-[#C1EB1D]/10 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          + Agregar otra moto
        </button>
      </div>

      {kmModalOpen && (
        <KmUpdateModal
          currentKm={moto.km_actual}
          defaultDate={referenceDate}
          onClose={() => setKmModalOpen(false)}
          onSuccess={handleRefresh}
        />
      )}
    </>
  );
}
