
"use client";

import { Bike, History, Home, User, Wrench } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const items = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/mantenimiento", label: "Mantenimiento", icon: Wrench },
  { href: "/historial", label: "Historial", icon: History },
  { href: "/moto", label: "Mi Moto", icon: Bike },
  { href: "/usuario", label: "Usuario", icon: User },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <>
      {/* Background protection */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-28 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/70 to-transparent"
      />

      {/* Main navigation */}
      <nav
        aria-label="Navegación principal"
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-50 -translate-x-1/2"
      >
        <ul className="flex items-center gap-1 rounded-full border border-white/10 bg-[#1A1A1A]/65 p-2 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl">
          {items.map((item) => {
            const active =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`);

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
                      ? "bg-[#C1EB1D]/10 text-[#C1EB1D]"
                      : "text-[#929894] hover:bg-white/5 hover:text-[#F5F5F5]"
                  )}
                >
                  <Icon
                    size={22}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />

                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute bottom-1 h-1 w-1 rounded-full bg-[#C1EB1D]",
                      "transition-all duration-200",
                      active
                        ? "scale-100 opacity-100"
                        : "scale-0 opacity-0"
                    )}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
