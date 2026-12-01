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
import { useState, type ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import { GlassCard } from "@/components/ui/GlassCard";
import { Toggle } from "@/components/ui/Toggle";
import { useReferenceDate } from "@/features/dashboard/useReferenceDate";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";

const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"] as const;
const ACTIVE_DAYS = new Set<number>([0, 2, 3]);

const STATS: ReadonlyArray<{
  readonly label: string;
  readonly value: number;
  readonly Icon: LucideIcon;
}> = [
  { label: "MotoScore", value: 100, Icon: Gauge },
  { label: "Mantenimientos", value: 12, Icon: Wrench },
  { label: "Días", value: 45, Icon: CalendarDays },
];

const ROW_LAYOUT = "flex w-full items-center gap-3 px-4 py-3.5 text-left";
const ROW_INTERACTIVE =
  "transition-colors hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none";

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
          danger ? "text-[#FF5D5D]" : "text-[#929894]",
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
      <h2 className="px-1 text-xs font-bold uppercase tracking-[0.16em] text-[#929894]">
        {title}
      </h2>
      <GlassCard className="divide-y divide-white/5 overflow-hidden p-0">
        {children}
      </GlassCard>
    </section>
  );
}

export function ProfileView() {
  const [notifications, setNotifications] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const referenceDate = useReferenceDate();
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

  return (
    <>
      <Header title="Hola, Daniel 👋" showBell />
      <div className="space-y-8">
        <section className="flex flex-col items-center text-center">
          <span
            aria-hidden="true"
            className="flex h-24 w-24 items-center justify-center rounded-full bg-[#C1EB1D] text-3xl font-bold text-[#101300] ring-2 ring-[#C1EB1D]/30 ring-offset-2 ring-offset-[#0A0A0A]"
          >
            DR
          </span>
          <div className="mt-4 flex items-center gap-2">
            <h2 className="text-xl font-bold">Daniel Rivera</h2>
            <button
              type="button"
              aria-label="Editar nombre"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#929894] transition-colors hover:text-[#F5F5F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none"
            >
              <Pencil size={15} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1 text-sm text-[#929894]">daniel@mail.com</p>
        </section>

        <section aria-label="Estadísticas del perfil">
          <GlassCard className="grid grid-cols-3 divide-x divide-white/10 p-3">
            {STATS.map(({ label, value, Icon }) => (
              <div
                key={label}
                className="flex items-center gap-2 px-2 first:pl-0 last:pr-0"
              >
                <Icon
                  size={16}
                  strokeWidth={1.8}
                  className="shrink-0 text-[#929894]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xl font-bold leading-none text-[#C1EB1D] tabular-nums">
                    {value}
                  </p>
                  <p className="mt-1 text-[10px] leading-tight text-[#929894]">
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
            <span className="text-xs text-[#929894]">Esta semana</span>
          </div>
          <GlassCard className="flex items-end justify-between gap-2 p-4">
            {DAYS.map((label, index) => {
              const isToday = todayIndex === index;
              const isActive = ACTIVE_DAYS.has(index);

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
                        isToday ? "text-[#C1EB1D]" : "text-[#929894]",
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
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#C1EB1D]/10">
              <Trophy
                size={34}
                strokeWidth={1.8}
                className="text-[#C1EB1D]"
                aria-hidden="true"
              />
            </span>
            <div className="min-w-0">
              <h2 id="achievement-title" className="text-lg font-bold">
                ¡Moto al día!
              </h2>
              <p className="mt-1 text-sm text-[#929894]">
                0 mantenimientos vencidos
              </p>
            </div>
          </GlassCard>
        </section>

        <SettingsGroup title="Cuenta">
          <SettingsRow icon={User} title="Editar nombre" />
          <SettingsRow icon={Mail} title="Cambiar correo" />
          <SettingsRow icon={Lock} title="Cambiar contraseña" />
        </SettingsGroup>

        <SettingsGroup title="Notificaciones">
          <SettingsRow
            icon={Bell}
            title="Notificaciones"
            trailing={
              <Toggle
                label="Activar notificaciones"
                checked={notifications}
                onCheckedChange={setNotifications}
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
          <SettingsRow icon={Download} title="Exportar datos" />
          <SettingsRow icon={Trash2} title="Borrar cuenta" danger />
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
    </>
  );
}
