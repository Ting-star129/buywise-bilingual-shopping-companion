import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function CtaSection({ title, subtitle, button }: { title: string; subtitle?: string; button: string }) {
  return (
    <section className="px-5 py-20 md:py-28">
      <div className="mx-auto max-w-5xl rounded-[2rem] bg-ink px-6 py-16 text-center text-ink-foreground md:py-24">
        <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">{title}</h2>
        {subtitle && <p className="mx-auto mt-4 max-w-xl opacity-70">{subtitle}</p>}
        <Link to="/experience" className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-95">
          {button} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
