import { Bike, ShieldCheck } from "lucide-react";
import type { MotoScore } from "@/domain/maintenance";
import { GlassCard } from "@/components/ui/GlassCard";
import type { MotoRow } from "@/hooks/loadCurrentMoto";
import type { MaintenanceView } from "./buildDashboard";
import { getMaintenanceMeta } from "./maintenanceMeta";

export interface HomeHeroProps {
  readonly moto: MotoRow;
  readonly hero: MaintenanceView | null;
  readonly score: MotoScore | null;
}

function buildMessage(hero: MaintenanceView | null): string {
  if (hero === null) {
    return "Registra tus mantenimientos para ver qué viene.";
  }

  const nombre = getMaintenanceMeta(hero.tipo).nombre.toLowerCase();

  if (hero.estado === "vencido") {
    return `El ${nombre} está vencido. Revísalo cuanto antes.`;
  }

  if (hero.estado === "urgente") {
    return `El ${nombre} está por vencer. Agenda una revisión.`;
  }

  if (hero.estado === "proximo") {
    return `El ${nombre} se acerca. Mantente al día.`;
  }

  if (hero.estado === "sin-datos") {
    return "Actualiza tu kilometraje para ver los próximos vencimientos.";
  }

  return "Todo al día. Tu moto te lo agradece.";
}

export function HomeHero({ moto, hero, score }: HomeHeroProps) {
  return (
    <GlassCard className="relative overflow-hidden p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#C1EB1D]/10 blur-3xl"
      />

      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#929894]">
            Tu moto
          </p>
          <h2 className="mt-2 text-3xl font-bold leading-tight">
            {moto.marca} {moto.modelo}
          </h2>
          <p className="mt-3 max-w-[17rem] text-sm leading-relaxed text-[#929894]">
            {buildMessage(hero)}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[28px] bg-[#C1EB1D] text-[#101300] shadow-[0_12px_32px_rgba(193,235,29,0.25)]"
        >
          <Bike size={38} strokeWidth={1.7} />
        </span>
      </div>

      {score !== null && (
        <div className="relative mt-5 inline-flex items-center gap-2 rounded-full border border-[#C1EB1D]/25 bg-[#C1EB1D]/10 px-3 py-1.5">
          <ShieldCheck
            size={15}
            strokeWidth={1.9}
            className="text-[#C1EB1D]"
            aria-hidden="true"
          />
          <span className="text-xs font-semibold text-[#929894]">
            MotoScore
          </span>
          <span className="text-sm font-bold text-[#C1EB1D]">
            {score.score}
          </span>
        </div>
      )}
    </GlassCard>
  );
}
