import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

export type BigInputType =
  | "text"
  | "email"
  | "password"
  | "number"
  | "date";

export interface BigInputProps
  extends Omit<ComponentPropsWithoutRef<"input">, "type" | "inputMode"> {
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
  readonly type?: BigInputType;
  readonly inputMode?:
    | "text"
    | "email"
    | "numeric"
    | "tel"
    | "url"
    | "search"
    | "none"
    | "decimal";
}

export function BigInput({
  label,
  hint,
  error,
  id,
  className,
  type = "number",
  inputMode,
  ...props
}: BigInputProps) {
  const inputId = id ?? `big-input-${label.replace(/\s+/g, "-").toLowerCase()}`;
  const hintId = hint === undefined ? undefined : `${inputId}-hint`;
  const errorId = error === undefined ? undefined : `${inputId}-error`;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ");

  return (
    <div className="w-full">
      <label
        htmlFor={inputId}
        className="block text-center text-xs font-semibold uppercase tracking-[0.18em] text-[#A3A3A3]"
      >
        {label}
      </label>
      <input
        id={inputId}
        type={type}
        inputMode={
          inputMode ??
          (type === "number"
            ? "numeric"
            : type === "email"
              ? "email"
              : type === "date"
                ? undefined
                : "text")
        }
        min={type === "number" ? 0 : undefined}
        aria-describedby={describedBy === "" ? undefined : describedBy}
        aria-invalid={error !== undefined}
        className={cn(
          "mt-3 w-full border-0 bg-transparent text-center text-5xl font-bold text-[#F5F5F5] outline-none placeholder:text-[#A3A3A3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C1EB1D] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
          className,
        )}
        {...props}
      />
      {hint !== undefined && (
        <p id={hintId} className="mt-2 text-center text-xs text-[#A3A3A3]">
          {hint}
        </p>
      )}
      {error !== undefined && (
        <p id={errorId} className="mt-2 text-center text-xs text-[#FF5D5D]">
          {error}
        </p>
      )}
    </div>
  );
}
