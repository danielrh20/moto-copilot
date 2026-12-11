export function EmptyHistoryIllustration({ className }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 160 120" className={className} fill="none" aria-hidden="true">
      <rect x="18" y="20" width="124" height="84" rx="16" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.1)" />
      <g stroke="#A3A3A3" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="52" cy="74" r="12" />
        <circle cx="108" cy="74" r="12" />
        <path d="M52 74h18l10-17h16l8 10 12 7M80 57l-6 17m27-17 7 17" />
      </g>
      <circle cx="116" cy="42" r="14" fill="#C1EB1D" fillOpacity="0.14" stroke="#C1EB1D" strokeWidth="2" />
      <path d="M116 35v9m0 6h.01" stroke="#C1EB1D" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
