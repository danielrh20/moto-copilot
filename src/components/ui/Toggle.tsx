"use client";

import { cn } from "@/lib/utils/cn";

export interface ToggleProps {
  readonly checked: boolean;
  readonly onCheckedChange: (checked: boolean) => void;
  readonly label: string;
  readonly disabled?: boolean;
  readonly className?: string;
}

export function Toggle({
  checked,
  onCheckedChange,
  label,
  disabled = false,
  className,
}: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-[#C1EB1D]" : "bg-white/15",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-6 w-6 rounded-full transition-transform motion-reduce:transition-none",
          checked ? "translate-x-6 bg-[#101300]" : "translate-x-0 bg-[#F5F5F5]",
        )}
      />
    </button>
  );
}
