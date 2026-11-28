import { Header } from "@/components/layout/Header";
import { AuthForm } from "@/features/auth/AuthForm";

export default function RegisterPage() {
  return (
    <main className="min-h-dvh bg-[#0A0A0A] px-5 pb-10 pt-[calc(env(safe-area-inset-top,0px)+5rem)] text-[#F5F5F5]">
      <div className="mx-auto w-full max-w-md">
        <Header title="Crear cuenta" />
        <AuthForm mode="register" />
      </div>
    </main>
  );
}
