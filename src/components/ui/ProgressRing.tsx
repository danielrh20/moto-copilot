"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils/cn";

export interface ProgressRingProps {
  readonly progress: number;
  readonly color?: string;
  readonly size?: number;
  readonly strokeWidth?: number;
  readonly label?: string;
  readonly display?: string;
  readonly displayClassName?: string;
  readonly caption?: string;
  readonly valueText?: string;
  readonly className?: string;
}

function clampProgress(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(100, Math.max(0, value));
}

export function ProgressRing({
  progress,
  color = "#C1EB1D",
  size = 112,
  strokeWidth = 10,
  label = "Progreso",
  display,
  displayClassName,
  caption,
  valueText,
  className,
}: ProgressRingProps) {
  const reducedMotion = useReducedMotion() === true;
  const clamped = clampProgress(progress);
  const center = size / 2;
  const radius = center - strokeWidth / 2;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      aria-valuetext={valueText}
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="h-full w-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(255, 255, 255, 0.10)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          initial={reducedMotion ? false : { strokeDashoffset: 1 }}
          animate={{ strokeDashoffset: 1 - clamped / 100 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { type: "spring", bounce: 0, duration: 0.85 }
          }
        />
      </svg>
      <span
        aria-hidden="true"
        className="absolute inset-0 flex flex-col items-center justify-center gap-0.5"
      >
        <span
          className={cn(
            "font-bold text-[#F5F5F5]",
            displayClassName ?? "text-2xl",
          )}
        >
          {display ?? `${Math.round(clamped)}%`}
        </span>
        {caption !== undefined && (
          <span className="text-[11px] font-medium leading-none text-[#A3A3A3]">
            {caption}
          </span>
        )}
      </span>
    </div>
  );
}
