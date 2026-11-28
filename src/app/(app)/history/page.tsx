import { AuthGuard } from "@/components/auth/AuthGuard";
import { HistoryView } from "@/features/history/HistoryView";

export default function HistoryPage() {
  return <AuthGuard><HistoryView /></AuthGuard>;
}
