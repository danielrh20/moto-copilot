"use client";

import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { GlassCard } from "@/components/ui/GlassCard";
import { MotoFrontIllustration } from "@/components/ui/illustrations/MotoFrontIllustration";
import { Reveal } from "@/components/ui/Reveal";

export interface MotoUpdateCardProps {
  readonly onUpdateKm: () => void;
}

export function MotoUpdateCard({ onUpdateKm }: MotoUpdateCardProps) {
  const reduced = useReducedMotion() === true;

  return (
    <Reveal>
      <GlassCard className="overflow-hidden px-6 pb-5 pt-6">
        <div className="mx-auto max-w-[240px]">
          <MotoFrontIllustration className="h-auto w-full" />
        </div>
        <motion.button
          type="button"
          onClick={onUpdateKm}
          whileTap={reduced ? undefined : { scale: 0.98 }}
          className="mt-5 flex w-full items-center gap-4 rounded-full border border-white/5 bg-white/[0.04] p-2 pr-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]"
          aria-label="Actualizar kilometraje"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#C1EB1D] text-[#101300]">
            <ArrowRight size={22} strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="text-[16px] font-semibold text-[#F5F5F5]">Actualizar km</span>
          <span className="ml-auto text-[13px] text-[#A3A3A3]" aria-hidden="true">desliza</span>
        </motion.button>
      </GlassCard>
    </Reveal>
  );
}
