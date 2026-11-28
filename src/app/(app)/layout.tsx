import { Suspense, type ReactNode } from "react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { BottomNav } from "@/components/layout/BottomNav";

export const instant = false;

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#0A0A0A]" />}>
      <AuthGuard />
      <div className="min-h-dvh bg-[#0A0A0A] text-[#F5F5F5]">
        <main className="mx-auto w-full max-w-md px-5 pb-24">{children}</main>
        <BottomNav />
      </div>
    </Suspense>
  );
}
