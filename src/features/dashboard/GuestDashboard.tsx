"use client";

import { Gauge, Plus, Wrench } from "lucide-react";
import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { PillButton } from "@/components/ui/PillButton";
import { LoginPromptModal } from "@/features/auth/LoginPromptModal";
import { ActivityGrid } from "./ActivityGrid";
import { HeroCarousel } from "./HeroCarousel";

export function GuestDashboard() {
  const [promptOpen, setPromptOpen] = useState(false);
  const requireAuth = () => setPromptOpen(true);

  return (
    <>
      <Header title="Hola Motero 👋" showBell />
      <div className="space-y-8">
        <p className="text-sm text-[#929894]">
          ¿Aún no tienes tu moto registrada?
        </p>
        <HeroCarousel score={null} onRegisterMoto={requireAuth} />
        <div className="grid grid-cols-2 gap-3">
          <PillButton
            variant="secondary"
            className="gap-2 px-3 text-xs"
            onClick={requireAuth}
          >
            <Plus size={16} />
            <Gauge size={16} />
            Actualizar Km
          </PillButton>
          <PillButton
            variant="secondary"
            className="gap-2 px-3 text-xs"
            onClick={requireAuth}
          >
            <Plus size={16} />
            <Wrench size={16} />
            Registrar Mantenimiento
          </PillButton>
        </div>
        <ActivityGrid views={[]} onRegister={requireAuth} />
      </div>
      {promptOpen && <LoginPromptModal onClose={() => setPromptOpen(false)} />}
    </>
  );
}
