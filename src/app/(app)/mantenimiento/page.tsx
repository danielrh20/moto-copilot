import { AuthGuard } from "@/components/auth/AuthGuard";
import { MaintenanceListView } from "@/features/maintenance/MaintenanceListView";

export default function MantenimientoPage() {
  return (
    <AuthGuard>
      <MaintenanceListView />
    </AuthGuard>
  );
}
