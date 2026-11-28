import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

export type UrgencyBadgeStatus = "overdue" | "urgent" | "soon" | "ok";

export interface BadgeProps
  extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  readonly status: UrgencyBadgeStatus;
  readonly label?: string;
}

const styles: Record<UrgencyBadgeStatus, string> = {
  overdue: "border-[#FF5D5D]/30 bg-[#FF5D5D]/15 text-[#FF9B9B]",
  urgent: "border-[#F5B942]/30 bg-[#F5B942]/15 text-[#FFD88A]",
  soon: "border-[#C1EB1D]/30 bg-[#C1EB1D]/15 text-[#D8F57A]",
  ok: "border-[#9BD94A]/30 bg-[#9BD94A]/15 text-[#C2ED8F]",
};

export const URGENCY_LABEL: Readonly<Record<UrgencyBadgeStatus, string>> = {
  overdue: "Vencido",
  urgent: "Urgente",
  soon: "Próximo",
  ok: "Al día",
};

export function Badge({ status, label, className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold",
        styles[status],
        className,
      )}
      {...props}
    >
      {label ?? URGENCY_LABEL[status]}
    </span>
  );
}
