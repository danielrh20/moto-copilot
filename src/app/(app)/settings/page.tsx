import { AuthGuard } from "@/components/auth/AuthGuard";
import { Header } from "@/components/layout/Header";

export default function SettingsPage() {
  return (
    <AuthGuard>
      <Header title="Ajustes" />
      <p className="text-sm text-[#929894]">Pantalla de Ajustes</p>
    </AuthGuard>
  );
}
