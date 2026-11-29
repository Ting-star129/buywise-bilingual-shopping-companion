import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Navbar() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const linkCls = "rounded-full px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground";
  const activeCls = "text-foreground font-medium";
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          <Link to="/" className={linkCls} activeProps={{ className: activeCls }} activeOptions={{ exact: true }}>{t.nav.home}</Link>
          <Link to="/about" className={linkCls} activeProps={{ className: activeCls }}>{t.nav.about}</Link>
        </nav>
        <div className="flex items-center gap-2 md:gap-3">
          <LanguageSwitcher />
          <Link to="/experience" className="hidden rounded-full bg-ink px-4 py-2 text-sm font-medium text-ink-foreground transition-all hover:opacity-85 active:scale-95 sm:inline-flex">
            {t.nav.start}
          </Link>
          <button type="button" onClick={() => setOpen((v) => !v)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-muted md:hidden" aria-label={t.nav.menu}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="flex flex-col gap-1 border-t border-border px-5 py-3 md:hidden" onClick={() => setOpen(false)}>
          <Link to="/" className="rounded-lg px-3 py-2.5 text-sm hover:bg-muted">{t.nav.home}</Link>
          <Link to="/about" className="rounded-lg px-3 py-2.5 text-sm hover:bg-muted">{t.nav.about}</Link>
          <Link to="/experience" className="mt-1 rounded-full bg-ink px-4 py-2.5 text-center text-sm font-medium text-ink-foreground">{t.nav.start}</Link>
        </nav>
      )}
    </header>
  );
}
