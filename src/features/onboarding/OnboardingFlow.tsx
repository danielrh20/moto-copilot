"use client";

import {
  BellRing,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BigInput } from "@/components/ui/BigInput";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { Toggle } from "@/components/ui/Toggle";
import { MOTO_USOS, type MotoUso } from "@/domain/motorcycle/uso";
import { createMoto } from "@/features/motorcycles/actions";
import { createClient } from "@/lib/supabase/client";
import { logSupabaseError } from "@/lib/supabase/logError";
import {
  isValidIsoDate,
  parseNonNegativeInteger,
} from "@/lib/validation/input";

const STEP_COUNT = 4;
const USO_ICONS: Readonly<Record<MotoUso, LucideIcon>> = {
  diario: CalendarCheck,
  fines_de_semana: CalendarDays,
  ocasional: CalendarClock,
};

type Step = 1 | 2 | 3 | 4;
type AuthMode = "register" | "login";

export interface OnboardingFlowProps {
  readonly isAuthenticated: boolean;
}

function validateMotoStep(
  marca: string,
  modelo: string,
  anio: string,
  kmActual: string,
): string | null {
  if (marca.trim() === "" || modelo.trim() === "") {
    return "Marca y modelo son obligatorios";
  }

  if (anio.trim() !== "") {
    const parsedYear = Number(anio);

    if (
      !Number.isInteger(parsedYear) ||
      parsedYear < 1900 ||
      parsedYear > 2100
    ) {
      return "El año no es válido";
    }
  }

  if (parseNonNegativeInteger(kmActual) === null) {
    return "Ingresa el kilometraje actual";
  }

  return null;
}

function validateDocumentsStep(
  soatExpira: string,
  tecnoExpira: string,
): string | null {
  if (soatExpira !== "" && !isValidIsoDate(soatExpira)) {
    return "La fecha del SOAT no es válida";
  }

  if (tecnoExpira !== "" && !isValidIsoDate(tecnoExpira)) {
    return "La fecha de la tecnomecánica no es válida";
  }

  return null;
}

export function OnboardingFlow({ isAuthenticated }: OnboardingFlowProps) {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [anio, setAnio] = useState("");
  const [kmActual, setKmActual] = useState("");
  const [soatExpira, setSoatExpira] = useState("");
  const [tecnoExpira, setTecnoExpira] = useState("");
  const [uso, setUso] = useState<MotoUso | null>(null);
  const [notifications, setNotifications] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState<AuthMode>("register");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function validateCurrentStep(): string | null {
    if (step === 1) {
      return validateMotoStep(marca, modelo, anio, kmActual);
    }

    if (step === 2) {
      return validateDocumentsStep(soatExpira, tecnoExpira);
    }

    if (step === 3 && uso === null) {
      return "Selecciona cómo usas tu moto";
    }

    return null;
  }

  function handleNext() {
    const validationError = validateCurrentStep();

    if (validationError !== null) {
      setError(validationError);
      return;
    }

    setError(null);
    setStep((current) =>
      current < STEP_COUNT ? ((current + 1) as Step) : current,
    );
  }

  function handleBack() {
    setError(null);
    setStep((current) => (current > 1 ? ((current - 1) as Step) : current));
  }

  function handleNotifications(checked: boolean) {
    setNotifications(checked);

    if (
      checked &&
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      void Notification.requestPermission().catch(() => undefined);
    }
  }

  function buildMotoInput() {
    const km = parseNonNegativeInteger(kmActual);

    if (uso === null || km === null) {
      return null;
    }

    return {
      marca: marca.trim(),
      modelo: modelo.trim(),
      anio: anio.trim() === "" ? null : Number(anio),
      kmActual: km,
      uso,
      soatExpira: soatExpira === "" ? null : soatExpira,
      tecnoExpira: tecnoExpira === "" ? null : tecnoExpira,
    };
  }

  async function saveMotoAndGoHome() {
    const input = buildMotoInput();

    if (input === null) {
      setError("Revisa los datos de tu moto");
      setPending(false);
      return;
    }

    const result = await createMoto(input);

    if (result.error !== null) {
      setError(result.error);
      setPending(false);
      return;
    }

    router.replace("/home");
    router.refresh();
  }

  async function ensureAuthenticated(): Promise<boolean> {
    const normalizedEmail = email.trim();

    if (!normalizedEmail.includes("@")) {
      setError("Introduce un email válido");
      return false;
    }

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return false;
    }

    const supabase = createClient();

    if (authMode === "login") {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (signInError) {
        logSupabaseError("onboarding.signIn", signInError);
        setError("Credenciales inválidas");
        return false;
      }

      return true;
    }

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
    });

    if (signUpError) {
      logSupabaseError("onboarding.signUp", signUpError);
      setError("No se pudo crear la cuenta");
      return false;
    }

    if (data.session === null) {
      setError("Revisa tu email para confirmar la cuenta");
      return false;
    }

    return true;
  }

  async function handleFinish(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();

    if (pending) {
      return;
    }

    const validationError = validateCurrentStep();

    if (validationError !== null) {
      setError(validationError);
      return;
    }

    setPending(true);
    setError(null);

    try {
      if (!isAuthenticated) {
        const ok = await ensureAuthenticated();

        if (!ok) {
          setPending(false);
          return;
        }
      }

      await saveMotoAndGoHome();
    } catch (cause: unknown) {
      logSupabaseError("onboarding.finish", cause);
      setError("No se pudo completar el registro");
      setPending(false);
    }
  }

  const finishLabel = isAuthenticated
    ? pending
      ? "Guardando..."
      : "Finalizar"
    : pending
      ? "Procesando..."
      : authMode === "register"
        ? "Crear cuenta y finalizar"
        : "Entrar y finalizar";

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.18em] text-[#929894]">
          <span>Configura tu moto</span>
          <span className="text-[#C1EB1D]">
            {step}/{STEP_COUNT}
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={STEP_COUNT}
          aria-valuenow={step}
          aria-valuetext={`Paso ${step} de ${STEP_COUNT}`}
          className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full rounded-full bg-[#C1EB1D] shadow-[0_0_12px_#C1EB1D66] transition-[width] duration-300 ease-out motion-reduce:transition-none"
            style={{ width: `${(step / STEP_COUNT) * 100}%` }}
          />
        </div>
      </div>

      {step === 1 && (
        <GlassCard className="p-6">
          <h2 className="text-xl font-bold">Cuéntanos de tu moto</h2>
          <p className="mt-2 text-sm text-[#929894]">
            Estos datos nos ayudan a calcular tus próximos mantenimientos.
          </p>
          <div className="mt-6 space-y-6">
            <BigInput
              label="Marca"
              type="text"
              autoComplete="off"
              value={marca}
              onChange={(event) => setMarca(event.target.value)}
              className="text-2xl"
            />
            <BigInput
              label="Modelo"
              type="text"
              autoComplete="off"
              value={modelo}
              onChange={(event) => setModelo(event.target.value)}
              className="text-2xl"
            />
            <div className="grid grid-cols-2 gap-4">
              <BigInput
                label="Año"
                type="number"
                placeholder="2024"
                value={anio}
                onChange={(event) => setAnio(event.target.value)}
                className="text-2xl"
              />
              <BigInput
                label="Km actual"
                type="number"
                placeholder="0"
                value={kmActual}
                onChange={(event) => setKmActual(event.target.value)}
                className="text-2xl"
              />
            </div>
          </div>
        </GlassCard>
      )}

      {step === 2 && (
        <GlassCard className="p-6">
          <h2 className="text-xl font-bold">Tus documentos</h2>
          <p className="mt-2 text-sm text-[#929894]">
            Registra las fechas de vencimiento para no quedarte sin ellas.
          </p>
          <div className="mt-6 space-y-6">
            <BigInput
              label="SOAT vence"
              type="date"
              value={soatExpira}
              onChange={(event) => setSoatExpira(event.target.value)}
              hint="Opcional · puedes completarlo después"
              className="text-xl [color-scheme:dark]"
            />
            <BigInput
              label="Tecnomecánica vence"
              type="date"
              value={tecnoExpira}
              onChange={(event) => setTecnoExpira(event.target.value)}
              hint="Opcional · puedes completarlo después"
              className="text-xl [color-scheme:dark]"
            />
          </div>
        </GlassCard>
      )}

      {step === 3 && (
        <GlassCard className="p-6">
          <h2 className="text-xl font-bold">¿Cómo usas tu moto?</h2>
          <p className="mt-2 text-sm text-[#929894]">
            Ajustaremos la proyección de tus mantenimientos.
          </p>
          <div className="mt-6 space-y-3" role="group" aria-label="Uso de la moto">
            {MOTO_USOS.map((option) => {
              const Icon = USO_ICONS[option.id];
              const selected = uso === option.id;

              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setUso(option.id);
                    setError(null);
                  }}
                  className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none ${
                    selected
                      ? "border-[#C1EB1D] bg-[#C1EB1D]/10"
                      : "border-white/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
                      selected
                        ? "border-[#C1EB1D]/30 bg-[#C1EB1D]/15 text-[#C1EB1D]"
                        : "border-white/10 bg-white/5 text-[#929894]"
                    }`}
                  >
                    <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold">{option.label}</span>
                    <span className="mt-0.5 block text-xs text-[#929894]">
                      {option.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </GlassCard>
      )}

      {step === 4 && (
        <GlassCard className="p-6">
          <h2 className="text-xl font-bold">
            {isAuthenticated ? "Avisos" : "Crea tu cuenta"}
          </h2>
          <p className="mt-2 text-sm text-[#929894]">
            {isAuthenticated
              ? "Te recordaremos cuándo se acercan tus mantenimientos y documentos."
              : "Guarda tu moto y accede a tu panel desde cualquier dispositivo."}
          </p>

          <div className="mt-6 space-y-6">
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#C1EB1D]/25 bg-[#C1EB1D]/10 text-[#C1EB1D]">
                  <BellRing size={21} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div>
                  <p className="font-bold">Activar notificaciones</p>
                  <p className="text-xs text-[#929894]">
                    Recordatorios antes de cada vencimiento.
                  </p>
                </div>
              </div>
              <Toggle
                label="Activar notificaciones"
                checked={notifications}
                onCheckedChange={handleNotifications}
              />
            </div>

            {!isAuthenticated && (
              <form id="onboarding-auth" onSubmit={handleFinish} className="space-y-5" noValidate>
                <BigInput
                  label="Email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="text-2xl"
                />
                <BigInput
                  label="Contraseña"
                  type="password"
                  autoComplete={authMode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="text-2xl"
                />
                <p className="text-center text-sm text-[#929894]">
                  {authMode === "register" ? "¿Ya tienes cuenta? " : "¿No tienes cuenta? "}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode((mode) => (mode === "register" ? "login" : "register"));
                      setError(null);
                    }}
                    className="font-bold text-[#C1EB1D] underline-offset-4 hover:underline"
                  >
                    {authMode === "register" ? "Inicia sesión" : "Regístrate"}
                  </button>
                </p>
              </form>
            )}
          </div>
        </GlassCard>
      )}

      {error !== null && (
        <p role="alert" className="text-center text-sm text-[#FF5D5D]">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        {step > 1 && (
          <PillButton
            variant="secondary"
            onClick={handleBack}
            disabled={pending}
          >
            Atrás
          </PillButton>
        )}
        {step < STEP_COUNT ? (
          <PillButton onClick={handleNext} className="flex-1">
            Continuar
          </PillButton>
        ) : (
          <PillButton
            type={isAuthenticated ? "button" : "submit"}
            form={isAuthenticated ? undefined : "onboarding-auth"}
            onClick={isAuthenticated ? () => void handleFinish() : undefined}
            disabled={pending}
            className="flex-1"
          >
            {finishLabel}
          </PillButton>
        )}
      </div>
    </div>
  );
}
