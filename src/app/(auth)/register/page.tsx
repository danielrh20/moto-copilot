import { Header } from "@/components/layout/Header";
import { RegisterForm } from "@/features/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="min-h-dvh bg-[#0A0A0A] px-5 pb-10 pt-[calc(env(safe-area-inset-top,0px)+5rem)] text-[#F5F5F5]">
      <div className="mx-auto w-full max-w-md">
        <Header title="Crea tu cuenta" />
        <p className="mb-6 -mt-2 text-sm text-[#A3A3A3]">
          Unos datos rápidos y listo. Tu moto te lo va a agradecer.
        </p>
        <RegisterForm />
      </div>
    </main>
  );
}
