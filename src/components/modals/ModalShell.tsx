"use client";

import { ArrowLeft, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { GlassCard } from "@/components/ui/GlassCard";

export interface ModalShellProps {
  readonly title: string;
  readonly titleId: string;
  readonly onClose: () => void;
  readonly onBack?: () => void;
  readonly children: ReactNode;
}

export function ModalShell({
  title,
  titleId,
  onClose,
  onBack,
  children,
}: ModalShellProps) {
  const reduced = useReducedMotion() === true;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-5"
      onClick={onClose}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduced ? 0 : 0.15, ease: "easeOut" }}
    >
      <GlassCard
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-b-none border-b-0 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:rounded-3xl sm:border-b sm:pb-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2">
            {onBack !== undefined && (
              <button
                type="button"
                aria-label="Volver"
                onClick={onBack}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#A3A3A3] transition-[transform,background-color] duration-150 ease-out hover:bg-white/10 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <h2
              id={titleId}
              className="truncate text-lg font-bold text-[#F5F5F5]"
            >
              {title}
            </h2>
          </div>
          {onBack === undefined && (
            <button
              type="button"
              aria-label="Cerrar"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#A3A3A3] transition-[transform,background-color] duration-150 ease-out hover:bg-white/10 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <X size={18} />
            </button>
          )}
        </div>
        {children}
      </GlassCard>
    </motion.div>
  );
}
