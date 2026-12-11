import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

export type PillButtonVariant = "primary" | "secondary";

export interface PillButtonProps extends ComponentPropsWithoutRef<"button"> {
  readonly variant?: PillButtonVariant;
}

const variants: Record<PillButtonVariant, string> = {
  primary: "bg-[#C1EB1D] text-black hover:brightness-110",
  secondary:
    "border border-white/15 bg-white/5 text-[#F5F5F5] hover:bg-white/10",
};

export function PillButton({
  variant = "primary",
  type = "button",
  className,
  ...props
}: PillButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-full px-6 font-bold transition-[transform,background-color,filter] duration-150 ease-out active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
