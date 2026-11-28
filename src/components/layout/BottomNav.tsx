"use client";

import { Bike, History, Home, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const items = [
  { href: "/home", label: "Inicio", icon: Home },
  { href: "/history", label: "Historial", icon: History },
  { href: "/moto", label: "Mi moto", icon: Bike },
  { href: "/settings", label: "Ajustes", icon: Settings },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2"
    >
      <ul className="flex items-center gap-1 rounded-full border border-white/10 bg-[#1A1A1A]/80 p-2 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md">
        {items.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-12 w-12 items-center justify-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D] motion-reduce:transition-none",
                  active
                    ? "bg-[#C1EB1D]/10 text-[#C1EB1D]"
                    : "text-[#929894] hover:text-[#F5F5F5]",
                )}
              >
                <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 h-1 w-1 rounded-full bg-[#C1EB1D]"
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
