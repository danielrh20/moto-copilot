"use client";

import { Gauge } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";

const KM_FORMAT = new Intl.NumberFormat("es-CO");

export interface MileageCardProps {
  readonly currentKm: number;
  readonly onUpdate: () => void;
}

export function MileageCard({ currentKm, onUpdate }: MileageCardProps) {
  return (
    <GlassCard className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#929894]">
            Kilometraje
          </p>
          <p className="mt-3 flex items-baseline gap-2">
            <span className="text-5xl font-bold leading-none tracking-tight tabular-nums">
              {KM_FORMAT.format(currentKm)}
            </span>
            <span className="text-sm font-semibold text-[#929894]">km</span>
          </p>
        </div>
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-[#929894]"
        >
          <Gauge size={22} strokeWidth={1.8} />
        </span>
      </div>
      <PillButton onClick={onUpdate} className="mt-5 w-full">
        Actualizar
      </PillButton>
    </GlassCard>
  );
}
