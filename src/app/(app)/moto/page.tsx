import { AuthGuard } from "@/components/auth/AuthGuard";
import { MotoView } from "@/features/motorcycles/MotoView";

export default function MotoPage() {
  return <AuthGuard><MotoView /></AuthGuard>;
}
