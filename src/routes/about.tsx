import { createFileRoute } from "@tanstack/react-router";
import { Layers, HelpCircle, Percent, UserX, ArrowRight, Search, Zap, Target, Eye } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SCENARIO_IDS } from "@/lib/scenarios";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { CtaSection } from "@/components/site/CtaSection";
import { SectionHeading } from "@/components/site/SectionHeading";
import { SCENARIO_IMAGES } from "@/components/site/ScenarioCard";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "产品介绍 · BuyWise 购有谱" },
      { name: "description", content: "购有谱是一款 AI Personal Shopping Agent，理解需求、拆解任务、比较价格并持续优化推荐。" },
      { property: "og:title", content: "产品介绍 · BuyWise 购有谱" },
      { property: "og:description", content: "A smarter way to shop. 让购物，从搜索商品变成解决需求。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const PAIN_ICONS = [Layers, HelpCircle, Percent, UserX];
const VALUE_ICONS = [Search, Zap, Target, Eye];

function About() {
  const { t } = useI18n();
  const a = t.about;
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <section className="px-5 pb-16 pt-20 text-center md:pt-28">
          <div className="mx-auto max-w-4xl animate-fade-up">
            <p className="text-sm font-medium text-primary">{a.eyebrow}</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight md:text-6xl">{a.title}</h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">{a.intro}</p>
          </div>
        </section>

        <section className="px-5 py-16 md:py-24">
          <div className="mx-auto max-w-6xl">
            <SectionHeading title={a.painTitle} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {a.pains.map((p, i) => {
                const Icon = PAIN_ICONS[i] ?? Layers;
                return (
                  <div key={p.title} className="rounded-3xl bg-surface p-6">
                    <Icon className="h-6 w-6 text-primary" />
                    <h3 className="mt-6 text-lg font-semibold">{p.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="px-5 py-16 md:py-24">
          <div className="mx-auto max-w-6xl">
            <SectionHeading title={a.capTitle} />
            <div className="grid gap-5 md:grid-cols-2">
              {SCENARIO_IDS.map((id, i) => (
                <div key={id} className="flex overflow-hidden rounded-3xl border border-border bg-card">
                  <img src={SCENARIO_IMAGES[id]} alt="" loading="lazy" className="w-32 shrink-0 object-cover sm:w-44" />
                  <div className="p-6">
                    <p className="text-xs font-medium uppercase tracking-wider text-primary">{t.scenario[id].en}</p>
                    <h3 className="mt-1 text-xl font-semibold">{t.scenario[id].title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a.caps[i]}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-surface px-5 py-20 md:py-28">
          <div className="mx-auto max-w-6xl">
            <SectionHeading eyebrow="Understand → Clarify → Plan → Search → Evaluate → Compare → Recommend → Optimize" title={a.agentTitle} subtitle={a.agentSub} />
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {a.agentSteps.map((s, i) => (
                <li key={s} className="relative rounded-2xl border border-border bg-background p-5 shadow-soft">
                  <span className="text-xs font-semibold text-primary">0{i + 1}</span>
                  <p className="mt-2 font-semibold">{s}</p>
                  {i < a.agentSteps.length - 1 && <ArrowRight className="absolute right-3 top-5 h-4 w-4 text-muted-foreground/50" />}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="px-5 py-16 md:py-24">
          <div className="mx-auto max-w-6xl">
            <SectionHeading title={a.valueTitle} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {a.values.map((v, i) => {
                const Icon = VALUE_ICONS[i] ?? Search;
                return (
                  <div key={v.title} className="text-center">
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-soft"><Icon className="h-6 w-6 text-primary" /></span>
                    <h3 className="mt-4 text-lg font-semibold">{v.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{v.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <CtaSection title={a.cta} button={t.nav.start} />
      </main>
      <Footer />
    </div>
  );
}
