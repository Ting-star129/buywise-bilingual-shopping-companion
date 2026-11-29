import { useI18n } from "@/lib/i18n";
import type { Lang } from "@/lib/dictionary";

export function LanguageSwitcher() {
  const { lang, setLang } = useI18n();
  const opts: { v: Lang; label: string }[] = [{ v: "zh", label: "中文" }, { v: "en", label: "EN" }];
  return (
    <div role="group" aria-label="Language" className="flex rounded-full bg-muted p-0.5 text-xs font-medium">
      {opts.map((o) => (
        <button
          key={o.v}
          type="button"
          onClick={() => setLang(o.v)}
          aria-pressed={lang === o.v}
          className={`rounded-full px-2.5 py-1 transition-all active:scale-95 ${lang === o.v ? "bg-background text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
