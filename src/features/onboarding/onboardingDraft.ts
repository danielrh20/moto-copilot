import { isMotoUso, type MotoUso } from "@/domain/motorcycle/uso";

export const ONBOARDING_STORAGE_KEY = "moto-copilot-onboarding-draft-v2";

const STEP_IDS = [1, 2, 3, 4] as const;
const MONTHS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
] as const;

export type OnboardingStep = (typeof STEP_IDS)[number];
export type OnboardingChannel = "correo" | "whatsapp" | "notificaciones";
export type TipoRecorrido = "ciudad" | "carretera" | "mixto";
export type GuardaEn = "garaje" | "intemperie";
export type DiasSemana = "1-2" | "3-4" | "5-7";

export interface OnboardingDraft {
  readonly step: OnboardingStep;
  readonly marca: string;
  readonly modelo: string;
  readonly anio: string;
  readonly kmActual: string;
  readonly placa: string;
  readonly soatExpira: string;
  readonly tecnoExpira: string;
  readonly uso: MotoUso | null;
  readonly kmPromedioDia: string;
  readonly tipoRecorrido: TipoRecorrido | null;
  readonly guardaEn: GuardaEn | null;
  readonly diasSemana: DiasSemana | null;
  readonly correo: boolean;
  readonly whatsapp: boolean;
  readonly notificaciones: boolean;
}

export const INITIAL_ONBOARDING_DRAFT: OnboardingDraft = {
  step: 1,
  marca: "",
  modelo: "",
  anio: "",
  kmActual: "",
  placa: "",
  soatExpira: "",
  tecnoExpira: "",
  uso: null,
  kmPromedioDia: "",
  tipoRecorrido: null,
  guardaEn: null,
  diasSemana: null,
  correo: true,
  whatsapp: true,
  notificaciones: false,
};

function isOnboardingStep(value: unknown): value is OnboardingStep {
  return typeof value === "number" && STEP_IDS.some((id) => id === value);
}

function isTipoRecorrido(value: unknown): value is TipoRecorrido {
  return value === "ciudad" || value === "carretera" || value === "mixto";
}

function isGuardaEn(value: unknown): value is GuardaEn {
  return value === "garaje" || value === "intemperie";
}

function isDiasSemana(value: unknown): value is DiasSemana {
  return value === "1-2" || value === "3-4" || value === "5-7";
}

export function deriveUsoFromDias(dias: DiasSemana | null): MotoUso | null {
  if (dias === null) return null;
  if (dias === "5-7") return "diario";
  if (dias === "3-4") return "fines_de_semana";
  return "ocasional";
}

export function parseOnboardingDraft(raw: string): OnboardingDraft | null {
  try {
    const value: unknown = JSON.parse(raw);

    if (typeof value !== "object" || value === null) {
      return null;
    }

    const record = value as Record<string, unknown>;
    const step = record.step;
    const uso = record.uso;
    const diasSemana = isDiasSemana(record.diasSemana) ? record.diasSemana : null;

    return {
      step: isOnboardingStep(step) ? step : INITIAL_ONBOARDING_DRAFT.step,
      marca: typeof record.marca === "string" ? record.marca : "",
      modelo: typeof record.modelo === "string" ? record.modelo : "",
      anio: typeof record.anio === "string" ? record.anio : "",
      kmActual: typeof record.kmActual === "string" ? record.kmActual : "",
      placa: typeof record.placa === "string" ? record.placa : "",
      soatExpira:
        typeof record.soatExpira === "string" ? record.soatExpira : "",
      tecnoExpira:
        typeof record.tecnoExpira === "string" ? record.tecnoExpira : "",
      uso: isMotoUso(uso) ? uso : deriveUsoFromDias(diasSemana),
      kmPromedioDia:
        typeof record.kmPromedioDia === "string" ? record.kmPromedioDia : "",
      tipoRecorrido: isTipoRecorrido(record.tipoRecorrido)
        ? record.tipoRecorrido
        : null,
      guardaEn: isGuardaEn(record.guardaEn) ? record.guardaEn : null,
      diasSemana,
      correo: typeof record.correo === "boolean" ? record.correo : true,
      whatsapp: typeof record.whatsapp === "boolean" ? record.whatsapp : true,
      notificaciones:
        typeof record.notificaciones === "boolean"
          ? record.notificaciones
          : false,
    };
  } catch {
    return null;
  }
}

function readStoredDraft(): OnboardingDraft {
  try {
    const raw = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);

    if (raw === null) {
      // migrate v1 if present
      const legacy = window.localStorage.getItem("moto-copilot-onboarding-draft-v1");
      if (legacy !== null) {
        return parseOnboardingDraft(legacy) ?? INITIAL_ONBOARDING_DRAFT;
      }
      return INITIAL_ONBOARDING_DRAFT;
    }

    return parseOnboardingDraft(raw) ?? INITIAL_ONBOARDING_DRAFT;
  } catch {
    return INITIAL_ONBOARDING_DRAFT;
  }
}

let draftSnapshot: OnboardingDraft =
  typeof window === "undefined"
    ? INITIAL_ONBOARDING_DRAFT
    : readStoredDraft();

const draftListeners = new Set<() => void>();

export function subscribeOnboardingDraft(listener: () => void): () => void {
  draftListeners.add(listener);

  return () => {
    draftListeners.delete(listener);
  };
}

export function getOnboardingDraftSnapshot(): OnboardingDraft {
  return draftSnapshot;
}

export function getServerOnboardingDraftSnapshot(): OnboardingDraft {
  return INITIAL_ONBOARDING_DRAFT;
}

export function saveOnboardingDraft(next: OnboardingDraft): void {
  draftSnapshot = next;

  try {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(next));
  } catch {
    draftListeners.forEach((listener) => listener());
    return;
  }

  draftListeners.forEach((listener) => listener());
}

export function formatOnboardingDate(value: string, fallback: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (match === null) {
    return fallback;
  }

  const year = match[1];
  const month = Number(match[2]) - 1;
  const day = match[3];
  const monthLabel = MONTHS[month];

  if (year === undefined || day === undefined || monthLabel === undefined) {
    return fallback;
  }

  return `${day} ${monthLabel} ${year}`;
}
