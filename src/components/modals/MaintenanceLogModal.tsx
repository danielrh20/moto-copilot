"use client";

import { Camera, Check, ChevronDown, ChevronRight } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { ModalShell } from "@/components/modals/ModalShell";
import {
  getMaintenanceLogTitle,
  getMaintenanceMeta,
} from "@/features/dashboard/maintenanceMeta";
import { createMaintenanceLog } from "@/features/maintenance/actions";
import { MAINTENANCE_TYPE_IDS } from "@/features/motorcycles/maintenanceTypes";
import { CACHE_KEYS, revalidateCache } from "@/hooks/cacheKeys";
import { useMaintenances } from "@/hooks/useMaintenances";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import { isValidIsoDate } from "@/lib/validation/input";
import type { MutationField } from "@/lib/forms/mutationResult";

const NUMBER_FORMAT = new Intl.NumberFormat("es-CO");
const SHORT_DATE = new Intl.DateTimeFormat("es-CO", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(iso: string): string {
  if (!isValidIsoDate(iso)) {
    return "Selecciona";
  }

  const parts = SHORT_DATE.formatToParts(new Date(`${iso}T00:00:00Z`));
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  const month = (parts.find((part) => part.type === "month")?.value ?? "").replace(
    ".",
    "",
  );
  const year = parts.find((part) => part.type === "year")?.value ?? "";

  return `${day} ${month} ${year}`;
}

function formatNumeric(value: string): string {
  if (value === "") {
    return "";
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? NUMBER_FORMAT.format(parsed) : value;
}

export interface MaintenanceLogModalProps {
  readonly currentKm: number;
  readonly defaultDate: string;
  readonly initialTipo?: string;
  readonly onClose: () => void;
  readonly onSuccess: () => void;
}

export function MaintenanceLogModal({
  currentKm,
  defaultDate,
  initialTipo = "aceite",
  onClose,
  onSuccess,
}: MaintenanceLogModalProps) {
  const maintenancesState = useMaintenances();
  const [tipo, setTipo] = useState<string>(
    MAINTENANCE_TYPE_IDS.some((id) => id === initialTipo)
      ? initialTipo
      : "aceite",
  );
  const [fecha, setFecha] = useState(defaultDate);
  const [km, setKm] = useState("");
  const [costo, setCosto] = useState("");
  const [notas, setNotas] = useState("");

  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [fotoUrl, setFotoUrl] = useState<string | null>(null);

  const [field, setField] = useState<MutationField | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setFile(selected);
    setUploading(true);
    setError(null);

    try {
      const supabase = createClient();
      const fileExt = selected.name.split(".").pop();
      const fileName = `${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("facturas")
        .upload(fileName, selected);

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("facturas").getPublicUrl(fileName);

      setFotoUrl(publicUrl);
    } catch {
      setError("Error al subir la foto. Intenta de nuevo.");
      setFile(null);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving || uploading) {
      return;
    }

    setSaving(true);
    setError(null);
    setField(null);

    const result = await createMaintenanceLog({
      tipo,
      fecha,
      km,
      costo,
      notas,
      foto_url: fotoUrl,
    });

    if (result.ok) {
      revalidateCache([
        CACHE_KEYS.moto,
        CACHE_KEYS.maintenances,
        CACHE_KEYS.maintenanceLogs,
      ]);
      onSuccess();
      onClose();
      return;
    }

    setField(result.field);
    setError(result.error);
    setSaving(false);
  }

  function errorFor(target: MutationField): string | undefined {
    return field === target ? (error ?? undefined) : undefined;
  }

  function handleClose() {
    if (!saving && !uploading) {
      onClose();
    }
  }

  const { Icon } = getMaintenanceMeta(tipo);
  const logTitle = getMaintenanceLogTitle(tipo);
  const maintenance = (maintenancesState.data ?? []).find(
    (item) => item.tipo === tipo,
  );
  const intervalKm = maintenance?.intervalo_km ?? null;
  const baseKm = km === "" ? currentKm : Number(km);
  const nextKm =
    intervalKm !== null && intervalKm > 0 && Number.isFinite(baseKm)
      ? baseKm + intervalKm
      : null;

  return (
    <ModalShell
      title="Registrar"
      titleId="maintenance-log-title"
      onClose={handleClose}
      onBack={handleClose}
    >
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <div className="relative">
            <div className="flex items-center gap-3 rounded-3xl bg-[#C1EB1D] p-4 text-[#131313] transition-shadow focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#C1EB1D]">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#131313] text-[#C1EB1D]">
                <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 truncate text-[17px] font-bold">
                {logTitle}
              </span>
              <ChevronDown
                size={20}
                strokeWidth={2}
                aria-hidden="true"
                className="shrink-0"
              />
            </div>
            <select
              aria-label="Tipo de mantenimiento"
              value={tipo}
              onChange={(event) => setTipo(event.target.value)}
              disabled={saving || uploading}
              className="absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-3xl opacity-0 [color-scheme:dark] disabled:cursor-not-allowed"
            >
              {MAINTENANCE_TYPE_IDS.map((id) => (
                <option key={id} value={id}>
                  {getMaintenanceLogTitle(id)}
                </option>
              ))}
            </select>
          </div>
          {errorFor("tipo") !== undefined && (
            <p role="alert" className="mt-2 text-xs text-[#FF5D5D]">
              {errorFor("tipo")}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="relative rounded-3xl border border-white/5 bg-[#1C1C1F] p-4 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#C1EB1D]">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A3A3A3]">
              Fecha
            </p>
            <p className="mt-2 text-[15px] font-bold text-[#F9F9F9]">
              {formatDate(fecha)}
            </p>
            <input
              type="date"
              aria-label="Fecha"
              value={fecha}
              onChange={(event) => setFecha(event.target.value)}
              disabled={saving || uploading}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0 [color-scheme:dark] disabled:cursor-not-allowed"
            />
            {errorFor("fecha") !== undefined && (
              <p role="alert" className="mt-2 text-xs text-[#FF5D5D]">
                {errorFor("fecha")}
              </p>
            )}
          </div>

          <div className="rounded-3xl border border-white/5 bg-[#1C1C1F] p-4">
            <label
              htmlFor="maintenance-log-km"
              className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A3A3A3]"
            >
              Kilometraje
            </label>
            <div className="mt-2 flex items-baseline gap-1">
              <input
                id="maintenance-log-km"
                type="text"
                inputMode="numeric"
                value={formatNumeric(km)}
                onChange={(event) =>
                  setKm(event.target.value.replace(/\D/g, ""))
                }
                placeholder={NUMBER_FORMAT.format(currentKm)}
                disabled={saving || uploading}
                className="w-full min-w-0 border-0 bg-transparent text-[15px] font-bold text-[#F9F9F9] outline-none placeholder:text-[#A3A3A3] disabled:opacity-50"
              />
              <span className="text-[11px] font-medium text-[#A3A3A3]">km</span>
            </div>
            {errorFor("km") !== undefined && (
              <p role="alert" className="mt-2 text-xs text-[#FF5D5D]">
                {errorFor("km")}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-[#C1EB1D] bg-[#1C1C1F] p-4">
          <label
            htmlFor="maintenance-log-cost"
            className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A3A3A3]"
          >
            Costo
          </label>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-[15px] font-bold text-[#C1EB1D]">$</span>
            <input
              id="maintenance-log-cost"
              type="text"
              inputMode="numeric"
              value={formatNumeric(costo)}
              onChange={(event) =>
                setCosto(event.target.value.replace(/\D/g, ""))
              }
              placeholder="58.000"
              disabled={saving || uploading}
              className="w-full min-w-0 border-0 bg-transparent text-[15px] font-bold text-[#F9F9F9] outline-none placeholder:text-[#A3A3A3] disabled:opacity-50"
            />
          </div>
          {errorFor("costo") !== undefined && (
            <p role="alert" className="mt-2 text-xs text-[#FF5D5D]">
              {errorFor("costo")}
            </p>
          )}
        </div>

        <div className="rounded-3xl border border-white/5 bg-[#1C1C1F] p-4">
          <label
            htmlFor="maintenance-log-note"
            className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A3A3A3]"
          >
            Nota
          </label>
          <input
            id="maintenance-log-note"
            type="text"
            value={notas}
            onChange={(event) => setNotas(event.target.value)}
            maxLength={500}
            placeholder="Aceite 10W-40"
            disabled={saving || uploading}
            className="mt-2 w-full border-0 bg-transparent text-[15px] font-semibold text-[#F9F9F9] outline-none placeholder:text-[#A3A3A3] disabled:opacity-50"
          />
          {errorFor("notas") !== undefined && (
            <p role="alert" className="mt-2 text-xs text-[#FF5D5D]">
              {errorFor("notas")}
            </p>
          )}
        </div>

        <div>
          <label
            className={cn(
              "flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-3xl border border-white/10 bg-[#1C1C1F] px-4 text-[13px] font-semibold text-[#F9F9F9] transition-colors hover:bg-[#232327] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#C1EB1D] motion-reduce:transition-none",
              (saving || uploading) && "pointer-events-none opacity-60",
            )}
          >
            <Camera
              size={18}
              strokeWidth={1.9}
              aria-hidden="true"
              className="shrink-0 text-[#C1EB1D]"
            />
            <span className="truncate">
              {uploading
                ? "Subiendo foto..."
                : fotoUrl !== null
                  ? "Foto lista"
                  : "Adjuntar foto de la factura"}
            </span>
            <span className="shrink-0 text-[11px] font-medium text-[#A3A3A3]">
              (opcional)
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              disabled={saving || uploading}
              className="sr-only"
            />
          </label>
          {file !== null && fotoUrl === null && !uploading && (
            <p className="mt-2 truncate text-center text-[11px] text-[#A3A3A3]">
              {file.name}
            </p>
          )}
        </div>

        <div className="flex items-start gap-3 rounded-3xl border border-white/5 bg-[#1C1C1F] p-4">
          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#C1EB1D]/10 text-[#C1EB1D]">
            <Check size={16} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <p className="text-[12px] leading-relaxed text-[#A3A3A3]">
            Al guardar, el ciclo se reinicia
            {nextKm !== null ? (
              <>
                {" "}
                y el próximo cambio será a los{" "}
                <span className="font-semibold text-[#F9F9F9]">
                  {NUMBER_FORMAT.format(nextKm)} km
                </span>
              </>
            ) : null}
            .
          </p>
        </div>

        {field === "general" && error !== null && (
          <p role="alert" className="text-sm text-[#FF5D5D]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving || uploading}
          className="relative flex min-h-[68px] w-full items-center justify-center rounded-3xl border border-white/5 bg-[#1C1C1F] p-3 transition-colors hover:bg-[#232327] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
        >
          <span className="absolute left-3 grid h-11 w-11 place-items-center rounded-full bg-[#C1EB1D] text-[#131313]">
            <Check size={20} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="text-base font-semibold text-[#F9F9F9]">
            {saving
              ? "Guardando..."
              : uploading
                ? "Espera..."
                : "Desliza para guardar"}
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
      </form>
    </ModalShell>
  );
}
