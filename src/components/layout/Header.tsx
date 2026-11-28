import { Bell } from "lucide-react";
import type { ReactNode } from "react";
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
  return (
    <header
      className={cn("flex items-center justify-between gap-4 px-5 pb-4 pt-6", className)}
    >
      <h1 className="truncate text-xl font-bold">{title}</h1>
      <div className="flex items-center gap-3">
        {action}
        {showBell && (
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#929894]"
          >
            <Bell size={20} strokeWidth={1.8} />
          </span>
        )}
      </div>
    </header>
  );
}
