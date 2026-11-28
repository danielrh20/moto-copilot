import { Header } from "@/components/layout/Header";
import { CreateMotoForm } from "@/features/motorcycles/CreateMotoForm";

export default function OnboardingPage() {
  return (
    <main className="min-h-dvh bg-[#0A0A0A] px-5 pb-10 pt-[calc(env(safe-area-inset-top,0px)+5rem)] text-[#F5F5F5]">
      <div className="mx-auto w-full max-w-md space-y-6">
        <Header title="Tu moto" />
        <p className="text-sm text-[#929894]">
          Registra tu moto para empezar a controlar su mantenimiento.
        </p>
        <CreateMotoForm />
      </div>
    </main>
  );
}
