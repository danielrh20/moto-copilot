"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import { ModalShell } from "@/components/modals/ModalShell";
import { BigInput } from "@/components/ui/BigInput";
import { PillButton } from "@/components/ui/PillButton";
import { getMaintenanceMeta } from "@/features/dashboard/maintenanceMeta";
import { createMaintenanceLog } from "@/features/maintenance/actions";
import { MAINTENANCE_TYPE_IDS } from "@/features/motorcycles/maintenanceTypes";
import type { MutationField } from "@/lib/forms/mutationResult";
import { createClient } from "@/lib/supabase/client"; // Asegúrate de que esta ruta sea la correcta en tu proyecto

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
  const [tipo, setTipo] = useState<string>(
    MAINTENANCE_TYPE_IDS.some((id) => id === initialTipo)
      ? initialTipo
      : "aceite",
  );
  const [fecha, setFecha] = useState(defaultDate);
  const [km, setKm] = useState("");
  const [costo, setCosto] = useState("");
  const [notas, setNotas] = useState("");
  
  // Estados para la foto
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
      const fileExt = selected.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('facturas')
        .upload(fileName, selected);
        
      if (uploadError) {
        throw new Error(uploadError.message);
      }
      
      const { data: { publicUrl } } = supabase.storage
        .from('facturas')
        .getPublicUrl(fileName);
        
      setFotoUrl(publicUrl);
    } catch (err) {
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
      foto_url: fotoUrl, // Pasamos la URL de la foto
    });

    if (result.ok) {
      onSuccess();
      onClose();
      return;
    }

    setField(result.field);
    setError(result.error);
    setSaving(false);
  }

  function errorFor(target: MutationField): string | undefined {
    return field === target ? error ?? undefined : undefined;
  }

  function handleClose() {
    if (!saving && !uploading) {
      onClose();
    }
  }

  return (
    <ModalShell
      title="Ya lo hice"
      titleId="maintenance-log-title"
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#929894]">
            ¿Qué le hiciste a la moto?
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {MAINTENANCE_TYPE_IDS.map((id) => {
              const { nombre, Icon } = getMaintenanceMeta(id);
              const selected = tipo === id;

              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setTipo(id)}
                  disabled={saving || uploading}
                  className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border p-2 text-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none ${
                    selected
                      ? "border-[#C1EB1D] bg-[#C1EB1D]/10 text-[#F5F5F5]"
                      : "border-white/10 bg-white/5 text-[#929894]"
                  }`}
                >
                  <Icon size={20} strokeWidth={1.8} />
                  <span className="w-full truncate text-[10px] font-semibold">
                    {nombre}
                  </span>
                </button>
              );
            })}
          </div>
          {errorFor("tipo") !== undefined && (
            <p role="alert" className="mt-2 text-xs text-[#FF5D5D]">
              {errorFor("tipo")}
            </p>
          )}
        </div>
        <BigInput
          label="Kilometraje"
          type="number"
          value={km}
          onChange={(event) => setKm(event.target.value)}
          hint={`Lectura actual: ${currentKm} km`}
          error={errorFor("km")}
          inputMode="numeric"
          disabled={saving || uploading}
        />
        <BigInput
          label="Fecha"
          type="date"
          value={fecha}
          onChange={(event) => setFecha(event.target.value)}
          error={errorFor("fecha")}
          disabled={saving || uploading}
          className="text-xl [color-scheme:dark]"
        />
        <BigInput
          label="Costo (COP, opcional)"
          value={costo}
          onChange={(event) => setCosto(event.target.value)}
          hint="Ej. 45000"
          error={errorFor("costo")}
          className="text-2xl"
          inputMode="decimal"
          step="0.01"
          disabled={saving || uploading}
        />
        <BigInput
          label="Notas (opcional)"
          type="text"
          value={notas}
          onChange={(event) => setNotas(event.target.value)}
          error={errorFor("notas")}
          className="text-base text-left"
          maxLength={500}
          disabled={saving || uploading}
        />

        {/* Input para la foto */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#929894] mb-2">
            Foto de la factura (opcional)
          </p>
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleFileChange} 
            disabled={saving || uploading}
            className="block w-full text-sm text-[#929894] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#C1EB1D] file:text-black hover:file:bg-[#a8c918] transition-colors"
          />
          {uploading && <p className="text-xs text-[#C1EB1D] mt-1 animate-pulse">Subiendo foto...</p>}
          {fotoUrl && !uploading && <p className="text-xs text-[#C1EB1D] mt-1">✓ Foto lista</p>}
        </div>

        {field === "general" && error !== null && (
          <p role="alert" className="text-sm text-[#FF5D5D]">
            {error}
          </p>
        )}
        <div className="flex gap-3 pt-1">
          <PillButton type="submit" className="flex-1" disabled={saving || uploading}>
            {saving ? "Guardando..." : uploading ? "Espera..." : "¡Listo!"}
          </PillButton>
          <PillButton
            variant="secondary"
            onClick={handleClose}
            disabled={saving || uploading}
          >
            Cancelar
          </PillButton>
        </div>
      </form>
    </ModalShell>
  );
}