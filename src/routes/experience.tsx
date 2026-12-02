import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Menu, PanelRightOpen } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { isScenarioId, type ScenarioId } from "@/lib/scenarios";
import { useShoppingAgent } from "@/hooks/use-shopping-agent";
import { Navbar } from "@/components/site/Navbar";
import { Sidebar } from "@/components/experience/Sidebar";
import { ChatWindow } from "@/components/experience/ChatWindow";
import { ShoppingPanel } from "@/components/experience/ShoppingPanel";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

type Search = { q?: string; scenario?: ScenarioId };

export const Route = createFileRoute("/experience")({
  validateSearch: (search: Record<string, unknown>): Search => {
    const out: Search = {};
    const q = search["q"];
    if (typeof q === "string" && q.trim()) out.q = q;
    const s = search["scenario"];
    if (isScenarioId(s)) out.scenario = s;
    return out;
  },
  head: () => ({
    meta: [
      { title: "AI 购物工作台 · BuyWise 购有谱" },
      { name: "description", content: "和购有谱一起规划购物、筛选商品、比较价格。" },
      { property: "og:title", content: "AI 购物工作台 · BuyWise 购有谱" },
      { property: "og:description", content: "你的个人 AI 购物工作台。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Experience,
});

function Experience() {
  const { t } = useI18n();
  const { q, scenario: initialScenario } = Route.useSearch();
  const agent = useShoppingAgent(initialScenario ?? null);
  const [panelOpen, setPanelOpen] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [mobileTab, setMobileTab] = useState<"chat" | "panel">("chat");
  const sentInitial = useRef(false);

  useEffect(() => {
    if (q && !sentInitial.current) { sentInitial.current = true; agent.send(q); }
  }, [q, agent]);

  // Reset only when the scenario in the URL changes later; on first load the hook already starts with it,
  // and resetting here would wipe the question carried over from the home page.
  const lastScenario = useRef(initialScenario);
  useEffect(() => {
    if (lastScenario.current === initialScenario) return;
    lastScenario.current = initialScenario;
    if (initialScenario) agent.reset(initialScenario);
  }, [initialScenario]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (s: ScenarioId) => { agent.reset(s); setDrawer(false); setMobileTab("chat"); };
  const newTask = () => { agent.reset(null); setDrawer(false); setMobileTab("chat"); };
  const sidebar = <Sidebar scenario={agent.scenario} onNewTask={newTask} onPickScenario={pick} />;
  const panel = (collapse?: () => void) => (
    <ShoppingPanel scenario={agent.scenario} taskTitle={agent.taskTitle} cart={agent.cart} steps={agent.steps} onRemove={agent.toggleCart} {...(collapse ? { onCollapse: collapse } : {})} />
  );

  return (
    <div className="flex h-dvh flex-col bg-background">
      <Navbar />
      <div className="flex items-center gap-2 border-b border-border px-3 py-2 md:hidden">
        <button type="button" onClick={() => setDrawer(true)} aria-label={t.nav.menu} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-muted active:scale-95"><Menu className="h-5 w-5" /></button>
        <div className="flex flex-1 rounded-full bg-muted p-0.5 text-sm">
          {(["chat", "panel"] as const).map((tab) => (
            <button key={tab} type="button" onClick={() => setMobileTab(tab)} aria-pressed={mobileTab === tab}
              className={`flex-1 rounded-full py-1.5 transition-all ${mobileTab === tab ? "bg-background font-medium shadow-soft" : "text-muted-foreground"}`}>
              {tab === "chat" ? t.exp.chatTab : `${t.exp.panelTab}${agent.cart.length ? ` · ${agent.cart.length}` : ""}`}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[220px] shrink-0 border-r border-border md:block">{sidebar}</aside>
        <main className={`min-w-0 flex-1 ${mobileTab === "panel" ? "hidden md:block" : ""}`}>
          <ChatWindow
            scenario={agent.scenario} taskTitle={agent.taskTitle} messages={agent.messages} steps={agent.steps} busy={agent.busy} cart={agent.cart}
            initialInput="" onSend={agent.send} onClear={agent.clearChat} onPickScenario={pick} onToggleCart={agent.toggleCart} onSwap={agent.swapProduct} onAction={agent.act}
          />
        </main>
        {mobileTab === "panel" && <div className="min-w-0 flex-1 md:hidden">{panel()}</div>}
        {panelOpen ? (
          <aside className="hidden w-[320px] shrink-0 border-l border-border lg:block">{panel(() => setPanelOpen(false))}</aside>
        ) : (
          <aside className="hidden w-12 shrink-0 flex-col items-center border-l border-border bg-surface pt-3 lg:flex">
            <button type="button" onClick={() => setPanelOpen(true)} aria-label={t.exp.expand} className="relative grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-90">
              <PanelRightOpen className="h-4 w-4" />
              {agent.cart.length > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">{agent.cart.length}</span>}
            </button>
          </aside>
        )}
      </div>

      <Sheet open={drawer} onOpenChange={setDrawer}>
        <SheetContent side="left" className="w-[260px] p-0">
          <SheetTitle className="sr-only">{t.nav.menu}</SheetTitle>
          {sidebar}
        </SheetContent>
      </Sheet>
    </div>
  );
}
