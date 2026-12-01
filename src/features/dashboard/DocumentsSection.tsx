import { ClipboardCheck, ShieldCheck, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import { diffDays } from "@/domain/maintenance/date";
import type { MotoRow } from "@/hooks/loadCurrentMoto";
import { isValidIsoDate } from "@/lib/validation/input";

interface DocumentStatus {
  readonly value: string;
  readonly caption: string;
  readonly color: string;
}

export interface DocumentsSectionProps {
  readonly moto: MotoRow;
  readonly referenceDate: string;
}

function documentStatus(
  expiration: string | null,
  referenceDate: string,
): DocumentStatus {
  if (expiration === null || !isValidIsoDate(expiration)) {
    return { value: "—", caption: "Sin fecha", color: "#929894" };
  }

  const days = diffDays(referenceDate, expiration);

  if (days < 0) {
    const overdue = Math.abs(days);

    return {
      value: String(overdue),
      caption: overdue === 1 ? "día vencido" : "días vencidos",
      color: "#FF5D5D",
    };
  }

  return {
    value: String(days),
    caption: days === 1 ? "día restante" : "días restantes",
    color: days <= 30 ? "#F5B942" : "#C1EB1D",
  };
}

interface DocumentCardProps {
  readonly title: string;
  readonly status: DocumentStatus;
  readonly Icon: LucideIcon;
}

function DocumentCard({ title, status, Icon }: DocumentCardProps) {
  return (
    <GlassCard className="p-4">
      <div className="flex items-center gap-2">
        <Icon
          size={16}
          strokeWidth={1.8}
          className="text-[#929894]"
          aria-hidden="true"
        />
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#929894]">
          {title}
        </p>
      </div>
      <p
        className="mt-4 text-4xl font-bold leading-none tracking-tight tabular-nums"
        style={{ color: status.color }}
      >
        {status.value}
      </p>
      <p className="mt-2 text-xs text-[#929894]">{status.caption}</p>
    </GlassCard>
  );
}

export function DocumentsSection({
  moto,
  referenceDate,
}: DocumentsSectionProps) {
  return (
    <section aria-labelledby="documents-title">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="documents-title" className="text-lg font-bold">
          Documentos
        </h2>
        <Link href="/documentos" className="text-xs font-bold text-[#C1EB1D] underline-offset-4 hover:underline">
          Ver todo
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Link href="/documentos" className="block rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]">
          <DocumentCard
            title="SOAT"
            Icon={ShieldCheck}
            status={documentStatus(moto.soat_expira, referenceDate)}
          />
        </Link>
        <Link href="/documentos" className="block rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]">
          <DocumentCard
            title="Tecno"
            Icon={ClipboardCheck}
            status={documentStatus(moto.tecno_expira, referenceDate)}
          />
        </Link>
      </div>
    </section>
  );
}
