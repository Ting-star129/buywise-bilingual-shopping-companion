import { useEffect, useRef } from "react";
import { Eraser, Sparkles, CheckCircle2, TrendingDown } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SCENARIO_IDS, type ScenarioId } from "@/lib/scenarios";
import { PRODUCTS } from "@/lib/products";
import { OUTFIT_WARDROBE, OUTFIT_GAPS } from "@/lib/products";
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

// 比价结论卡片
function PriceVerdict({
  bestPlatform,
  bestFinal,
  saving,
  lang,
  t,
}: {
  bestPlatform: string;
  bestFinal: number;
  saving: number;
  lang: "zh" | "en";
  t: ReturnType<typeof useI18n>["t"];
}) {
  const platformLabel = t.platforms[bestPlatform as keyof typeof t.platforms] ?? bestPlatform;
  return (
    <div className="rounded-2xl border border-primary/20 bg-primary-soft px-4 py-3">
      <div className="flex items-start gap-2">
        <TrendingDown className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div>
          <p className="text-sm font-semibold text-primary">
            {lang === "zh"
              ? `购有谱建议：在 ${platformLabel} 购买最划算`
              : `BuyWise pick: best deal on ${platformLabel}`}
          </p>
          <p className="mt-0.5 text-sm text-foreground">
            {lang === "zh"
              ? `到手价 ¥${bestFinal}，比最贵平台节省 ¥${saving}`
              : `Final price ¥${bestFinal}, saves ¥${saving} vs the most expensive`}
          </p>
        </div>
      </div>
    </div>
  );
}

// 比价表格
function PriceTable({
  rows,
  bestPlatform,
  t,
  lang,
}: {
  rows: { platform: string; price: number; coupon: number; reduction: number; final: number }[];
  bestPlatform: string;
  t: ReturnType<typeof useI18n>["t"];
  lang: "zh" | "en";
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-surface text-left text-xs text-muted-foreground">
            <th className="px-3 py-2">{lang === "zh" ? "平台" : "Platform"}</th>
            <th className="px-3 py-2">{lang === "zh" ? "原价" : "List"}</th>
            <th className="px-3 py-2">{lang === "zh" ? "优惠" : "Off"}</th>
            <th className="px-3 py-2 font-semibold text-foreground">{lang === "zh" ? "到手价" : "Final"}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const isBest = r.platform === bestPlatform;
            const totalOff = r.coupon + r.reduction;
            return (
              <tr key={r.platform} className={`border-b border-border last:border-0 ${isBest ? "bg-primary-soft" : ""}`}>
                <td className="px-3 py-2.5">
                  <span className="flex items-center gap-1.5">
                    {isBest && <CheckCircle2 className="h-3.5 w-3.5 text-primary" />}
                    <span className={isBest ? "font-medium text-primary" : ""}>
                      {t.platforms[r.platform as keyof typeof t.platforms] ?? r.platform}
                    </span>
                  </span>
                </td>
                <td className="px-3 py-2.5 text-muted-foreground">¥{r.price}</td>
                <td className="px-3 py-2.5 text-muted-foreground">
                  {totalOff > 0 ? `-¥${totalOff}` : "—"}
                </td>
                <td className={`px-3 py-2.5 font-semibold ${isBest ? "text-primary" : ""}`}>
                  ¥{r.final}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// outfit 三段结构
function OutfitReply({
  wardrobe,
  gaps,
  cart,
  onToggleCart,
  lang,
  t,
}: {
  wardrobe: typeof OUTFIT_WARDROBE;
  gaps: typeof OUTFIT_GAPS;
  cart: string[];
  onToggleCart: (id: string) => void;
  lang: "zh" | "en";
  t: ReturnType<typeof useI18n>["t"];
}) {
  return (
    <div className="space-y-5">
      {/* 第一段：现有搭配方案 */}
      <div>
        <p className="mb-2 text-sm font-medium">
          {lang === "zh" ? "你现有的单品可以这样搭：" : "Here's what you can build from what you own:"}
        </p>
        <div className="rounded-2xl border border-border bg-surface p-3">
          <ul className="space-y-2">
            {wardrobe.map((item) => {
              const prod = PRODUCTS[item.id];
              if (!prod) return null;
              return (
                <li key={item.id} className="flex items-center gap-3">
                  <img src={prod.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">{item.role[lang]}</p>
                    <p className="truncate text-sm font-medium">{prod.name[lang]}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* 第二段 + 第三段：缺口分析 + 补缺推荐 */}
      {gaps.map((gap, i) => (
        <div key={i}>
          <div className="mb-2 rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2.5">
            <p className="text-sm font-medium text-amber-800">
              {lang === "zh" ? `缺少：${gap.gap.zh}` : `Missing: ${gap.gap.en}`}
            </p>
            <p className="mt-0.5 text-xs text-amber-700">{gap.reason[lang]}</p>
            <p className="mt-0.5 text-xs font-medium text-amber-800">✦ {gap.unlocks[lang]}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {gap.productIds.map((id) => {
              const prod = PRODUCTS[id];
              return prod ? (
                <ProductCard key={id} product={prod} added={cart.includes(id)} onToggle={() => onToggleCart(id)} />
              ) : null;
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ChatWindow(p: Props) {
  const { t, lang } = useI18n();
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [p.messages.length, p.busy]);
  const sc = p.scenario ? t.scenario[p.scenario] : null;
  const started = p.messages.length > 0;

  return (
    <div className="flex h-full min-w-0 flex-col">
      {/* 顶部栏 */}
      <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border px-4 md:px-6">
        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground">
            {t.exp.taskLabel}
            {sc ? ` · ${sc.title}` : ""}
          </p>
          <p className="truncate text-sm font-semibold">{p.taskTitle ?? t.exp.untitled}</p>
        </div>
        {started && (
          <button
            type="button"
            onClick={p.onClear}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-95"
          >
            <Eraser className="h-3.5 w-3.5" /> {t.exp.clear}
          </button>
        )}
      </div>

      {/* 消息区域 */}
      <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
        <div className="mx-auto max-w-3xl">
          {!started ? (
            <div className="animate-fade-up pt-4 md:pt-10">
              <LogoMark className="h-11 w-11" />
              <h1 className="mt-5 text-3xl font-semibold tracking-tight md:text-4xl">
                {t.exp.welcomeTitle}
              </h1>
              <p className="mt-3 max-w-xl text-muted-foreground">
                {sc ? sc.welcome : t.exp.welcomeSub}
              </p>
              <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {SCENARIO_IDS.map((id) => {
                  const s = t.scenario[id];
                  const active = p.scenario === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => p.onPickScenario(id)}
                      aria-pressed={active}
                      className={`group overflow-hidden rounded-2xl border text-left transition-all active:scale-[0.98] ${
                        active
                          ? "border-primary ring-3 ring-primary/15"
                          : "border-border hover:border-primary/40 hover:shadow-soft"
                      }`}
                    >
                      <div className="aspect-[16/10] overflow-hidden bg-surface">
                        <img
                          src={SCENARIO_IMAGES[id]}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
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
                <button
                  type="button"
                  onClick={() => p.onSend(sc.example)}
                  className="mt-5 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-all hover:border-primary/40 hover:text-foreground active:scale-95"
                >
                  <Sparkles className="h-3.5 w-3.5 text-primary" /> {sc.example}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {p.messages.map((m) =>
                m.role === "user" ? (
                  <div key={m.id} className="flex justify-end">
                    <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-sm text-ink-foreground">
                      {m.text}
                    </p>
                  </div>
                ) : (
                  <div key={m.id} className="flex gap-3 animate-fade-up">
                    <LogoMark className="h-8 w-8" />
                    <div className="min-w-0 flex-1 space-y-3">
                      <p className="text-sm leading-relaxed">
                        {t.scenario[m.scenario].replyIntro}
                      </p>

                      {/* outfit 场景：三段结构 */}
                      {m.scenario === "outfit" ? (
                        <OutfitReply
                          wardrobe={OUTFIT_WARDROBE}
                          gaps={OUTFIT_GAPS}
                          cart={p.cart}
                          onToggleCart={p.onToggleCart}
                          lang={lang}
                          t={t}
                        />
                      ) : m.scenario === "price" && m.priceData ? (
                        /* price 场景：结论卡片 + 比价表 */
                        <div className="space-y-3">
                          <PriceVerdict
                            bestPlatform={m.priceData.bestPlatform}
                            bestFinal={m.priceData.bestFinal}
                            saving={m.priceData.saving}
                            lang={lang}
                            t={t}
                          />
                          <PriceTable
                            rows={m.priceData.rows}
                            bestPlatform={m.priceData.bestPlatform}
                            t={t}
                            lang={lang}
                          />
                          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                            {m.productIds.map((id) => {
                              const prod = PRODUCTS[id];
                              return prod ? (
                                <ProductCard
                                  key={id}
                                  product={prod}
                                  added={p.cart.includes(id)}
                                  onToggle={() => p.onToggleCart(id)}
                                />
                              ) : null;
                            })}
                          </div>
                        </div>
                      ) : (
                        /* 其他场景：商品卡片网格 */
                        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                          {m.productIds.map((id) => {
                            const prod = PRODUCTS[id];
                            return prod ? (
                              <ProductCard
                                key={id}
                                product={prod}
                                added={p.cart.includes(id)}
                                onToggle={() => p.onToggleCart(id)}
                              />
                            ) : null;
                          })}
                        </div>
                      )}

                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {t.exp.replyOutro}
                      </p>
                    </div>
                  </div>
                ),
              )}

              {(p.busy || p.steps.some((s) => s !== "pending")) && (
                <div className="flex gap-3">
                  <span className="w-8 shrink-0" />
                  <div className="min-w-0 flex-1">
                    {p.busy && (
                      <p className="mb-2 text-sm text-muted-foreground">{t.exp.thinking}</p>
                    )}
                    <AgentProgress steps={p.steps} />
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}
        </div>
      </div>

      {/* 输入框 */}
      <div className="shrink-0 px-4 pb-4 md:px-8">
        <div className="mx-auto max-w-3xl">
          <ChatInput onSend={p.onSend} disabled={p.busy} initial={p.initialInput} />
        </div>
      </div>
    </div>
  );
}import { useEffect, useRef } from "react";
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
