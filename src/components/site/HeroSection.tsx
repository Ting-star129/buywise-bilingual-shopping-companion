import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUp, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function HeroSection() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const go = (text: string) => {
    const v = text.trim();
    navigate({ to: "/experience", search: v ? { q: v } : {} });
  };
  return (
    <section className="relative overflow-hidden px-5 pb-20 pt-20 md:pb-28 md:pt-28">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-primary-soft blur-3xl" />
      <div className="mx-auto max-w-4xl text-center animate-fade-up">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" /> {t.hero.eyebrow}
        </span>
        <h1 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl md:text-7xl">
          {t.hero.title1}
          <br />
          <span className="text-primary">{t.hero.title2}</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground md:text-lg">{t.hero.subtitle}</p>

        <form
          onSubmit={(e) => { e.preventDefault(); go(q); }}
          className="mx-auto mt-10 max-w-3xl rounded-3xl border border-border bg-background p-3 text-left shadow-lift transition-shadow focus-within:border-primary/40"
        >
          <textarea
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go(q); } }}
            rows={3}
            aria-label={t.hero.button}
            placeholder={t.hero.placeholder}
            className="w-full resize-none bg-transparent px-3 py-2 text-[15px] leading-relaxed outline-hidden placeholder:text-muted-foreground/70"
          />
          <div className="flex items-center justify-between gap-3 px-2 pb-1">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="hidden sm:inline">{t.hero.platforms}</span>
              {(["douyin", "xhs", "taobao", "jd"] as const).map((p) => (
                <span key={p} className="rounded-full bg-muted px-2 py-0.5">{t.platforms[p]}</span>
              ))}
            </div>
            <button type="submit" className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-95">
              {t.hero.button} <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </form>

        <div className="mx-auto mt-5 flex max-w-3xl flex-wrap justify-center gap-2">
          {t.hero.suggestions.map((s) => (
            <button key={s} type="button" onClick={() => go(s)} className="rounded-full border border-border bg-background px-4 py-2 text-sm text-muted-foreground transition-all hover:border-primary/40 hover:text-foreground active:scale-95">
              {s}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
