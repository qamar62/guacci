export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  // Cloche + cutlery mark, inspired by the Guacci logo
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M8 34h32" strokeLinecap="round" />
      <path d="M11 34c0-8 6-14 13-14s13 6 13 14" />
      <path d="M24 20v-3" strokeLinecap="round" />
      <circle cx="24" cy="15.5" r="1.6" />
      <path d="M18 34V24M21 34V22M27 34V22M30 34V24" strokeOpacity=".55" />
    </svg>
  );
}

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${light ? "text-gold-light" : "text-gold-dark"}`}>
      <LogoMark className="h-9 w-9" />
      <span className="flex flex-col leading-none" dir="ltr">
        <span className={`font-latin text-xl font-semibold tracking-[0.18em] ${light ? "text-cream" : "text-ink"}`}>GUACCI</span>
        {!compact && (
          <span className="mt-1 flex items-center gap-1.5 text-[9px] tracking-[0.45em] text-gold">
            <span className="h-px w-3 bg-gold/70" />BUFFET<span className="h-px w-3 bg-gold/70" />
          </span>
        )}
      </span>
    </span>
  );
}
