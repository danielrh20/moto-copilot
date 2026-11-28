"use client";

import { Gauge, Plus, Wrench } from "lucide-react";
import { useCallback, useState } from "react";
import { KmUpdateModal } from "@/components/modals/KmUpdateModal";
import { MaintenanceLogModal } from "@/components/modals/MaintenanceLogModal";
import { PillButton } from "@/components/ui/PillButton";

type QuickAction = "km" | "maintenance";

export interface QuickActionsProps {
  readonly currentKm: number;
  readonly defaultDate: string;
  readonly onSuccess: () => void;
}

export function QuickActions({
  currentKm,
  defaultDate,
  onSuccess,
}: QuickActionsProps) {
  const [open, setOpen] = useState<QuickAction | null>(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <PillButton
          variant="secondary"
          className="gap-2 px-3 text-xs"
          onClick={() => setOpen("km")}
        >
          <Plus size={16} />
          <Gauge size={16} />
          Actualizar Km
        </PillButton>
        <PillButton
          variant="secondary"
          className="gap-2 px-3 text-xs"
          onClick={() => setOpen("maintenance")}
        >
          <Plus size={16} />
          <Wrench size={16} />
          Registrar Mantenimiento
        </PillButton>
      </div>
      {open === "km" && (
        <KmUpdateModal
          currentKm={currentKm}
          defaultDate={defaultDate}
          onClose={close}
          onSuccess={onSuccess}
        />
      )}
      {open === "maintenance" && (
        <MaintenanceLogModal
          currentKm={currentKm}
          defaultDate={defaultDate}
          onClose={close}
          onSuccess={onSuccess}
        />
      )}
    </>
  );
}
