import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { GlassCard } from "./GlassCard";
import { PillButton } from "./PillButton";

export interface EmptyStateAction {
  readonly label: string;
  readonly onClick: () => void;
}

export interface EmptyStateProps {
  readonly icon?: LucideIcon;
  readonly illustration?: ReactNode;
  readonly title: string;
  readonly description?: string;
  readonly action?: EmptyStateAction;
  readonly className?: string;
}

export function EmptyState({
  icon: Icon,
  illustration,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <GlassCard className={cn("p-6 text-center", className)}>
      {illustration !== undefined ? (
        <div className="mx-auto mb-4 flex justify-center" aria-hidden="true">
          {illustration}
        </div>
      ) : Icon !== undefined ? (
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
          <Icon
            size={22}
            strokeWidth={1.8}
            className="text-[#C1EB1D]"
            aria-hidden="true"
          />
        </span>
      ) : null}
      <p
        className={cn(
          "font-bold text-[#F5F5F5]",
          (illustration !== undefined || Icon !== undefined) && "mt-2",
        )}
      >
        {title}
      </p>
      {description !== undefined && (
        <p className="mt-2 text-[13px] leading-relaxed text-[#A3A3A3]">{description}</p>
      )}
      {action !== undefined && (
        <div className="mt-5">
          <PillButton onClick={action.onClick}>{action.label}</PillButton>
        </div>
      )}
    </GlassCard>
  );
}
