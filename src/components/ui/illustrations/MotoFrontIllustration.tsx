export function MotoFrontIllustration({ className, color = "#C1EB1D" }: { readonly className?: string; readonly color?: string }) {
  return (
    <svg viewBox="0 0 220 180" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="front-body" x1="110" y1="30" x2="110" y2="140" gradientUnits="userSpaceOnUse">
          <stop stopColor={color} stopOpacity="0.9" />
          <stop offset="1" stopColor={color} stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="162" rx="58" ry="8" fill={color} fillOpacity="0.12" />
      <g stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M72 52c8-18 24-28 38-28s30 10 38 28" />
        <path d="M72 52l-10 20m86-20 10 20" />
        <rect x="86" y="48" width="48" height="24" rx="10" fill="url(#front-body)" stroke="none" />
        <path d="M86 58h48" />
        <path d="M92 72l-10 34m46-34 10 34" />
        <path d="M82 106h56l8 18H74l8-18Z" />
        <path d="M110 72v52" />
        <circle cx="110" cy="138" r="18" />
        <circle cx="110" cy="138" r="7" strokeOpacity="0.55" strokeWidth="2" />
      </g>
      <g stroke={color} strokeOpacity="0.65" strokeWidth="2.5">
        <path d="M54 58c-10 2-18 8-22 16" />
        <path d="M166 58c10 2 18 8 22 16" />
      </g>
      <circle cx="110" cy="34" r="5" fill={color} />
    </svg>
  );
}
