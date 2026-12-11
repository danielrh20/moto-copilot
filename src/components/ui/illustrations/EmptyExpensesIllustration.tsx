export function EmptyExpensesIllustration({ className }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 160 120" className={className} fill="none" aria-hidden="true">
      <ellipse cx="80" cy="102" rx="46" ry="8" fill="#C1EB1D" fillOpacity="0.12" />
      <path d="M48 52c0-13.255 14.327-24 32-24s32 10.745 32 24v22c0 13.255-14.327 24-32 24s-32-10.745-32-24V52Z" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
      <path d="M48 52c0 13.255 14.327 24 32 24s32-10.745 32-24" stroke="#C1EB1D" strokeOpacity="0.7" strokeWidth="2.5" />
      <rect x="72" y="18" width="16" height="10" rx="3" fill="#C1EB1D" fillOpacity="0.25" stroke="#C1EB1D" strokeWidth="2" />
      <path d="M80 40v44M72 50c0-4 3.5-7 8-7s8 2.5 8 6c0 8-16 5-16 13 0 3.5 3.5 7 8 7s8-2.5 8-6" stroke="#C1EB1D" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
