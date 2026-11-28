import { Header } from "@/components/layout/Header";
import { AuthForm } from "@/features/auth/AuthForm";

export default function RegisterPage() {
  return (
    <main className="min-h-dvh bg-[#0A0A0A] px-5 py-10 text-[#F5F5F5]">
      <div className="mx-auto w-full max-w-md">
        <Header title="Crear cuenta" />
        <AuthForm mode="register" />
      </div>
    </main>
  );
}
