
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { ScenarioId } from "@/lib/scenarios";
import plan from "@/assets/scene-plan.jpg";
import select from "@/assets/scene-select.jpg";
import price from "@/assets/puffer-cream.jpg";
import outfit from "@/assets/scene-outfit.jpg";

export const SCENARIO_IMAGES: Record<ScenarioId, string> = {
  plan,
  select,
  price,
  outfit,
};

export function ScenarioCard({ id }: { id: ScenarioId }) {
  const { t } = useI18n();
  const s = t.scenario[id];

  return (
    <Link
      to="/experience"
      search={{ scenario: id }}
      className="group relative flex flex-col overflow-hidden rounded-3xl bg-surface transition-all duration-500 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        <img
          src={SCENARIO_IMAGES[id]}
          alt={s.title}
          width={1024}
          height={1280}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold backdrop-blur">
          {s.no}
        </span>
        <span className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-background/90 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
        <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-background/92 p-3 text-sm shadow-soft backdrop-blur">
          <span className="text-muted-foreground">“</span>
          {s.example}
          <span className="text-muted-foreground">”</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-primary">
          {s.en}
        </p>
        <h3 className="mt-1 text-xl font-semibold tracking-tight">
          {s.title}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
          {s.desc}
        </p>
        <span className="mt-4 text-sm font-medium text-foreground">
          {t.scenes.try} →
        </span>
      </div>
    </Link>
  );
}
