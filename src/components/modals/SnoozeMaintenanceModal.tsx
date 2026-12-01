"use client";

import { useState } from "react";
import { ModalShell } from "@/components/modals/ModalShell";
import { PillButton } from "@/components/ui/PillButton";
import { snoozeMaintenance } from "@/features/maintenance/actions";

type SnoozeOption = "3d" | "1w" | "1m";

const OPTIONS: ReadonlyArray<{ readonly id: SnoozeOption; readonly label: string }> = [
  { id: "3d", label: "3 días" },
  { id: "1w", label: "1 semana" },
  { id: "1m", label: "1 mes" },
];

export interface SnoozeMaintenanceModalProps {
  readonly maintenanceId: string;
  readonly title: string;
  readonly onClose: () => void;
  readonly onSuccess: () => void;
}

export function SnoozeMaintenanceModal({
  maintenanceId,
  title,
  onClose,
  onSuccess,
}: SnoozeMaintenanceModalProps) {
  const [selected, setSelected] = useState<SnoozeOption>("3d");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (saving) return;

    setSaving(true);
    setError(null);

    const result = await snoozeMaintenance(maintenanceId, selected);

    if (result.ok) {
      onSuccess();
      onClose();
      return;
    }

    setError(result.error);
    setSaving(false);
  }

  function handleClose() {
    if (!saving) onClose();
  }

  return (
    <ModalShell
      title={`Posponer aviso · ${title}`}
      titleId="snooze-maintenance-title"
      onClose={handleClose}
    >
      <div className="mt-6 space-y-5">
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Posponer aviso">
          {OPTIONS.map((option) => {
            const active = option.id === selected;

            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={saving}
                onClick={() => setSelected(option.id)}
                className={`min-h-14 rounded-2xl border px-3 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none ${
                  active
                    ? "border-[#C1EB1D] bg-[#C1EB1D]/10 text-[#F5F5F5]"
                    : "border-white/10 bg-white/5 text-[#929894] hover:bg-white/10"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {error !== null && (
          <p role="alert" className="text-sm text-[#FF5D5D]">
            {error}
          </p>
        )}

        <div className="flex gap-3 pt-1">
          <PillButton onClick={handleSave} className="flex-1" disabled={saving}>
            {saving ? "Guardando..." : "Guardar"}
          </PillButton>
          <PillButton variant="secondary" onClick={handleClose} disabled={saving}>
            Cancelar
          </PillButton>
        </div>
      </div>
    </ModalShell>
  );
}
