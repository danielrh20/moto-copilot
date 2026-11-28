import { RotateCcw, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { GlassCard } from "./GlassCard";
import { PillButton } from "./PillButton";

export interface ErrorStateProps {
  readonly title?: string;
  readonly description?: string;
  readonly onRetry: () => void;
  readonly className?: string;
}

export function ErrorState({
  title = "No se pudo cargar la información",
  description = "Revisa tu conexión e inténtalo de nuevo.",
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <GlassCard
      role="alert"
      className={cn("p-6 text-center", className)}
    >
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
        <TriangleAlert
          size={22}
          strokeWidth={1.8}
          className="text-[#FF5D5D]"
          aria-hidden="true"
        />
      </span>
      <p className="mt-4 font-bold text-[#F5F5F5]">{title}</p>
      <p className="mt-2 text-sm text-[#929894]">{description}</p>
      <div className="mt-5">
        <PillButton
          variant="secondary"
          onClick={onRetry}
          className="gap-2"
        >
          <RotateCcw size={15} aria-hidden="true" />
          Reintentar
        </PillButton>
      </div>
    </GlassCard>
  );
}
