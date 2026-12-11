import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

export type GlassCardProps = ComponentPropsWithoutRef<"div">;

export function GlassCard({ className, ...props }: GlassCardProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-white/5 bg-[#1A1A1A]",
        className,
      )}
      {...props}
    />
  );
}
