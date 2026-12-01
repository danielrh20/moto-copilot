"use client";

import { ArrowUpRight } from "lucide-react";
import { useCallback, useState } from "react";
import { KmUpdateModal } from "@/components/modals/KmUpdateModal";
import { MaintenanceLogModal } from "@/components/modals/MaintenanceLogModal";

type Action = "km" | "maintenance";

const KM_FORMAT = new Intl.NumberFormat("en-US");

export interface ActionGridProps {
  readonly currentKm: number;
  readonly defaultDate: string;
  readonly daysRemaining: number | null;
  readonly onSuccess: () => void;
}

const CARD_BASE =
  "group relative flex min-h-[140px] w-full flex-col justify-between overflow-hidden rounded-3xl p-4 text-left transition-[transform,background-color] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100";

const ARROW_BASE =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#101300] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none";

export function ActionGrid({
  currentKm,
  defaultDate,
  daysRemaining,
  onSuccess,
}: ActionGridProps) {
  const [open, setOpen] = useState<Action | null>(null);
  const close = useCallback(() => setOpen(null), []);

  const daysValue =
    daysRemaining === null ? "—" : String(Math.abs(daysRemaining));
  const daysUnit =
    daysRemaining !== null && daysRemaining < 0 ? "días vencidos" : "días";

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setOpen("km")}
          className={`${CARD_BASE} bg-[#C1EB1D] text-[#101300]`}
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/60">
              Kilometraje
            </span>
            <span aria-hidden="true" className={ARROW_BASE}>
              <ArrowUpRight size={18} strokeWidth={2} />
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold leading-none tracking-tight tabular-nums">
              {KM_FORMAT.format(currentKm)}
            </span>
            <span className="text-xs font-semibold text-black/60">km</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setOpen("maintenance")}
          className={`${CARD_BASE} border border-white/10 bg-[#1A1A1A]/70 text-[#F5F5F5] backdrop-blur-xl hover:bg-[#1A1A1A]/90`}
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#929894]">
              Mantenimiento
            </span>
            <span aria-hidden="true" className={ARROW_BASE}>
              <ArrowUpRight size={18} strokeWidth={2} />
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold leading-none tracking-tight tabular-nums">
              {daysValue}
            </span>
            <span className="text-xs font-semibold text-[#929894]">
              {daysUnit}
            </span>
          </div>
        </button>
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
