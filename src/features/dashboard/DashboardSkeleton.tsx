import { Header } from "@/components/layout/Header";
import { Skeleton } from "@/components/ui/Skeleton";

export function DashboardSkeleton() {
  return (
    <>
      <Header title="Inicio" showBell />
      <div className="space-y-8" role="status" aria-label="Cargando el inicio">
        <Skeleton className="h-56 rounded-[28px]" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-[140px] rounded-3xl" />
          <Skeleton className="h-[140px] rounded-3xl" />
        </div>
        <Skeleton className="h-64 rounded-3xl" />
        <div>
          <Skeleton className="mb-3 h-6 w-48" />
          <div className="space-y-3">
            <Skeleton className="h-28 rounded-3xl" />
            <Skeleton className="h-28 rounded-3xl" />
            <Skeleton className="h-28 rounded-3xl" />
          </div>
        </div>
      </div>
    </>
  );
}
