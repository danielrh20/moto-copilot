"use client";

import { motion, useReducedMotion } from "motion/react";

export function MotoIllustration({ color = "#C1EB1D", className }: { readonly color?: string; readonly className?: string }) {
  const reduced = useReducedMotion() === true;

  return (
    <svg viewBox="0 0 220 120" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="moto-body" x1="40" y1="30" x2="170" y2="90" gradientUnits="userSpaceOnUse">
          <stop stopColor={color} stopOpacity="0.9" />
          <stop offset="1" stopColor={color} stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="104" rx="72" ry="8" fill={color} fillOpacity="0.12" />
      <g stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="56" cy="82" r="20" />
        <circle cx="164" cy="82" r="20" />
        <path d="M56 82h30l16-28h26l14 16 22 12M102 54l-10 28m44-28 12 28" />
        <path d="M96 42h20l8 12H92l4-12Z" fill="url(#moto-body)" stroke="none" />
        <path d="M76 82l16-28m30 0 24 0 8 12" />
        <path d="M138 42h18l6 10h-18" />
      </g>
      <g stroke={color} strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round">
        <motion.g
          animate={reduced ? undefined : { rotate: 360 }}
          transition={reduced ? undefined : { repeat: Infinity, duration: 5, ease: "linear" }}
          style={{ originX: "56px", originY: "82px" }}
        >
          <circle cx="56" cy="82" r="8" />
          <path d="M56 74v16M48 82h16" />
        </motion.g>
        <motion.g
          animate={reduced ? undefined : { rotate: 360 }}
          transition={reduced ? undefined : { repeat: Infinity, duration: 5, ease: "linear" }}
          style={{ originX: "164px", originY: "82px" }}
        >
          <circle cx="164" cy="82" r="8" />
          <path d="M164 74v16M156 82h16" />
        </motion.g>
      </g>
      <circle cx="148" cy="30" r="5" fill={color} />
      <path d="M148 30l18-10" stroke={color} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
