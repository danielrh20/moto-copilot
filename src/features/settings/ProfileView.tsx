"use client";

import {
  Bell,
  Bike,
  CalendarDays,
  ChevronRight,
  Download,
  Gauge,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Trash2,
  Trophy,
  User,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import { ModalShell } from "@/components/modals/ModalShell";
import { ErrorState } from "@/components/ui/ErrorState";
import { GlassCard } from "@/components/ui/GlassCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { Toggle } from "@/components/ui/Toggle";
import { addDays, diffDays } from "@/domain/maintenance/date";
import { buildDashboard } from "@/features/dashboard/buildDashboard";
import { useReferenceDate } from "@/features/dashboard/useReferenceDate";
import {
  updateNotificationPreference,
  updateProfileName,
} from "@/features/settings/actions";
import { CACHE_KEYS, revalidateCache } from "@/hooks/cacheKeys";
import { useKmRecords } from "@/hooks/useKmRecords";
import { useMaintenanceLogs } from "@/hooks/useMaintenanceLogs";
import { useMaintenances } from "@/hooks/useMaintenances";
import { useMoto } from "@/hooks/useMoto";
import { useUserProfile } from "@/hooks/useUserProfile";
import { createClient } from "@/lib/supabase/client";
import { isValidIsoDate } from "@/lib/validation/input";
import { cn } from "@/lib/utils/cn";

const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"] as const;

const ROW_LAYOUT = "flex w-full items-center gap-3 px-4 py-3.5 text-left";
const ROW_INTERACTIVE =
  "transition-colors hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none";

function weekDates(referenceDate: string): readonly string[] {
  const today = new Date(`${referenceDate}T00:00:00Z`);
  const offset = (today.getUTCDay() + 6) % 7;
  const monday = addDays(referenceDate, -offset);

  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

function buildActiveWeekDays(
  logs: readonly { readonly fecha: string }[],
  records: readonly { readonly fecha: string }[],
  referenceDate: string,
): ReadonlySet<number> {
  const dates = weekDates(referenceDate);
  const indexes = new Map(dates.map((date, index) => [date, index]));
  const active = new Set<number>();

  for (const item of [...logs, ...records]) {
    const index = indexes.get(item.fecha);

    if (index !== undefined) {
      active.add(index);
    }
  }

  return active;
}

function daysOwned(createdAt: string, referenceDate: string): number {
  const createdDate = createdAt.slice(0, 10);

  if (!isValidIsoDate(createdDate)) {
    return 0;
  }

  return Math.max(0, diffDays(createdDate, referenceDate));
}

interface SettingsRowProps {
  readonly icon: LucideIcon;
  readonly title: string;
  readonly href?: string;
  readonly danger?: boolean;
  readonly trailing?: ReactNode;
  readonly onClick?: () => void;
}

function SettingsRow({
  icon: Icon,
  title,
  href,
  danger = false,
  trailing,
  onClick,
}: SettingsRowProps) {
  const leading = (
    <>
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5",
          danger ? "text-[#FF5D5D]" : "text-[#A3A3A3]",
        )}
      >
        <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <span
        className={cn(
          "flex-1 text-sm font-semibold",
          danger ? "text-[#FF5D5D]" : "text-[#F5F5F5]",
        )}
      >
        {title}
      </span>
    </>
  );

  const chevron = (
    <ChevronRight
      size={18}
      className="shrink-0 text-[#3A3F3C]"
      aria-hidden="true"
    />
  );

  if (trailing !== undefined) {
    return (
      <div className={ROW_LAYOUT}>
        {href === undefined ? (
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {leading}
          </div>
        ) : (
          <Link href={href} className="flex min-w-0 flex-1 items-center gap-3">
            {leading}
          </Link>
        )}
        {trailing}
      </div>
    );
  }

  if (href !== undefined) {
    return (
      <Link href={href} className={cn(ROW_LAYOUT, ROW_INTERACTIVE)}>
        {leading}
        {chevron}
      </Link>
    );
  }

  if (onClick !== undefined) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(ROW_LAYOUT, ROW_INTERACTIVE)}
      >
        {leading}
        {chevron}
      </button>
    );
  }

  return (
    <div className={ROW_LAYOUT}>
      {leading}
      {chevron}
    </div>
  );
}

function SettingsGroup({
  title,
  children,
}: {
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <section className="space-y-2">
      <h2 className="px-1 text-xs font-bold uppercase tracking-[0.16em] text-[#A3A3A3]">
        {title}
      </h2>
      <GlassCard className="divide-y divide-white/5 overflow-hidden p-0">
        {children}
      </GlassCard>
    </section>
  );
}

function ProfileSkeleton() {
  return (
    <>
      <Header title="Perfil" showBell />
      <div className="space-y-8" aria-busy="true" aria-label="Cargando perfil">
        <section className="flex flex-col items-center gap-3">
          <Skeleton className="h-24 w-24 rounded-full" />
          <Skeleton className="h-5 w-36 rounded-full" />
          <Skeleton className="h-4 w-48 rounded-full" />
        </section>
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    </>
  );
}

export function ProfileView() {
  const [notifications, setNotifications] = useState<boolean | null>(null);
  const [savingNotifications, setSavingNotifications] = useState(false);
  const [nameOpen, setNameOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const referenceDate = useReferenceDate();
  const profile = useUserProfile();
  const moto = useMoto();
  const maintenances = useMaintenances();
  const kmRecords = useKmRecords();
  const logs = useMaintenanceLogs();

  useEffect(() => {
    if (notice === null) return;
    const timer = setTimeout(() => setNotice(null), 2200);
    return () => clearTimeout(timer);
  }, [notice]);

  function showSoon() {
    setNotice("Pronto podrás hacer esto");
  }

  const error =
    profile.error ??
    moto.error ??
    maintenances.error ??
    kmRecords.error ??
    logs.error;
  const loading =
    referenceDate === null ||
    profile.loading ||
    moto.loading ||
    maintenances.loading ||
    kmRecords.loading ||
    logs.loading;

  const dashboard = useMemo(() => {
    if (
      referenceDate === null ||
      moto.data === null ||
      maintenances.data === null ||
      kmRecords.data === null ||
      logs.data === null
    ) {
      return null;
    }

    return buildDashboard({
      referenceDate,
      moto: moto.data,
      maintenances: maintenances.data,
      kmRecords: kmRecords.data,
      logs: logs.data,
    });
  }, [referenceDate, moto.data, maintenances.data, kmRecords.data, logs.data]);

  const activeDays = useMemo(() => {
    if (referenceDate === null || logs.data === null || kmRecords.data === null) {
      return new Set<number>();
    }

    return buildActiveWeekDays(logs.data, kmRecords.data, referenceDate);
  }, [referenceDate, logs.data, kmRecords.data]);

  const todayIndex =
    referenceDate === null
      ? null
      : (new Date(`${referenceDate}T00:00:00Z`).getUTCDay() + 6) % 7;

  async function handleSignOut() {
    if (signingOut) return;

    setSigningOut(true);

    try {
      await createClient().auth.signOut();
    } catch {
      // Ignore sign-out errors; hard navigation still moves to login.
    }

    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full navigation ensures stale client state is cleared after sign-out
    window.location.assign("/login");
  }

  function refreshAll() {
    profile.refresh();
    moto.refresh();
    maintenances.refresh();
    kmRecords.refresh();
    logs.refresh();
  }

  function openNameEditor() {
    setNameDraft(profile.data?.name ?? "");
    setNameError(null);
    setNameOpen(true);
  }

  async function handleSaveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingName) return;

    const nextName = nameDraft.trim();
    if (nextName.length < 2) {
      setNameError("Ingresa tu nombre");
      return;
    }

    setSavingName(true);
    setNameError(null);

    const formData = new FormData();
    formData.set("fullName", nextName);
    const result = await updateProfileName(formData);

    if (!result.ok) {
      setNameError(result.error);
      setSavingName(false);
      return;
    }

    revalidateCache([CACHE_KEYS.userProfile]);
    setNameOpen(false);
    setSavingName(false);
  }

  async function handleNotificationsChange(next: boolean) {
    if (savingNotifications) return;

    const previous = notifications ?? profile.data?.notificationsEnabled ?? true;
    setNotifications(next);
    setSavingNotifications(true);

    const result = await updateNotificationPreference(next);

    if (!result.ok) {
      setNotifications(previous);
      setSavingNotifications(false);
      setNotice(result.error);
      return;
    }

    revalidateCache([CACHE_KEYS.userProfile]);
    setSavingNotifications(false);
  }

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (error !== null) {
    return (
      <>
        <Header title="Perfil" showBell />
        <ErrorState
          title="No se pudo cargar tu perfil"
          description="Revisa tu conexión e inténtalo de nuevo."
          onRetry={refreshAll}
        />
      </>
    );
  }

  const name = profile.data?.name ?? "motociclista";
  const firstName = name.split(/\s+/)[0] ?? name;
  const initials = profile.data?.initials ?? "MC";
  const email = profile.data?.email ?? "Sin correo";
  const hasAssessment = dashboard?.score != null;
  const score = dashboard?.score?.score;
  const maintenanceCount = logs.data?.length ?? 0;
  const ownedDays =
    moto.data !== null && referenceDate !== null
      ? daysOwned(moto.data.created_at, referenceDate)
      : 0;
  const overdueCount =
    dashboard?.views.filter((view) => view.urgency === "vencido").length ?? 0;
  const notificationsValue =
    notifications ?? profile.data?.notificationsEnabled ?? true;
  const stats: ReadonlyArray<{
    readonly label: string;
    readonly value: number | string;
    readonly Icon: LucideIcon;
  }> = [
    { label: "MotoScore", value: score ?? "—", Icon: Gauge },
    { label: "Mantenimientos", value: maintenanceCount, Icon: Wrench },
    { label: "Días", value: ownedDays, Icon: CalendarDays },
  ];

  return (
    <>
      <Header title={`Hola, ${firstName}`} showBell />
      <div className="space-y-8">
        <section className="flex flex-col items-center text-center">
          <span
            aria-hidden="true"
            className="flex h-24 w-24 items-center justify-center rounded-full bg-[#C1EB1D] text-3xl font-bold text-[#101300] ring-2 ring-[#C1EB1D]/30 ring-offset-2 ring-offset-[#131313]"
          >
            {initials}
          </span>
          <div className="mt-4 flex items-center gap-2">
            <h2 className="text-xl font-bold">{name}</h2>
            <button
              type="button"
              aria-label="Editar nombre"
              onClick={openNameEditor}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#A3A3A3] transition-colors hover:text-[#F5F5F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none"
            >
              <Pencil size={15} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1 text-sm text-[#A3A3A3]">{email}</p>
        </section>

        <section aria-label="Estadísticas del perfil">
          <GlassCard className="grid grid-cols-3 divide-x divide-white/10 p-3">
            {stats.map(({ label, value, Icon }) => (
              <div
                key={label}
                className="flex items-center gap-2 px-2 first:pl-0 last:pr-0"
              >
                <Icon
                  size={16}
                  strokeWidth={1.8}
                  className="shrink-0 text-[#A3A3A3]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xl font-bold leading-none text-[#C1EB1D] tabular-nums">
                    {value}
                  </p>
                  <p className="mt-1 text-[10px] leading-tight text-[#A3A3A3]">
                    {label}
                  </p>
                </div>
              </div>
            ))}
          </GlassCard>
        </section>

        <section aria-labelledby="streak-title" className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 id="streak-title" className="text-lg font-bold">
              Racha de actividad
            </h2>
            <span className="text-xs text-[#A3A3A3]">Esta semana</span>
          </div>
          <GlassCard className="flex items-end justify-between gap-2 p-4">
            {DAYS.map((label, index) => {
              const isToday = todayIndex === index;
              const isActive = activeDays.has(index);

              return (
                <div
                  key={label}
                  className="flex flex-1 flex-col items-center"
                  aria-label={`${label}${isActive ? ", con actividad" : ""}${isToday ? ", hoy" : ""}`}
                >
                  <div
                    className={cn(
                      "flex h-20 w-full max-w-9 flex-col items-center justify-between rounded-full border py-2.5",
                      isToday
                        ? "border-[#C1EB1D] bg-[#C1EB1D]/5"
                        : "border-white/10 bg-white/5",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-2 w-2 rounded-full",
                        isActive ? "bg-[#C1EB1D]" : "bg-[#3A3F3C]",
                      )}
                    />
                    <span
                      className={cn(
                        "text-[10px] font-semibold",
                        isToday ? "text-[#C1EB1D]" : "text-[#A3A3A3]",
                      )}
                    >
                      {label}
                    </span>
                  </div>
                </div>
              );
            })}
          </GlassCard>
        </section>

        <section aria-labelledby="achievement-title">
          <GlassCard className="flex items-center gap-4 p-5">
            <span
              className={cn(
                "flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl",
                !hasAssessment
                  ? "bg-white/5"
                  : overdueCount === 0
                    ? "bg-[#C1EB1D]/10"
                    : "bg-[#F5B942]/10",
              )}
            >
              <Trophy
                size={34}
                strokeWidth={1.8}
                className={
                  !hasAssessment
                    ? "text-[#A3A3A3]"
                    : overdueCount === 0
                      ? "text-[#C1EB1D]"
                      : "text-[#F5B942]"
                }
                aria-hidden="true"
              />
            </span>
            <div className="min-w-0">
              <h2 id="achievement-title" className="text-lg font-bold">
                {!hasAssessment
                  ? "Sin datos suficientes"
                  : overdueCount === 0
                    ? "¡Moto al día!"
                    : "Revisión pendiente"}
              </h2>
              <p className="mt-1 text-sm text-[#A3A3A3]">
                {!hasAssessment
                  ? "Registra un mantenimiento para evaluar tu moto"
                  : overdueCount === 0
                    ? "0 mantenimientos vencidos"
                    : `${overdueCount} ${
                        overdueCount === 1
                          ? "mantenimiento vencido"
                          : "mantenimientos vencidos"
                      }`}
              </p>
            </div>
          </GlassCard>
        </section>

        <SettingsGroup title="Cuenta">
          <SettingsRow icon={User} title="Editar nombre" onClick={openNameEditor} />
          <SettingsRow icon={Mail} title="Cambiar correo" onClick={showSoon} />
          <SettingsRow icon={Lock} title="Cambiar contraseña" onClick={showSoon} />
        </SettingsGroup>

        <SettingsGroup title="Notificaciones">
          <SettingsRow
            icon={Bell}
            title="Notificaciones"
            trailing={
              <Toggle
                label="Activar notificaciones"
                checked={notificationsValue}
                onCheckedChange={handleNotificationsChange}
                disabled={profile.data === null || savingNotifications}
              />
            }
          />
        </SettingsGroup>

        <SettingsGroup title="Mi Moto">
          <SettingsRow
            icon={Bike}
            title="Configurar intervalos"
            href="/moto"
          />
        </SettingsGroup>

        <SettingsGroup title="Privacidad">
          <SettingsRow icon={Download} title="Exportar cuenta" onClick={showSoon} />
          <SettingsRow icon={Trash2} title="Borrar cuenta" danger onClick={showSoon} />
        </SettingsGroup>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#FF5D5D]/30 bg-[#FF5D5D]/10 py-4 text-sm font-bold text-[#FF5D5D] transition-colors hover:bg-[#FF5D5D]/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5D5D] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
        >
          <LogOut size={18} strokeWidth={1.8} aria-hidden="true" />
          {signingOut ? "Cerrando sesión..." : "Cerrar sesión"}
        </button>
      </div>

      {nameOpen && (
        <ModalShell
          title="Editar nombre"
          titleId="edit-name-title"
          onClose={() => {
            if (!savingName) setNameOpen(false);
          }}
        >
          <form className="mt-6 space-y-4" onSubmit={handleSaveName}>
            <div className="space-y-1.5">
              <label
                htmlFor="profile-full-name"
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#A3A3A3]"
              >
                Nombre
              </label>
              <input
                id="profile-full-name"
                name="fullName"
                type="text"
                autoComplete="name"
                maxLength={80}
                value={nameDraft}
                onChange={(event) => setNameDraft(event.target.value)}
                disabled={savingName}
                className="min-h-12 w-full rounded-2xl border border-white/10 bg-[#131313]/60 px-4 py-3 text-base text-[#F5F5F5] outline-none transition-[border-color,box-shadow] duration-150 ease-out placeholder:text-[#5A5A5A] focus:border-[#C1EB1D]/60 focus:outline focus:outline-2 focus:outline-offset-0 focus:outline-[#C1EB1D] disabled:cursor-not-allowed disabled:opacity-60"
                placeholder="Tu nombre"
              />
              {nameError !== null && (
                <p role="alert" className="text-xs text-[#FF8A8A]">
                  {nameError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={savingName}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#C1EB1D] px-6 font-bold text-black transition-[filter,opacity] duration-150 ease-out hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
            >
              {savingName ? "Guardando..." : "Guardar"}
            </button>
          </form>
        </ModalShell>
      )}

      {notice !== null && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+6.5rem)] z-50 flex justify-center px-5"
        >
          <p className="rounded-full border border-white/10 bg-[#1A1A1A]/95 px-4 py-2 text-sm font-semibold text-[#F5F5F5] shadow-lg backdrop-blur">
            {notice}
          </p>
        </div>
      )}
    </>
  );
}
