"use client";

import { useState, type FormEvent } from "react";
import { ModalShell } from "@/components/modals/ModalShell";
import { BigInput } from "@/components/ui/BigInput";
import { PillButton } from "@/components/ui/PillButton";
import { createKmRecord } from "@/features/mileage/actions";
import { CACHE_KEYS, revalidateCache } from "@/hooks/cacheKeys";
import type { MutationField } from "@/lib/forms/mutationResult";

export interface KmUpdateModalProps {
  readonly currentKm: number;
  readonly defaultDate: string;
  readonly onClose: () => void;
  readonly onSuccess: () => void;
}

export function KmUpdateModal({
  currentKm,
  defaultDate,
  onClose,
  onSuccess,
}: KmUpdateModalProps) {
  const [km, setKm] = useState("");
  const [fecha, setFecha] = useState(defaultDate);
  const [field, setField] = useState<MutationField | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) {
      return;
    }

    setSaving(true);
    setError(null);
    setField(null);

    const result = await createKmRecord({ fecha, km });

    if (result.ok) {
      revalidateCache([
        CACHE_KEYS.moto,
        CACHE_KEYS.kmRecords,
        CACHE_KEYS.maintenances,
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
    return field === target ? error ?? undefined : undefined;
  }

  function handleClose() {
    if (!saving) {
      onClose();
    }
  }

  return (
    <ModalShell
      title="Actualizar Km"
      titleId="km-update-title"
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <BigInput
          label="Kilometraje"
          type="number"
          value={km}
          onChange={(event) => setKm(event.target.value)}
          hint={`Lectura actual: ${currentKm} km`}
          placeholder={`${currentKm}`}
          error={errorFor("km")}
          autoFocus
          inputMode="numeric"
          disabled={saving}
        />
        <BigInput
          label="Fecha"
          type="date"
          value={fecha}
          onChange={(event) => setFecha(event.target.value)}
          hint="Hoy por defecto"
          error={errorFor("fecha")}
          disabled={saving}
          className="text-xl [color-scheme:dark]"
        />
        {field === "general" && error !== null && (
          <p role="alert" className="text-sm text-[#FF5D5D]">
            {error}
          </p>
        )}
        <div className="flex gap-3 pt-1">
          <PillButton type="submit" className="flex-1" disabled={saving}>
            {saving ? "Guardando..." : "Guardar"}
          </PillButton>
          <PillButton
            variant="secondary"
            onClick={handleClose}
            disabled={saving}
          >
            Cancelar
          </PillButton>
        </div>
      </form>
    </ModalShell>
  );
}
