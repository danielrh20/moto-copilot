import { AuthGuard } from "@/components/auth/AuthGuard";
import { ProfileView } from "@/features/settings/ProfileView";

export default function SettingsPage() {
  return (
    <AuthGuard>
      <ProfileView />
    </AuthGuard>
  );
}
