"use client";

import { Bell, Menu } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface HeaderProps {
  readonly title: string;
  readonly showBell?: boolean;
  readonly showMenu?: boolean;
  readonly bellBadge?: boolean;
  readonly action?: ReactNode;
  readonly className?: string;
}

export function Header({
  title,
  showBell = false,
  showMenu = false,
  bellBadge = false,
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
      <h1 className="truncate text-[28px] font-bold leading-tight tracking-tight">{title}</h1>
      <div className="flex items-center gap-2">
        {action}
        {showMenu && (
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/5 bg-[#1A1A1A] text-[#A3A3A3]"
          >
            <Menu size={18} strokeWidth={1.8} />
          </span>
        )}
        {showBell && (
          <span
            aria-hidden="true"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/5 bg-[#1A1A1A] text-[#A3A3A3]"
          >
            <Bell size={18} strokeWidth={1.8} />
            {bellBadge && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#C1EB1D]" />
            )}
          </span>
        )}
      </div>
    </header>
  );
}
