"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  getOnboardingDraftSnapshot,
  saveOnboardingDraft,
} from "@/features/onboarding/onboardingDraft";

export function StartOnboardingLink({
  className,
  children,
}: {
  readonly className?: string;
  readonly children: ReactNode;
}) {
  function handleClick() {
    saveOnboardingDraft({ ...getOnboardingDraftSnapshot(), step: 1 });
  }

  return (
    <Link href="/onboarding" onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}
