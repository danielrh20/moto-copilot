import type { ReactNode } from "react";
import { BottomNav } from "@/components/layout/BottomNav";

export const instant = false;

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#0A0A0A] text-[#F5F5F5]">
      <main className="mx-auto w-full max-w-md px-5 pb-28 pt-[calc(env(safe-area-inset-top,0px)+4.5rem)]">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
