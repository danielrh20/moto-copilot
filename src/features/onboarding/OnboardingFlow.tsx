"use client";

import {
  ArrowRight,
  BellRing,
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  Home,
  Mail,
  MapPin,
  MessageCircle,
  Route,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BigInput } from "@/components/ui/BigInput";
import { Toggle } from "@/components/ui/Toggle";
import { createMoto } from "@/features/motorcycles/actions";
import {
  deriveUsoFromDias,
  formatOnboardingDate,
  getOnboardingDraftSnapshot,
  getServerOnboardingDraftSnapshot,
  saveOnboardingDraft,
  subscribeOnboardingDraft,
  type DiasSemana,
  type GuardaEn,
  type OnboardingChannel,
  type OnboardingDraft,
  type OnboardingStep,
  type TipoRecorrido,
} from "./onboardingDraft";
import { logSupabaseError } from "@/lib/supabase/logError";
import { cn } from "@/lib/utils/cn";
import { isValidIsoDate, parseNonNegativeInteger } from "@/lib/validation/input";

const TOTAL_STEPS = 4;
const cardClassName = "rounded-2xl border border-white/5 bg-[#1C1C1F]";

interface ChannelOption {
  readonly id: OnboardingChannel;
  readonly label: string;
  readonly icon: LucideIcon;
}

const CHANNEL_OPTIONS: readonly ChannelOption[] = [
  { id: "correo", label: "Correo", icon: Mail },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { id: "notificaciones", label: "Notificaciones", icon: BellRing },
];

const RECORRIDO_OPTIONS: readonly { id: TipoRecorrido; label: string; icon: LucideIcon }[] = [
  { id: "ciudad", label: "Ciudad", icon: Building2 },
  { id: "carretera", label: "Carretera", icon: Route },
  { id: "mixto", label: "Mixto", icon: MapPin },
];

const GUARDA_OPTIONS: readonly { id: GuardaEn; label: string; icon: LucideIcon }[] = [
  { id: "garaje", label: "Garaje", icon: Home },
  { id: "intemperie", label: "A la intemperie", icon: CalendarDays },
];

const DIAS_OPTIONS: readonly { id: DiasSemana; label: string }[] = [
  { id: "1-2", label: "1-2 días" },
  { id: "3-4", label: "3-4 días" },
  { id: "5-7", label: "5-7 días" },
];

function validateMotoStep(marca: string, modelo: string, anio: string, kmActual: string, placa: string): string | null {
  if (marca.trim() === "" || modelo.trim() === "") return "Marca y modelo son obligatorios";
  if (anio.trim() !== "") {
    const y = Number(anio);
    if (!Number.isInteger(y) || y < 1900 || y > 2100) return "El año no es válido";
  }
  if (parseNonNegativeInteger(kmActual) === null) return "Ingresa el kilometraje actual";
  const p = placa.trim();
  if (p !== "" && !/^[A-Za-z0-9-]{4,10}$/.test(p)) return "La placa no es válida";
  return null;
}

function validateDocumentsStep(soatExpira: string, tecnoExpira: string): string | null {
  if (soatExpira !== "" && !isValidIsoDate(soatExpira)) return "La fecha del SOAT no es válida";
  if (tecnoExpira !== "" && !isValidIsoDate(tecnoExpira)) return "La fecha de la tecnomecánica no es válida";
  return null;
}

function validateUsoStep(d: OnboardingDraft): string | null {
  const kmDia = parseNonNegativeInteger(d.kmPromedioDia);
  if (kmDia === null || kmDia <= 0 || kmDia > 2000) return "Ingresa cuántos km recorres al día";
  if (d.tipoRecorrido === null) return "Selecciona tu tipo de recorrido";
  if (d.guardaEn === null) return "Selecciona dónde guardas tu moto";
  if (d.diasSemana === null) return "Selecciona cuántos días usas la moto";
  return null;
}

function StepProgress({ step, showBack, onBack, onSkip, skipDisabled = false }: { readonly step: OnboardingStep; readonly showBack: boolean; readonly onBack: () => void; readonly onSkip: () => void; readonly skipDisabled?: boolean; }) {
  const current = Math.min(step, TOTAL_STEPS);
  return (
    <div className="flex items-center gap-3">
      {showBack ? (
        <button type="button" onClick={onBack} aria-label="Volver al paso anterior" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#1C1C1F] text-[#F9F9F9] transition-[transform,background-color] duration-150 ease-out hover:bg-[#232327] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100">
          <ChevronLeft size={20} strokeWidth={2.2} aria-hidden="true" />
        </button>
      ) : <span aria-hidden="true" className="h-10 w-10 shrink-0" />}
      <div role="progressbar" aria-label="Progreso del onboarding" aria-valuemin={1} aria-valuemax={TOTAL_STEPS} aria-valuenow={current} aria-valuetext={`Paso ${current} de ${TOTAL_STEPS}`} className="grid flex-1 grid-cols-4 gap-2">
        {[1, 2, 3, 4].map((segment) => (
          <div key={segment} className={cn("h-1.5 rounded-full transition-colors duration-300 motion-reduce:transition-none", segment <= current ? "bg-[#C1EB1D]" : "bg-[#2A2A2E]")} />
        ))}
      </div>
      <button type="button" onClick={onSkip} disabled={skipDisabled} className="shrink-0 text-sm font-medium text-[#A3A3A3] transition-[color,opacity] duration-150 ease-out hover:text-[#F9F9F9] active:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none">Omitir</button>
    </div>
  );
}

function ContinueButton({ onClick, disabled = false, label = "Continuar" }: { readonly onClick: () => void; readonly disabled?: boolean; readonly label?: string; }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="ml-auto inline-flex items-center gap-2 py-2 text-sm font-semibold text-[#F9F9F9] transition-[transform,color] duration-150 ease-out hover:text-[#C1EB1D] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none motion-reduce:active:scale-100">
      {label}
      <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
    </button>
  );
}

function SelectCard({ selected, onClick, children, ariaLabel }: { readonly selected: boolean; readonly onClick: () => void; readonly children: React.ReactNode; readonly ariaLabel: string; }) {
  const reduced = useReducedMotion() === true;
  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      aria-label={ariaLabel}
      onClick={onClick}
      whileTap={reduced ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className={cn(
        "w-full rounded-2xl border p-4 text-left transition-[background-color,border-color,color] duration-150 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none",
        selected ? "border-[#C1EB1D] bg-[#C1EB1D]/10 text-[#F9F9F9]" : "border-white/10 bg-[#1C1C1F] text-[#F9F9F9] hover:bg-[#232327]",
      )}
    >
      {children}
    </motion.button>
  );
}

export interface OnboardingFlowProps {
  readonly isAuthenticated: boolean;
}

export function OnboardingFlow({ isAuthenticated }: OnboardingFlowProps) {
  const router = useRouter();
  const reduced = useReducedMotion() === true;
  const draft = useSyncExternalStore(subscribeOnboardingDraft, getOnboardingDraftSnapshot, getServerOnboardingDraftSnapshot);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [planReady, setPlanReady] = useState(false);
  const autoAdvanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (autoAdvanceTimer.current !== null) clearTimeout(autoAdvanceTimer.current); }, []);

  function clearAutoAdvance() {
    if (autoAdvanceTimer.current !== null) { clearTimeout(autoAdvanceTimer.current); autoAdvanceTimer.current = null; }
  }

  function scheduleAdvance(from: OnboardingStep, to: OnboardingStep, delay: number) {
    clearAutoAdvance();
    autoAdvanceTimer.current = setTimeout(() => {
      const current = getOnboardingDraftSnapshot();
      if (current.step !== from) return;
      saveOnboardingDraft({ ...current, step: to });
      autoAdvanceTimer.current = null;
    }, delay);
  }

  function maybeScheduleAutoAdvance(next: OnboardingDraft) {
    if (next.step === 1 && validateMotoStep(next.marca, next.modelo, next.anio, next.kmActual, next.placa) === null) {
      scheduleAdvance(1, 2, 1100);
      return;
    }
    if (next.step === 2 && next.soatExpira !== "" && next.tecnoExpira !== "" && validateDocumentsStep(next.soatExpira, next.tecnoExpira) === null) {
      scheduleAdvance(2, 3, 500);
      return;
    }
    clearAutoAdvance();
  }

  function update<K extends keyof OnboardingDraft>(key: K, value: OnboardingDraft[K]) {
    const next = { ...getOnboardingDraftSnapshot(), [key]: value };
    // keep uso in sync with diasSemana
    const normalized = key === "diasSemana" ? { ...next, uso: deriveUsoFromDias(next.diasSemana) } : next;
    saveOnboardingDraft(normalized);
    setError(null);
    maybeScheduleAutoAdvance(normalized);
  }

  function goTo(step: OnboardingStep) {
    clearAutoAdvance();
    setError(null);
    saveOnboardingDraft({ ...getOnboardingDraftSnapshot(), step });
  }

  function handleMotoContinue() {
    const c = getOnboardingDraftSnapshot();
    const err = validateMotoStep(c.marca, c.modelo, c.anio, c.kmActual, c.placa);
    if (err !== null) { setError(err); return; }
    goTo(2);
  }

  function handleDocumentsContinue() {
    const c = getOnboardingDraftSnapshot();
    const err = validateDocumentsStep(c.soatExpira, c.tecnoExpira);
    if (err !== null) { setError(err); return; }
    goTo(3);
  }

  function handleUsoContinue() {
    const c = getOnboardingDraftSnapshot();
    const err = validateUsoStep(c);
    if (err !== null) { setError(err); return; }
    goTo(4);
  }

  function handleBack() {
    const c = getOnboardingDraftSnapshot();
    setPlanReady(false);
    if (c.step === 2) goTo(1);
    else if (c.step === 3) goTo(2);
    else if (c.step === 4) goTo(3);
  }

  function buildMotoInput(current: OnboardingDraft) {
    const km = parseNonNegativeInteger(current.kmActual);
    const kmDia = parseNonNegativeInteger(current.kmPromedioDia);
    const uso = current.uso ?? deriveUsoFromDias(current.diasSemana);
    if (uso === null || km === null) return null;
    return {
      marca: current.marca.trim(),
      modelo: current.modelo.trim(),
      anio: current.anio.trim() === "" ? null : Number(current.anio),
      placa: current.placa.trim() === "" ? null : current.placa.trim().toUpperCase(),
      kmActual: km,
      uso,
      soatExpira: current.soatExpira === "" ? null : current.soatExpira,
      tecnoExpira: current.tecnoExpira === "" ? null : current.tecnoExpira,
      kmPromedioDia: kmDia,
      tipoRecorrido: current.tipoRecorrido,
      guardaEn: current.guardaEn,
      diasSemana: current.diasSemana,
    };
  }

  async function handleFinish() {
    if (pending) return;
    clearAutoAdvance();
    if (!isAuthenticated) { router.replace("/login"); return; }
    const current = getOnboardingDraftSnapshot();
    const motoError = validateMotoStep(current.marca, current.modelo, current.anio, current.kmActual, current.placa);
    if (motoError !== null) { setError(motoError); return; }
    const docsError = validateDocumentsStep(current.soatExpira, current.tecnoExpira);
    if (docsError !== null) { setError(docsError); return; }
    const usoError = validateUsoStep(current);
    if (usoError !== null) { setError(usoError); return; }
    const input = buildMotoInput(current);
    if (input === null) { setError("Revisa los datos de tu moto"); return; }
    setPending(true);
    setError(null);
    try {
      const result = await createMoto(input);
      if (result.error !== null) { setError(result.error); setPending(false); return; }
      router.replace("/home");
      router.refresh();
    } catch (cause: unknown) {
      logSupabaseError("onboarding.finish", cause);
      setError("No se pudo completar el registro");
      setPending(false);
    }
  }

  async function handleSkip() {
    if (pending) return;
    clearAutoAdvance();
    if (!isAuthenticated) { router.replace("/login"); return; }
    const current = getOnboardingDraftSnapshot();
    setPending(true);
    setError(null);
    try {
      const input = buildMotoInput(current);
      if (input !== null) {
        const result = await createMoto(input);
        if (result.error !== null) logSupabaseError("onboarding.skip", new Error(result.error));
      }
    } catch (cause: unknown) {
      logSupabaseError("onboarding.skip", cause);
    }
    router.replace("/home");
    router.refresh();
  }

  const summarySoat = formatOnboardingDate(draft.soatExpira, "Sin fecha");
  const summaryTecno = formatOnboardingDate(draft.tecnoExpira, "Sin fecha");

  return (
    <div className="flex min-h-[calc(100dvh-3rem)] flex-col gap-6">
      <StepProgress step={draft.step} showBack={!planReady && draft.step > 1} onBack={handleBack} onSkip={() => void handleSkip()} skipDisabled={pending} />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={planReady ? "plan" : draft.step}
          className="flex-1"
          initial={reduced ? { opacity: 0 } : { opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, x: -12 }}
          transition={reduced ? { duration: 0.12 } : { duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
        >
          {planReady ? (
            <div className="flex flex-col items-center pt-4 text-center">
              <div className="grid h-24 w-24 place-items-center rounded-full bg-[#C1EB1D] text-[#131313] shadow-[0_0_60px_rgba(193,235,29,0.25)]">
                <Check size={46} strokeWidth={2.8} aria-hidden="true" />
              </div>
              <h2 className="mt-8 text-[2rem] font-bold tracking-[-0.02em] text-[#F9F9F9]">Tu plan está listo</h2>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#A3A3A3]">Te avisaremos antes de que venzan tus documentos y mantenimientos.</p>
              <dl className={cn("mt-8 w-full space-y-4 p-5 text-left", cardClassName)}>
                <div className="flex items-center justify-between gap-4"><dt className="text-sm text-[#A3A3A3]">SOAT vence el</dt><dd className="text-base font-bold text-[#F9F9F9]">{summarySoat}</dd></div>
                <div className="h-px bg-white/5" />
                <div className="flex items-center justify-between gap-4"><dt className="text-sm text-[#A3A3A3]">Tecnomecánica vence el</dt><dd className="text-base font-bold text-[#F9F9F9]">{summaryTecno}</dd></div>
                <div className="h-px bg-white/5" />
                <div className="flex items-center justify-between gap-4"><dt className="text-sm text-[#A3A3A3]">Avisos activos</dt><dd className="text-base font-bold text-[#F9F9F9]">{[draft.correo, draft.whatsapp, draft.notificaciones].filter(Boolean).length}</dd></div>
              </dl>
              <button type="button" onClick={() => void handleFinish()} disabled={pending} className="mt-8 flex min-h-14 w-full items-center justify-center rounded-full bg-[#C1EB1D] px-6 text-lg font-bold text-[#131313] transition-[transform,filter] hover:brightness-105 active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100">
                {pending ? "Guardando..." : "Ir a mi Home"}
              </button>
              <button type="button" onClick={() => setPlanReady(false)} disabled={pending} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[#A3A3A3] transition-[color,opacity] duration-150 ease-out hover:text-[#F9F9F9] active:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none">
                <ChevronLeft size={16} strokeWidth={2.2} aria-hidden="true" />Editar avisos
              </button>
            </div>
          ) : (
            <>
              {draft.step === 1 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-3xl font-bold tracking-[-0.02em] text-[#F9F9F9]">Tu moto</h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#A3A3A3]">Cuéntanos los datos básicos para empezar.</p>
                  </div>
                  <div className="space-y-3">
                    <div className={cn("p-5", cardClassName)}>
                      <BigInput label="Marca" type="text" autoComplete="off" value={draft.marca} onChange={(e) => update("marca", e.target.value)} className="text-3xl" />
                    </div>
                    <div className={cn("p-5", cardClassName)}>
                      <BigInput label="Modelo" type="text" autoComplete="off" value={draft.modelo} onChange={(e) => update("modelo", e.target.value)} className="text-3xl" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className={cn("p-5", cardClassName)}>
                        <BigInput label="Año" type="number" placeholder="2024" value={draft.anio} onChange={(e) => update("anio", e.target.value)} className="text-3xl" />
                      </div>
                      <div className={cn("p-5", cardClassName)}>
                        <BigInput label="Km" type="number" placeholder="0" value={draft.kmActual} onChange={(e) => update("kmActual", e.target.value)} className="text-3xl" />
                      </div>
                    </div>
                    <div className={cn("p-5", cardClassName)}>
                      <BigInput label="Placa" type="text" autoComplete="off" value={draft.placa} onChange={(e) => update("placa", e.target.value.toUpperCase())} className="text-3xl uppercase tracking-[0.08em]" placeholder="ABC12D" />
                      {draft.placa.trim().length >= 4 && (
                        <p className="mt-3 text-center text-xs text-[#A3A3A3]">
                          Con tu placa podremos consultar tus datos del RUNT próximamente.
                        </p>
                      )}
                    </div>
                  </div>
                  <ContinueButton onClick={handleMotoContinue} />
                </div>
              )}

              {draft.step === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-3xl font-bold tracking-[-0.02em] text-[#F9F9F9]">Tus documentos</h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#A3A3A3]">Te avisaremos antes de que venzan.</p>
                  </div>
                  <div className="space-y-3">
                    <label className="relative flex items-center justify-between gap-4 overflow-hidden rounded-2xl bg-[#C1EB1D] p-5 text-[#131313] transition-transform duration-150 ease-out active:scale-[0.99] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100">
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-[#131313]/70">SOAT vence el</span>
                        <span className="mt-1 block text-2xl font-bold">{summarySoat}</span>
                      </span>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#131313] text-[#C1EB1D]">
                        <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
                      </span>
                      <input type="date" aria-label="Fecha de vencimiento del SOAT" value={draft.soatExpira} onChange={(e) => update("soatExpira", e.target.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                    </label>
                    <label className="relative flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-white/10 bg-[#1C1C1F] p-5 text-[#F9F9F9] transition-transform duration-150 ease-out active:scale-[0.99] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100">
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-[#A3A3A3]">Tecnomecánica vence el</span>
                        <span className="mt-1 block text-2xl font-bold">{summaryTecno}</span>
                      </span>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#C1EB1D] text-[#131313]">
                        <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
                      </span>
                      <input type="date" aria-label="Fecha de vencimiento de la tecnomecánica" value={draft.tecnoExpira} onChange={(e) => update("tecnoExpira", e.target.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                    </label>
                  </div>
                  <ContinueButton onClick={handleDocumentsContinue} />
                </div>
              )}

              {draft.step === 3 && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-3xl font-bold tracking-[-0.02em] text-[#F9F9F9]">Tu uso real</h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#A3A3A3]">Con esto ajustamos el mantenimiento a tu rutina.</p>
                  </div>

                  <div className={cn("p-5", cardClassName)}>
                    <BigInput
                      label="¿Cuántos km recorres en un día promedio?"
                      type="number"
                      inputMode="numeric"
                      placeholder="25"
                      value={draft.kmPromedioDia}
                      onChange={(e) => update("kmPromedioDia", e.target.value)}
                      className="text-4xl"
                    />
                    <p className="mt-2 text-center text-xs text-[#A3A3A3]">km por día</p>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-[#F9F9F9]">¿Cuál es tu tipo de recorrido principal?</p>
                    <div className="grid grid-cols-3 gap-2">
                      {RECORRIDO_OPTIONS.map((opt) => {
                        const Icon = opt.icon;
                        const selected = draft.tipoRecorrido === opt.id;
                        return (
                          <SelectCard key={opt.id} selected={selected} onClick={() => update("tipoRecorrido", opt.id)} ariaLabel={opt.label}>
                            <div className="flex flex-col items-center gap-2 text-center">
                              <span className={cn("grid h-10 w-10 place-items-center rounded-full", selected ? "bg-[#C1EB1D] text-[#131313]" : "bg-white/5 text-[#A3A3A3]")}>
                                <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                              </span>
                              <span className={cn("text-sm font-semibold", selected ? "text-[#C1EB1D]" : "text-[#F9F9F9]")}>{opt.label}</span>
                            </div>
                          </SelectCard>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-[#F9F9F9]">¿Dónde guardas tu moto?</p>
                    <div className="grid grid-cols-2 gap-2">
                      {GUARDA_OPTIONS.map((opt) => {
                        const Icon = opt.icon;
                        const selected = draft.guardaEn === opt.id;
                        return (
                          <SelectCard key={opt.id} selected={selected} onClick={() => update("guardaEn", opt.id)} ariaLabel={opt.label}>
                            <div className="flex items-center gap-3">
                              <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full", selected ? "bg-[#C1EB1D] text-[#131313]" : "bg-white/5 text-[#A3A3A3]")}>
                                <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                              </span>
                              <span className={cn("text-sm font-semibold", selected ? "text-[#C1EB1D]" : "text-[#F9F9F9]")}>{opt.label}</span>
                            </div>
                          </SelectCard>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-[#F9F9F9]">¿Cuántos días a la semana usas la moto?</p>
                    <div className="grid grid-cols-3 gap-2">
                      {DIAS_OPTIONS.map((opt) => {
                        const selected = draft.diasSemana === opt.id;
                        return (
                          <SelectCard key={opt.id} selected={selected} onClick={() => update("diasSemana", opt.id)} ariaLabel={`${opt.label} por semana`}>
                            <div className="text-center">
                              <span className={cn("block text-lg font-bold", selected ? "text-[#C1EB1D]" : "text-[#F9F9F9]")}>{opt.id}</span>
                              <span className="mt-0.5 block text-[11px] text-[#A3A3A3]">días/sem</span>
                            </div>
                          </SelectCard>
                        );
                      })}
                    </div>
                  </div>

                  <ContinueButton onClick={handleUsoContinue} />
                </div>
              )}

              {draft.step === 4 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-3xl font-bold tracking-[-0.02em] text-[#F9F9F9]">¿Cómo te avisamos?</h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#A3A3A3]">Elige los canales para recibir tus recordatorios.</p>
                  </div>
                  <div className="space-y-3" role="group" aria-label="Canales de aviso">
                    {CHANNEL_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      return (
                        <div key={option.id} className={cn("flex items-center gap-4 p-4", cardClassName)}>
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/5 text-[#C1EB1D]">
                            <Icon size={21} strokeWidth={1.9} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1 text-base font-bold text-[#F9F9F9]">{option.label}</span>
                          <Toggle label={`Activar avisos por ${option.label}`} checked={draft[option.id]} onCheckedChange={(checked) => update(option.id, checked)} />
                        </div>
                      );
                    })}
                  </div>
                  <button type="button" onClick={() => { clearAutoAdvance(); setError(null); setPlanReady(true); }} className="mt-2 flex min-h-14 w-full items-center justify-center rounded-full bg-[#C1EB1D] px-6 text-lg font-bold text-[#131313] transition-[transform,filter] hover:brightness-105 active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100">
                    Armar plan
                  </button>
                </div>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {error !== null && <p role="alert" className="text-center text-sm text-[#FF5D5D]">{error}</p>}
    </div>
  );
}
