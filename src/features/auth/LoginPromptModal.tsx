"use client";

import { useRouter } from "next/navigation";
import { ModalShell } from "@/components/modals/ModalShell";
import { PillButton } from "@/components/ui/PillButton";

export interface LoginPromptModalProps {
  readonly onClose: () => void;
}

export function LoginPromptModal({ onClose }: LoginPromptModalProps) {
  const router = useRouter();

  function navigate(href: string) {
    onClose();
    router.push(href);
  }

  return (
    <ModalShell
      title="Inicia sesión para guardar tus datos"
      titleId="login-prompt-title"
      onClose={onClose}
    >
      <p className="mt-3 text-sm text-[#929894]">
        Puedes explorar el Home como invitado. Entra o crea una cuenta para
        registrar tu moto y su mantenimiento.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <PillButton onClick={() => navigate("/login")}>
          Iniciar sesión
        </PillButton>
        <PillButton variant="secondary" onClick={() => navigate("/register")}>
          Crear cuenta
        </PillButton>
      </div>
    </ModalShell>
  );
}
