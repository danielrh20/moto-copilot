"use client";

import {
  ArrowRight,
  Bell,
  CalendarDays,
  ChevronRight,
  Gauge,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { KmUpdateModal } from "@/components/modals/KmUpdateModal";
import { MaintenanceLogModal } from "@/components/modals/MaintenanceLogModal";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { diffDays } from "@/domain/maintenance/date";
import type { Database } from "@/types/database.types";
import { useKmRecords } from "@/hooks/useKmRecords";
import { useMaintenanceLogs } from "@/hooks/useMaintenanceLogs";
import { useMaintenances } from "@/hooks/useMaintenances";
import { useMoto } from "@/hooks/useMoto";
import { useUserDisplayName } from "@/hooks/useUserDisplayName";
import { isValidIsoDate } from "@/lib/validation/input";
import { cn } from "@/lib/utils/cn";
import { buildDashboard, type MaintenanceView } from "@/features/dashboard/buildDashboard";
import { getMaintenanceMeta } from "@/features/dashboard/maintenanceMeta";
import { useReferenceDate } from "@/features/dashboard/useReferenceDate";

type MaintenanceRow = Database["public"]["Tables"]["maintenances"]["Row"];
type MaintenanceLogRow =
  Database["public"]["Tables"]["maintenance_logs"]["Row"];

const NUMBER_FORMAT = new Intl.NumberFormat("es-CO");
const MONTH_FORMAT = new Intl.DateTimeFormat("es-CO", {
  month: "short",
  timeZone: "UTC",
});
const OIL_RULER_MARKS = 20;
const cardClassName = "rounded-3xl border border-white/5 bg-[#1C1C1F]";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function formatCompactMoney(value: number): string {
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    const digits = millions >= 10 ? 0 : 1;
    return `$${millions.toFixed(digits).replace(".", ",")}M`;
  }

  if (value >= 1_000) {
    return `$${Math.round(value / 1_000)}k`;
  }

  return `$${value}`;
}

function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

function monthLabel(key: string): string {
  const [year, month] = key.split("-").map(Number);

  if (year === undefined || month === undefined) {
    return key;
  }

  return MONTH_FORMAT.format(new Date(Date.UTC(year, month - 1, 1))).replace(
    ".",
    "",
  );
}

function lastMonths(referenceDate: string, count: number): readonly string[] {
  const [year, month] = referenceDate.slice(0, 7).split("-").map(Number);

  if (year === undefined || month === undefined) {
    return [];
  }

  return Array.from({ length: count }, (_, index) => {
    const date = new Date(
      Date.UTC(year, month - 1 - (count - 1 - index), 1),
    );
    const keyMonth = String(date.getUTCMonth() + 1).padStart(2, "0");
    return `${date.getUTCFullYear()}-${keyMonth}`;
  });
}

function buildExpenses(
  logs: readonly MaintenanceLogRow[],
  referenceDate: string,
): readonly {
  readonly key: string;
  readonly label: string;
  readonly height: number;
  readonly current: boolean;
}[] {
  const currentMonth = monthKey(referenceDate);
  const months = lastMonths(referenceDate, 6);
  const totals = new Map<string, number>(months.map((key) => [key, 0]));

  for (const log of logs) {
    const cost = log.costo ?? 0;

    if (cost <= 0) {
      continue;
    }

    const key = monthKey(log.fecha);

    if (totals.has(key)) {
      totals.set(key, (totals.get(key) ?? 0) + cost);
    }
  }

  const values = months.map((key) => totals.get(key) ?? 0);
  const max = Math.max(1, ...values);

  return months.map((key, index) => {
    const value = values[index] ?? 0;

    return {
      key,
      label: monthLabel(key),
      height: value <= 0 ? 6 : Math.max(10, Math.round((value / max) * 100)),
      current: key === currentMonth,
    };
  });
}

function weeksLabel(days: number | null): string | null {
  if (days === null) {
    return null;
  }

  if (days < 0) {
    return "vencido";
  }

  if (days === 0) {
    return "hoy";
  }

  const weeks = Math.max(1, Math.round(days / 7));
  return `${weeks} ${weeks === 1 ? "semana" : "semanas"}`;
}

function heroDetail(hero: MaintenanceView): string {
  const km =
    hero.kmRemaining === null
      ? null
      : `${NUMBER_FORMAT.format(Math.abs(hero.kmRemaining))} km`;
  const time = weeksLabel(hero.daysRemaining);
  const parts = [km, time].filter((part): part is string => part !== null);

  return parts.length > 0 ? parts.join(" · ") : "Sin datos suficientes";
}

function daysUntil(
  referenceDate: string,
  expiration: string | null,
): number | null {
  if (
    expiration === null ||
    expiration.trim() === "" ||
    !isValidIsoDate(expiration)
  ) {
    return null;
  }

  return diffDays(referenceDate, expiration);
}

function documentDaysLabel(days: number | null): string {
  if (days === null) {
    return "Sin fecha";
  }

  if (days < 0) {
    return "Vencido";
  }

  if (days === 0) {
    return "Hoy";
  }

  return `${NUMBER_FORMAT.format(days)} días`;
}

function documentTone(days: number | null): {
  readonly border: string;
  readonly dot: string;
  readonly value: string;
} {
  if (days !== null && days < 0) {
    return {
      border: "border-[#FF4D4D]/60",
      dot: "bg-[#FF4D4D]",
      value: "text-[#FF4D4D]",
    };
  }

  if (days !== null && days <= 30) {
    return {
      border: "border-[#F5B942]/60",
      dot: "bg-[#F5B942]",
      value: "text-[#F9F9F9]",
    };
  }

  return {
    border: "border-white/5",
    dot: "bg-[#C1EB1D]",
    value: "text-[#F9F9F9]",
  };
}

function HomeSkeleton() {
  return (
    <div
      className="-mt-[3.25rem] space-y-3"
      role="status"
      aria-label="Cargando el inicio"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-36" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-11 w-11 rounded-full" />
          <Skeleton className="h-11 w-11 rounded-full" />
        </div>
      </div>
      <div className="flex gap-3 pt-3">
        <Skeleton className="h-52 w-28" />
        <div className="flex flex-1 flex-col gap-3">
          <Skeleton className="h-24" />
          <Skeleton className="flex-1" />
        </div>
      </div>
      <Skeleton className="h-44" />
      <Skeleton className="h-[68px]" />
      <Skeleton className="h-52" />
      <Skeleton className="h-28" />
      <Skeleton className="h-64" />
    </div>
  );
}

export function HomeScreen() {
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

  const moto = motoState.data;
  const maintenances = useMemo(
    () => maintenancesState.data ?? [],
    [maintenancesState.data],
  );
  const logs = useMemo(() => logsState.data ?? [], [logsState.data]);

  const data = useMemo(() => {
    if (referenceDate === null || moto === null) {
      return null;
    }

    return buildDashboard({
      referenceDate,
      moto,
      maintenances,
      kmRecords: kmState.data ?? [],
      logs,
    });
  }, [referenceDate, moto, maintenances, kmState.data, logs]);

  const loading =
    referenceDate === null ||
    motoState.loading ||
    maintenancesState.loading ||
    kmState.loading ||
    logsState.loading ||
    userNameState.loading;

  const error =
    motoState.error ??
    maintenancesState.error ??
    kmState.error ??
    logsState.error ??
    userNameState.error;

  function handleRefresh() {
    motoState.refresh();
    maintenancesState.refresh();
    kmState.refresh();
    logsState.refresh();
    userNameState.refresh();
  }

  if (loading) {
    return <HomeSkeleton />;
  }

  if (error !== null) {
    return (
      <div className="-mt-[3.25rem]">
        <ErrorState
          className="mt-6"
          title="No se pudo cargar el inicio"
          description={error.message}
          onRetry={handleRefresh}
        />
      </div>
    );
  }

  if (moto === null || data === null || referenceDate === null) {
    return (
      <div className="-mt-[3.25rem]">
        <ErrorState
          className="mt-6"
          title="No encontramos tu moto"
          description="Vuelve a cargar la información o completa el onboarding."
          onRetry={handleRefresh}
        />
      </div>
    );
  }

  const name = userNameState.data ?? "motociclista";
  const initial = name.trim().charAt(0).toUpperCase() || "M";
  const hero = data.hero;
  const heroMeta = hero === null ? null : getMaintenanceMeta(hero.tipo);
  const showAlert =
    hero !== null && (hero.estado === "vencido" || hero.estado === "urgente");
  const healthScore = data.score?.score ?? null;
  const healthBars = healthScore === null ? 0 : Math.round((healthScore / 100) * 7);
  const soatDays = data.stats.daysToSoat;
  const tecnoDays = daysUntil(referenceDate, moto.tecno_expira);
  const soatTone = documentTone(soatDays);
  const tecnoTone = documentTone(tecnoDays);

  const oilMaintenance: MaintenanceRow | undefined = maintenances.find(
    (item) => item.tipo === "aceite",
  );
  const oilView =
    data.views.find((view) => view.tipo === "aceite") ?? data.hero;
  const oilTitle =
    oilView === null ? "Aceite" : getMaintenanceMeta(oilView.tipo).nombre;
  const oilLimit = oilMaintenance?.intervalo_km ?? null;
  const oilRemaining = oilView?.kmRemaining ?? null;
  const oilCurrent =
    oilLimit !== null && oilRemaining !== null
      ? clamp(oilLimit - oilRemaining, 0, oilLimit)
      : null;
  const oilProgress =
    oilLimit !== null && oilLimit > 0 && oilCurrent !== null
      ? oilCurrent / oilLimit
      : 0;
  const oilCurrentMark = Math.round((OIL_RULER_MARKS - 1) * oilProgress);
  const oilHref =
    oilView === null
      ? "/mantenimiento"
      : `/mantenimiento/${encodeURIComponent(oilView.tipo)}`;

  const expenses = buildExpenses(logs, referenceDate);
  const currentMonth = monthKey(referenceDate);
  const currentExpense = logs.reduce((sum, log) => {
    if (log.fecha.slice(0, 7) !== currentMonth) {
      return sum;
    }

    return sum + (log.costo ?? 0);
  }, 0);

  return (
    <div className="-mt-[3.25rem]">
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[13px] font-medium text-[#A3A3A3]">
            Buenos días
          </p>
          <h1 className="mt-0.5 text-[26px] font-bold leading-tight tracking-[-0.02em] text-[#F9F9F9]">
            {name}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/mantenimiento"
            aria-label={
              showAlert
                ? "Ver mantenimientos pendientes"
                : "Ver mantenimientos"
            }
            className="relative grid h-11 w-11 place-items-center rounded-full border border-white/5 bg-[#1C1C1F] text-[#F9F9F9] transition-[transform,background-color] duration-150 ease-out hover:bg-[#232327] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <Bell size={19} strokeWidth={1.9} aria-hidden="true" />
            {showAlert && (
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#FF4D4D] px-1 text-[10px] font-bold leading-none text-white"
              >
                !
              </span>
            )}
          </Link>
          <Link
            href="/usuario"
            aria-label="Ver mi perfil"
            className="grid h-11 w-11 place-items-center rounded-full bg-[#C1EB1D] text-base font-bold text-[#131313] transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            {initial}
          </Link>
        </div>
      </header>

      <section
        aria-label="Salud de la moto"
        className="mt-6 flex items-stretch gap-3"
      >
        <div className={cn(cardClassName, "flex w-28 shrink-0 flex-col p-4")}>
          <div>
            <p className="text-[40px] font-bold leading-none tracking-[-0.04em] tabular-nums text-[#F9F9F9]">
              {healthScore === null ? "—" : `${healthScore}%`}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A3A3A3]">
              Salud
            </p>
          </div>

          <div
            className="mt-3 flex flex-1 flex-col justify-between gap-1.5"
            aria-hidden="true"
          >
            {Array.from({ length: 7 }).map((_, index) => (
              <span
                key={index}
                className={cn(
                  "h-4 w-full shrink-0 rounded-full",
                  index >= 7 - healthBars ? "bg-[#C1EB1D]" : "bg-[#2A2A2A]",
                )}
              />
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className={cn(cardClassName, "flex flex-col p-4")}>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#C1EB1D]/10 text-[#C1EB1D]">
                <Gauge size={18} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <p className="mt-3 text-xl font-bold leading-none tabular-nums text-[#F9F9F9]">
                {data.stats.kmPerMonth === null
                  ? "—"
                  : NUMBER_FORMAT.format(data.stats.kmPerMonth)}
              </p>
              <p className="mt-1 text-[11px] font-medium text-[#A3A3A3]">
                km/mes
              </p>
            </div>

            <div className={cn(cardClassName, "flex flex-col p-4")}>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#C1EB1D]/10 text-[#C1EB1D]">
                <CalendarDays size={18} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <p className="mt-3 text-xl font-bold leading-none tabular-nums text-[#F9F9F9]">
                {soatDays === null ? "—" : NUMBER_FORMAT.format(Math.max(0, soatDays))}
              </p>
              <p className="mt-1 text-[11px] font-medium text-[#A3A3A3]">
                días
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMaintenanceTarget(hero?.tipo ?? "aceite")}
            aria-label={
              heroMeta === null
                ? "Registrar mantenimiento"
                : `Registrar ${heroMeta.nombre}`
            }
            className="flex flex-1 items-center gap-3 rounded-3xl bg-[#C1EB1D] p-8 text-left text-[#131313] transition-[transform,filter] duration-150 ease-out hover:brightness-105 active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#131313]/70">
                Próximo cuidado
              </p>
              <p className="mt-1 truncate text-base font-bold leading-tight">
                {heroMeta === null ? "Sin datos" : heroMeta.nombre}
              </p>
              <p className="mt-1 line-clamp-2 text-xs font-medium text-[#131313]/70">
                {hero === null ? "Actualiza tu kilometraje" : heroDetail(hero)}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#131313] text-[#C1EB1D]"
            >
              <ArrowRight size={18} strokeWidth={2.1} />
            </span>
          </button>
        </div>
      </section>

      <Link
        href="/moto"
        aria-label={`Ver ${moto.marca} ${moto.modelo}`}
        className={cn(
          cardClassName,
          "mt-3 flex justify-center overflow-hidden px-6 py-8 transition-transform active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100",
        )}
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 38%, rgba(193,235,29,0.16), transparent 62%)",
        }}
      >
        <Image
          src="/moto-verde.svg"
          alt={`${moto.marca} ${moto.modelo}`}
          width={560}
          height={292}
          className="mx-auto h-auto w-[320px] object-contain drop-shadow-2xl"
        />
      </Link>

      <button
        type="button"
        onClick={() => setKmModalOpen(true)}
        className="relative mt-3 flex min-h-[68px] w-full items-center justify-center rounded-3xl border border-white/5 bg-[#1C1C1F] p-3 transition-[transform,background-color] duration-150 ease-out hover:bg-[#232327] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        <span className="absolute left-3 grid h-11 w-11 place-items-center rounded-full bg-[#C1EB1D] text-[#131313]">
          <Gauge size={20} strokeWidth={2} aria-hidden="true" />
        </span>
        <span className="text-base font-semibold text-[#F9F9F9]">
          Actualizar km
        </span>
        <span
          aria-hidden="true"
          className="absolute right-4 flex items-center text-[#A3A3A3]"
        >
          <ChevronRight size={17} strokeWidth={2.2} />
          <ChevronRight size={17} strokeWidth={2.2} className="-ml-2" />
          <ChevronRight size={17} strokeWidth={2.2} className="-ml-2" />
        </span>
      </button>

      <section className="mt-7" aria-label="Lo que viene">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-[#F9F9F9]">Lo que viene</h2>
          <Link
            href="/mantenimiento"
            className="text-sm font-medium text-[#A3A3A3] underline-offset-4 transition-[color,opacity] duration-150 ease-out hover:text-[#F9F9F9] hover:underline active:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none"
          >
            Ver todo
          </Link>
        </div>

        <div className={cn(cardClassName, "mt-3 p-5")}>
          <div className="flex items-center justify-between gap-4">
            <p className="text-base font-bold text-[#F9F9F9]">{oilTitle}</p>
            <Link
              href={oilHref}
              aria-label={`Ver detalle de ${oilTitle}`}
              className="grid h-8 w-8 place-items-center rounded-full bg-white/5 text-[#A3A3A3] transition-[transform,background-color,color] duration-150 ease-out hover:bg-white/10 hover:text-[#F9F9F9] active:scale-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <ArrowRight size={16} strokeWidth={2.1} aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4">
            <div
              className="flex h-6 w-full items-end justify-between"
              aria-hidden="true"
            >
              {Array.from({ length: OIL_RULER_MARKS }).map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    "w-[6px] shrink-0 rounded-full",
                    index === oilCurrentMark
                      ? "h-6 bg-[#C1EB1D]"
                      : "h-4 bg-[#A3A3A3]/50",
                  )}
                />
              ))}
            </div>

            <div
              role="progressbar"
              aria-label={`Progreso de ${oilTitle}`}
              aria-valuemin={0}
              aria-valuemax={oilLimit ?? 1}
              aria-valuenow={oilCurrent ?? 0}
              className="mt-1 h-2 w-full rounded-full bg-[#2A2A2A]"
            >
              <div
                className="h-2 rounded-full bg-[#C1EB1D]"
                style={{ width: `${clamp(oilProgress * 100, 0, 100)}%` }}
              />
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between text-xs font-medium">
            <span className="text-[#A3A3A3]">
              {oilCurrent === null
                ? "Sin datos"
                : `${NUMBER_FORMAT.format(oilCurrent)} km`}
            </span>
            <span className="text-[#F9F9F9]">
              {oilLimit === null ? "—" : `${NUMBER_FORMAT.format(oilLimit)} km`}
            </span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <Link
            href="/documentos"
            className={cn(
              "relative overflow-hidden rounded-3xl border bg-[#1C1C1F] p-5 transition-transform active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100",
              soatTone.border,
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "absolute right-3 top-3 h-2.5 w-2.5 rounded-full",
                soatTone.dot,
              )}
            />
            <p className="text-xs font-medium text-[#A3A3A3]">SOAT</p>
            <p
              className={cn(
                "mt-2 text-[28px] font-bold leading-none tracking-tight",
                soatTone.value,
              )}
            >
              {documentDaysLabel(soatDays)}
            </p>
          </Link>

          <Link
            href="/documentos"
            className={cn(
              "relative overflow-hidden rounded-3xl border bg-[#F9F9F9] p-5 text-[#131313] transition-transform active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100",
              tecnoTone.border,
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "absolute right-3 top-3 h-2.5 w-2.5 rounded-full",
                tecnoTone.dot,
              )}
            />
            <p className="text-xs font-medium text-[#131313]/70">Tecno</p>
            <p
              className={cn(
                "mt-2 text-[28px] font-bold leading-none tracking-tight",
                tecnoDays !== null && tecnoDays < 0
                  ? "text-[#D92D2D]"
                  : "text-[#131313]",
              )}
            >
              {documentDaysLabel(tecnoDays)}
            </p>
          </Link>
        </div>
      </section>

      <section className="mt-3" aria-label="Tus gastos">
        <div className={cn(cardClassName, "p-5")}>
          <h2 className="text-lg font-bold text-[#F9F9F9]">Tus gastos</h2>

          <div
            role="img"
            aria-label={`Gastos de los últimos seis meses. Este mes, ${NUMBER_FORMAT.format(currentExpense)} pesos.`}
            className="mt-10 flex h-40 items-end gap-2"
          >
            {expenses.map((item) => (
              <div
                key={item.key}
                className="relative flex h-full flex-1 items-end"
              >
                {item.current && (
                  <span
                    className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#F9F9F9] px-2.5 py-1 text-[11px] font-bold leading-none text-[#131313]"
                    style={{
                      bottom: `calc(${item.height}% + 0.5rem)`,
                    }}
                  >
                    {formatCompactMoney(currentExpense)}
                  </span>
                )}
                <div
                  className={cn(
                    "w-full rounded-t-lg",
                    item.current ? "bg-[#C1EB1D]" : "bg-[#25262a]/10",
                  )}
                  style={{
                    height: `${item.height}%`,
                    backgroundImage: item.current
                      ? undefined
                      : "repeating-linear-gradient(135deg, rgba(182, 182, 182, 0.35) 0 2px, transparent 2px 6px)",
                  }}
                />
              </div>
            ))}
          </div>

          <div className="mt-2 flex gap-2" aria-hidden="true">
            {expenses.map((item) => (
              <span
                key={item.key}
                className={cn(
                  "flex-1 text-center text-[10px] font-medium",
                  item.current ? "text-[#F9F9F9]" : "text-[#A3A3A3]",
                )}
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </section>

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
    </div>
  );
}
