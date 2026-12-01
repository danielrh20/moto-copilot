import { AuthGuard } from "@/components/auth/AuthGuard";
import { DocumentsView } from "@/features/documents/DocumentsView";

export default function DocumentosPage() {
  return (
    <AuthGuard>
      <DocumentsView />
    </AuthGuard>
  );
}
