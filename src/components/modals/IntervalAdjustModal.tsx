"use client";

import { useState, type FormEvent } from "react";
import { ModalShell } from "@/components/modals/ModalShell";
import { BigInput } from "@/components/ui/BigInput";
import { PillButton } from "@/components/ui/PillButton";
import { saveMaintenanceSettings } from "@/features/maintenance/actions";
import type { MutationField } from "@/lib/forms/mutationResult";

export interface IntervalAdjustModalProps {
  readonly maintenanceId: string;
  readonly title: string;
  readonly currentIntervalKm: number | null;
  readonly currentIntervalMeses: number | null;
  readonly supportsKm: boolean;
  readonly supportsMeses: boolean;
  readonly onClose: () => void;
  readonly onSuccess: () => void;
}

export function IntervalAdjustModal({
  maintenanceId,
  title,
  currentIntervalKm,
  currentIntervalMeses,
  supportsKm,
  supportsMeses,
  onClose,
  onSuccess,
}: IntervalAdjustModalProps) {
  const [intervaloKm, setIntervaloKm] = useState(
    currentIntervalKm !== null ? String(currentIntervalKm) : "",
  );
  const [intervaloMeses, setIntervaloMeses] = useState(
    currentIntervalMeses !== null ? String(currentIntervalMeses) : "",
  );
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

    const result = await saveMaintenanceSettings([
      {
        id: maintenanceId,
        activo: true,
        intervaloKm: supportsKm ? intervaloKm : "0",
        intervaloMeses: supportsMeses ? intervaloMeses : "0",
      },
    ]);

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
    if (!saving) {
      onClose();
    }
  }

  return (
    <ModalShell
      title={`Ajustar intervalo · ${title}`}
      titleId="interval-adjust-title"
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {supportsKm && (
          <BigInput
            label="Intervalo por km"
            type="number"
            value={intervaloKm}
            onChange={(event) => setIntervaloKm(event.target.value)}
            hint="Kilómetros entre mantenimientos"
            error={errorFor("intervaloKm")}
            inputMode="numeric"
            disabled={saving}
          />
        )}

        {supportsMeses && (
          <BigInput
            label="Intervalo por meses"
            type="number"
            value={intervaloMeses}
            onChange={(event) => setIntervaloMeses(event.target.value)}
            hint="Meses entre mantenimientos"
            error={errorFor("intervaloMeses")}
            inputMode="numeric"
            disabled={saving}
          />
        )}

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
