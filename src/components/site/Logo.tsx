import { Link } from "@tanstack/react-router";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <span className={`inline-grid shrink-0 place-items-center rounded-[10px] bg-ink text-ink-foreground ${className}`}>
      <svg viewBox="0 0 24 24" className="h-[60%] w-[60%]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M5 8h14l-1.2 10.2A2 2 0 0 1 15.8 20H8.2a2 2 0 0 1-2-1.8L5 8Z" />
        <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
        <path d="m10 14 1.6 1.6L14.5 12.5" className="text-primary" stroke="var(--primary-soft)" />
      </svg>
    </span>
  );
}

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-80" aria-label="BuyWise 购有谱">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold tracking-tight">BuyWise</span>
        <span className="mt-0.5 text-[11px] text-muted-foreground">购有谱</span>
      </span>
    </Link>
  );
}
