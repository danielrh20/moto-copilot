"use client";

import { CalendarDays, ClipboardList, Gauge, Wrench } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Header } from "@/components/layout/Header";
import { EmptyState } from "@/components/ui/EmptyState";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { Reveal } from "@/components/ui/Reveal";
import { MotoIllustration } from "@/components/ui/illustrations/MotoIllustration";
import { MOTO_USOS } from "@/domain/motorcycle/uso";
import { LoginPromptModal } from "@/features/auth/LoginPromptModal";
import {
  formatOnboardingDate,
  getOnboardingDraftSnapshot,
  getServerOnboardingDraftSnapshot,
  subscribeOnboardingDraft,
  type OnboardingDraft,
} from "@/features/onboarding/onboardingDraft";

const numberFormatter = new Intl.NumberFormat("es-CO");

function motoLabel(draft: OnboardingDraft): string {
  const parts = [draft.marca.trim(), draft.modelo.trim()].filter(
    (value) => value !== "",
  );

  return parts.length > 0 ? parts.join(" ") : "Tu moto";
}

function usoLabel(draft: OnboardingDraft): string {
  if (draft.uso === null) {
    return "Sin definir";
  }

  return MOTO_USOS.find((item) => item.id === draft.uso)?.label ?? "Sin definir";
}

function kmLabel(draft: OnboardingDraft): string | null {
  if (draft.kmActual.trim() === "") {
    return null;
  }

  const km = Number(draft.kmActual);

  return Number.isFinite(km) ? numberFormatter.format(km) : draft.kmActual;
}

export function GuestDashboard() {
  const draft = useSyncExternalStore(
    subscribeOnboardingDraft,
    getOnboardingDraftSnapshot,
    getServerOnboardingDraftSnapshot,
  );
  const [promptOpen, setPromptOpen] = useState(false);
  const requireAuth = () => setPromptOpen(true);

  const hasLocalMoto =
    draft.marca.trim() !== "" || draft.modelo.trim() !== "";
  const km = kmLabel(draft);

  return (
    <>
      <Header title="Hola, motociclista" showBell />
      <div className="space-y-8">
        <Reveal>
          <GlassCard className="overflow-hidden p-6 text-center">
            <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-[#A3A3A3]">
              Tu moto
            </p>
            <p className="mt-2 text-[28px] font-bold text-[#F5F5F5]">
              {motoLabel(draft)}
            </p>
            <div className="mx-auto mt-4 max-w-[260px]">
              <MotoIllustration color="#C1EB1D" className="h-auto w-full" />
            </div>

            {hasLocalMoto ? (
              <div className="mx-auto mt-5 max-w-sm space-y-3 text-left">
                <div className="flex flex-wrap justify-center gap-2">
                  {draft.anio.trim() !== "" && (
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-[#F5F5F5]">
                      {draft.anio}
                    </span>
                  )}
                  {km !== null && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-[#F5F5F5]">
                      <Gauge size={13} strokeWidth={1.8} aria-hidden="true" />
                      {km} km
                    </span>
                  )}
                </div>
                <dl className="space-y-2 rounded-2xl border border-white/10 bg-black/20 p-4 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-[#A3A3A3]">
                      <CalendarDays size={15} strokeWidth={1.8} aria-hidden="true" />
                      SOAT
                    </dt>
                    <dd className="font-medium text-[#F5F5F5]">
                      {formatOnboardingDate(draft.soatExpira, "Sin fecha")}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-[#A3A3A3]">
                      <CalendarDays size={15} strokeWidth={1.8} aria-hidden="true" />
                      Tecnomecánica
                    </dt>
                    <dd className="font-medium text-[#F5F5F5]">
                      {formatOnboardingDate(draft.tecnoExpira, "Sin fecha")}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#A3A3A3]">Uso</dt>
                    <dd className="font-medium text-[#F5F5F5]">{usoLabel(draft)}</dd>
                  </div>
                </dl>
                <div className="grid gap-3 sm:grid-cols-2">
                  <PillButton className="gap-2 px-4 text-[13px]" onClick={requireAuth}>
                    <Gauge size={16} strokeWidth={1.8} aria-hidden="true" />
                    Actualizar km
                  </PillButton>
                  <PillButton
                    variant="secondary"
                    className="gap-2 px-4 text-[13px]"
                    onClick={requireAuth}
                  >
                    <Wrench size={16} strokeWidth={1.8} aria-hidden="true" />
                    Registrar mantenimiento
                  </PillButton>
                </div>
              </div>
            ) : (
              <p className="mx-auto mt-3 max-w-xs text-[16px] leading-relaxed text-[#A3A3A3]">
                Empieza a controlar mantenimientos, gastos y documentos en un
                solo lugar.
              </p>
            )}
          </GlassCard>
        </Reveal>

        <Reveal delay={0.1}>
          <EmptyState
            icon={ClipboardList}
            title={
              hasLocalMoto
                ? "Tus mantenimientos aparecerán aquí"
                : "Aún no tienes tu moto registrada"
            }
            description={
              hasLocalMoto
                ? "Inicia sesión para registrar kilómetros, mantenimientos y guardar tu progreso."
                : "Crea tu perfil de moto y te ayudamos a mantenerla al día."
            }
            action={{
              label: hasLocalMoto
                ? "Registrar mantenimiento"
                : "Registrar mi moto",
              onClick: requireAuth,
            }}
          />
        </Reveal>
      </div>
      {promptOpen && <LoginPromptModal onClose={() => setPromptOpen(false)} />}
    </>
  );
}
