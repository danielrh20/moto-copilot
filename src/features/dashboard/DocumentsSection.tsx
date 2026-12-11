"use client";

import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import { Reveal } from "@/components/ui/Reveal";
import { diffDays } from "@/domain/maintenance/date";
import type { MotoRow } from "@/hooks/loadCurrentMoto";
import { isValidIsoDate } from "@/lib/validation/input";

function daysLabel(expiration: string | null, referenceDate: string): string {
  if (expiration === null || !isValidIsoDate(expiration)) return "Sin fecha";
  const days = diffDays(referenceDate, expiration);
  if (days < 0) return "Vencido";
  return `${days} días`;
}

export interface DocumentsSectionProps {
  readonly moto: MotoRow;
  readonly referenceDate: string;
}

export function DocumentsSection({ moto, referenceDate }: DocumentsSectionProps) {
  return (
    <Reveal>
      <section aria-labelledby="docs-title" className="grid grid-cols-2 gap-3">
        <h2 id="docs-title" className="sr-only">Documentos</h2>
        <Link href="/documentos" className="block rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]">
          <div className="h-full rounded-3xl bg-[#C1EB1D] p-5 text-[#101300]">
            <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-black/60">SOAT</p>
            <p className="mt-3 text-[28px] font-bold leading-none tracking-tight">{daysLabel(moto.soat_expira, referenceDate)}</p>
            <p className="mt-2 text-[13px] font-medium text-black/70">Vigencia</p>
          </div>
        </Link>
        <Link href="/documentos" className="block rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]">
          <GlassCard className="h-full p-5">
            <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#A3A3A3]">Tecno</p>
            <p className="mt-3 text-[28px] font-bold leading-none tracking-tight text-[#F5F5F5]">{daysLabel(moto.tecno_expira, referenceDate)}</p>
            <p className="mt-2 text-[13px] font-medium text-[#A3A3A3]">Vigencia</p>
          </GlassCard>
        </Link>
      </section>
    </Reveal>
  );
}
