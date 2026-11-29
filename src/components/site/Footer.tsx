import { useI18n } from "@/lib/i18n";
import { Logo } from "./Logo";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-border px-5 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <Logo />
        <p className="text-sm text-muted-foreground">{t.footer.tagline} · {t.footer.demo}</p>
      </div>
    </footer>
  );
}
