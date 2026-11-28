"use client";

import { Bell } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface HeaderProps {
  readonly title: string;
  readonly showBell?: boolean;
  readonly action?: ReactNode;
  readonly className?: string;
}

export function Header({
  title,
  showBell = false,
  action,
  className,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);

    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      className={cn(
        "fixed left-0 top-0 z-50 flex w-full items-center justify-between gap-4 border-b px-5 pb-2 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] transition-colors duration-200 motion-reduce:transition-none",
        scrolled
          ? "border-white/5 bg-[#0A0A0A]/80 backdrop-blur-md"
          : "border-transparent bg-transparent",
        className,
      )}
    >
      <h1 className="truncate text-xl font-bold">{title}</h1>
      <div className="flex items-center gap-3">
        {action}
        {showBell && (
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#929894]"
          >
            <Bell size={19} strokeWidth={1.8} />
          </span>
        )}
      </div>
    </header>
  );
}
