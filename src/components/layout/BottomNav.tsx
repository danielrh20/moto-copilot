"use client";

import { Bike, History, Home, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const items = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/historial", label: "Historial", icon: History },
  { href: "/moto", label: "Mi Moto", icon: Bike },
  { href: "/usuario", label: "Usuario", icon: User },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-28 bg-gradient-to-t from-[#131313] via-[#131313]/70 to-transparent"
      />

      <nav
        aria-label="Navegación principal"
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-50 -translate-x-1/2"
      >
        <ul className="flex items-center gap-1 rounded-full border border-white/10 bg-[#131313]/80 p-2 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl">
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
                    "relative flex h-12 w-16 items-center justify-center rounded-full",
                    "transition-all duration-200 ease-out",
                    "active:scale-95",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C1EB1D]",
                    "motion-reduce:transition-none motion-reduce:active:scale-100",
                    active
                      ? "bg-[#C1EB1D] text-[#131313] shadow-[0_0_18px_rgba(193,235,29,0.3)]"
                      : "text-[#A3A3A3] hover:bg-white/5 hover:text-[#F9F9F9]",
                  )}
                >
                  <Icon size={22} strokeWidth={1.9} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
