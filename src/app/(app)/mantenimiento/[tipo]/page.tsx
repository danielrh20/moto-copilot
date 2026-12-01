import { AuthGuard } from "@/components/auth/AuthGuard";
import { MaintenanceDetailView } from "@/features/maintenance/MaintenanceDetailView";

interface MaintenanceDetailPageProps {
  readonly params: Promise<{ readonly tipo: string }>;
}

export default async function MaintenanceDetailPage({
  params,
}: MaintenanceDetailPageProps) {
  const { tipo } = await params;

  return (
    <AuthGuard>
      <MaintenanceDetailView tipo={decodeURIComponent(tipo)} />
    </AuthGuard>
  );
}
