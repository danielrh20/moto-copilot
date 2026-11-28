"use client";

import { useState } from "react";
import { Badge, type UrgencyBadgeStatus } from "@/components/ui/Badge";
import { BigInput } from "@/components/ui/BigInput";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillButton } from "@/components/ui/PillButton";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { Toggle } from "@/components/ui/Toggle";

const statuses: readonly UrgencyBadgeStatus[] = [
  "overdue",
  "urgent",
  "soon",
  "ok",
];

export default function UiKitPage() {
  const [progress, setProgress] = useState(72);
  const [km, setKm] = useState("12480");
  const [notifications, setNotifications] = useState(true);

  return (
    <main className="min-h-dvh bg-[#0A0A0A] px-5 py-10 text-[#F5F5F5]">
      <div className="mx-auto w-full max-w-md space-y-6">
        <header className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#C1EB1D]">
            Moto Copilot
          </p>
          <h1 className="text-3xl font-bold">UI Kit</h1>
          <p className="text-sm text-[#929894]">
            Validación visual de componentes base.
          </p>
        </header>

        <GlassCard className="space-y-7 p-6">
          <section className="flex items-center gap-5">
            <ProgressRing
              progress={progress}
              label="Progreso de mantenimiento"
            />
            <div className="space-y-1">
              <p className="text-sm text-[#929894]">Progreso</p>
              <p className="text-lg font-bold">{progress}%</p>
            </div>
          </section>

          <div className="flex flex-wrap gap-3">
            <PillButton
              onClick={() => setProgress((value) => Math.min(100, value + 10))}
            >
              Aumentar
            </PillButton>
            <PillButton variant="secondary" onClick={() => setProgress(0)}>
              Reiniciar
            </PillButton>
          </div>

          <div className="border-t border-white/10 pt-6">
            <BigInput
              label="Kilometraje"
              value={km}
              onChange={(event) => setKm(event.target.value)}
              hint="Campo numérico de prueba"
            />
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-6">
            <span className="text-sm font-semibold">Recordatorios</span>
            <Toggle
              label="Recordatorios"
              checked={notifications}
              onCheckedChange={setNotifications}
            />
          </div>

          <div className="border-t border-white/10 pt-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#929894]">
              Estados
            </p>
            <div className="flex flex-wrap gap-2">
              {statuses.map((status) => (
                <Badge key={status} status={status} />
              ))}
            </div>
          </div>
        </GlassCard>
      </div>
    </main>
  );
}
