import { AuthGuard } from "@/components/auth/AuthGuard";
import { ExpensesView } from "@/features/expenses/ExpensesView";

export default function GastosPage() {
  return (
    <AuthGuard>
      <ExpensesView />
    </AuthGuard>
  );
}
