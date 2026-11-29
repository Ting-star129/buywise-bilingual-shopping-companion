import { useEffect, useRef } from "react";
import { Eraser, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SCENARIO_IDS, type ScenarioId } from "@/lib/scenarios";
import { PRODUCTS } from "@/lib/products";
import type { ChatMessage, StepStatus } from "@/hooks/use-shopping-agent";
import { SCENARIO_IMAGES } from "@/components/site/ScenarioCard";
import { LogoMark } from "@/components/site/Logo";
import { AgentProgress } from "./AgentProgress";
import { ChatInput } from "./ChatInput";
import { ProductCard } from "./ProductCard";

type Props = {
  scenario: ScenarioId | null;
  taskTitle: string | null;
  messages: ChatMessage[];
  steps: StepStatus[];
  busy: boolean;
  cart: string[];
  initialInput: string;
  onSend: (t: string) => void;
  onClear: () => void;
  onPickScenario: (s: ScenarioId) => void;
  onToggleCart: (id: string) => void;
};

export function ChatWindow(p: Props) {
  const { t } = useI18n();
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [p.messages.length, p.busy]);
  const sc = p.scenario ? t.scenario[p.scenario] : null;
  const started = p.messages.length > 0;

  return (
    <div className="flex h-full min-w-0 flex-col">
      <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border px-4 md:px-6">
        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground">{t.exp.taskLabel}{sc ? ` · ${sc.title}` : ""}</p>
          <p className="truncate text-sm font-semibold">{p.taskTitle ?? t.exp.untitled}</p>
        </div>
        {started && (
          <button type="button" onClick={p.onClear} className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-95">
            <Eraser className="h-3.5 w-3.5" /> {t.exp.clear}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
        <div className="mx-auto max-w-3xl">
          {!started ? (
            <div className="animate-fade-up pt-4 md:pt-10">
              <LogoMark className="h-11 w-11" />
              <h1 className="mt-5 text-3xl font-semibold tracking-tight md:text-4xl">{t.exp.welcomeTitle}</h1>
              <p className="mt-3 max-w-xl text-muted-foreground">{sc ? sc.welcome : t.exp.welcomeSub}</p>
              <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {SCENARIO_IDS.map((id) => {
                  const s = t.scenario[id];
                  const active = p.scenario === id;
                  return (
                    <button key={id} type="button" onClick={() => p.onPickScenario(id)} aria-pressed={active}
                      className={`group overflow-hidden rounded-2xl border text-left transition-all active:scale-[0.98] ${active ? "border-primary ring-3 ring-primary/15" : "border-border hover:border-primary/40 hover:shadow-soft"}`}>
                      <div className="aspect-[16/10] overflow-hidden bg-surface">
                        <img src={SCENARIO_IMAGES[id]} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      </div>
                      <div className="p-3">
                        <p className="text-sm font-semibold">{s.title}</p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{s.en}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
              {sc && (
                <button type="button" onClick={() => p.onSend(sc.example)} className="mt-5 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-all hover:border-primary/40 hover:text-foreground active:scale-95">
                  <Sparkles className="h-3.5 w-3.5 text-primary" /> {sc.example}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {p.messages.map((m) =>
                m.role === "user" ? (
                  <div key={m.id} className="flex justify-end">
                    <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-sm text-ink-foreground">{m.text}</p>
                  </div>
                ) : (
                  <div key={m.id} className="flex gap-3 animate-fade-up">
                    <LogoMark className="h-8 w-8" />
                    <div className="min-w-0 flex-1 space-y-3">
                      <p className="text-sm leading-relaxed">{t.scenario[m.scenario].replyIntro}</p>
                      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                        {m.productIds.map((id) => {
                          const prod = PRODUCTS[id];
                          return prod ? <ProductCard key={id} product={prod} added={p.cart.includes(id)} onToggle={() => p.onToggleCart(id)} /> : null;
                        })}
                      </div>
                      <p className="text-sm leading-relaxed text-muted-foreground">{t.exp.replyOutro}</p>
                    </div>
                  </div>
                ),
              )}
              {(p.busy || p.steps.some((s) => s !== "pending")) && (
                <div className="flex gap-3">
                  <span className="w-8 shrink-0" />
                  <div className="min-w-0 flex-1">
                    {p.busy && <p className="mb-2 text-sm text-muted-foreground">{t.exp.thinking}</p>}
                    <AgentProgress steps={p.steps} />
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}
        </div>
      </div>

      <div className="shrink-0 px-4 pb-4 md:px-8">
        <div className="mx-auto max-w-3xl">
          <ChatInput onSend={p.onSend} disabled={p.busy} initial={p.initialInput} />
        </div>
      </div>
    </div>
  );
}
