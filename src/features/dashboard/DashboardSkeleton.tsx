import { Header } from "@/components/layout/Header";
import { Skeleton } from "@/components/ui/Skeleton";

export function DashboardSkeleton() {
  return (
    <>
      <Header title="Inicio" showBell />
      <div className="space-y-5" role="status" aria-label="Cargando el inicio">
        <Skeleton className="h-36 rounded-3xl" />
        <Skeleton className="h-56 rounded-3xl" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-11 rounded-full" />
          <Skeleton className="h-11 rounded-full" />
        </div>
        <Skeleton className="h-20 rounded-3xl" />
        <Skeleton className="h-20 rounded-3xl" />
      </div>
    </>
  );
}
