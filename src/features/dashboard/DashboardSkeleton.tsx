import { Header } from "@/components/layout/Header";
import { Skeleton } from "@/components/ui/Skeleton";

export function DashboardSkeleton() {
  return (
    <>
      <Header title="Inicio" showBell showMenu />
      <div className="space-y-5" role="status" aria-label="Cargando el inicio">
        <div className="grid grid-cols-[1.2fr_1fr] gap-3">
          <Skeleton className="h-36 rounded-3xl" />
          <div className="grid gap-3">
            <Skeleton className="h-[66px] rounded-3xl" />
            <Skeleton className="h-[66px] rounded-3xl" />
          </div>
        </div>
        <Skeleton className="h-24 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
        <Skeleton className="h-28 rounded-3xl" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-28 rounded-3xl" />
          <Skeleton className="h-28 rounded-3xl" />
        </div>
        <Skeleton className="h-44 rounded-3xl" />
      </div>
    </>
  );
}
