import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { SCENARIO_IDS } from "@/lib/scenarios";
import { Navbar } from "@/components/site/Navbar";
import { HeroSection } from "@/components/site/HeroSection";
import { ScenarioCard } from "@/components/site/ScenarioCard";
import { WorkflowSteps } from "@/components/site/WorkflowSteps";
import { CtaSection } from "@/components/site/CtaSection";
import { Footer } from "@/components/site/Footer";
import { SectionHeading } from "@/components/site/SectionHeading";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BuyWise 购有谱 · Your Personal AI Shopping Agent" },
      { name: "description", content: "购物这件事，交给更懂你的 AI。从需求规划、商品筛选到优惠比价，购有谱帮你完成每一次购物决策。" },
      { property: "og:title", content: "BuyWise 购有谱 · Your Personal AI Shopping Agent" },
      { property: "og:description", content: "购物这件事，交给更懂你的 AI。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <section className="px-5 py-20 md:py-28">
          <div className="mx-auto max-w-7xl">
            <SectionHeading title={t.scenes.title} subtitle={t.scenes.subtitle} />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SCENARIO_IDS.map((id) => <ScenarioCard key={id} id={id} />)}
            </div>
          </div>
        </section>
        <section className="bg-surface px-5 py-20 md:py-28">
          <div className="mx-auto max-w-6xl">
            <SectionHeading title={t.workflow.title} />
            <WorkflowSteps />
          </div>
        </section>
        <CtaSection title={t.cta.title} subtitle={t.cta.subtitle} button={t.cta.button} />
      </main>
      <Footer />
    </div>
  );
}
