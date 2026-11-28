import type { MotoScore } from "@/domain/maintenance";
import { GlassCard } from "@/components/ui/GlassCard";
import { ProgressRing } from "@/components/ui/ProgressRing";

export interface ScoreCardProps {
  readonly score: MotoScore | null;
}

function scoreColor(score: number): string {
  if (score >= 80) {
    return "#C1EB1D";
  }

  if (score >= 60) {
    return "#F5B942";
  }

  return "#EF4444";
}

export function ScoreCard({ score }: ScoreCardProps) {
  return (
    <GlassCard className="flex items-center gap-5 p-5">
      <ProgressRing
        progress={score?.score ?? 0}
        color={score === null ? "#929894" : scoreColor(score.score)}
        label="MotoScore"
        display={score === null ? "—" : undefined}
        valueText={score === null ? "Sin datos suficientes" : undefined}
        size={96}
        strokeWidth={9}
      />
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#929894]">
          MotoScore
        </p>
        <p className="mt-2 text-lg font-bold">
          {score === null ? "Sin datos suficientes" : "Estado de tu moto"}
        </p>
        <p className="mt-1 text-sm text-[#929894]">
          {score === null
            ? "Registra lecturas y mantenimientos para calcularlo"
            : `${score.overdueCount} vencidos · ${score.urgentCount} urgentes`}
        </p>
      </div>
    </GlassCard>
  );
}
