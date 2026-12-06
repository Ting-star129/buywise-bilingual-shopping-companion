
import { useEffect, useRef } from "react";
import { Eraser, Sparkles, CheckCircle2, TrendingDown } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SCENARIO_IDS, type ScenarioId } from "@/lib/scenarios";
import { PRODUCTS } from "@/lib/products";
import type { DynamicOutfitResult } from "@/lib/agent/outfit";
import type { ChatMessage, StepStatus } from "@/hooks/use-shopping-agent";
import { alternatives, availableActions, type QuickAction } from "@/lib/quick-actions";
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
  onSwap: (messageId: number, productId: string) => void;
  onAction: (action: QuickAction, label: string) => void;
};

// 无匹配商品提示
function EmptyProducts({ lang }: { lang: "zh" | "en" }) {
  return (
    <div className="col-span-full rounded-2xl border border-border bg-surface p-5">
      <p className="text-sm font-medium">
        {lang === "zh"
          ? "暂时没有找到符合条件的商品"
          : "No products match your current filters"}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        {lang === "zh"
          ? "当前商品库中没有同时满足品类和预算要求的商品。你可以适当提高预算，或调整商品品类。"
          : "No products in the current catalog meet both your category and budget requirements. Try increasing your budget or changing the category."}
      </p>
    </div>
  );
}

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

// 动态穿搭推荐
function OutfitReply({
  outfit,
  cart,
  onToggleCart,
  lang,
}: {
  outfit: DynamicOutfitResult;
  cart: string[];
  onToggleCart: (id: string) => void;
  lang: "zh" | "en";
}) {
  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-medium">
          {lang === "zh" ? "你已有的衣橱单品" : "Your existing wardrobe"}
        </p>

        <div className="rounded-2xl border border-border bg-surface p-3">
          {outfit.owned.length > 0 ? (
            <ul className="space-y-3">
              {outfit.owned.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {lang === "zh" ? "已有单品" : "Owned item"}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                    {item.category}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              {lang === "zh"
                ? "暂时没有识别到明确的已有衣物，请补充衣橱信息。"
                : "No specific wardrobe items identified. Please describe your wardrobe."}
            </p>
          )}
        </div>

        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          {outfit.summary[lang]}
        </p>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">
          {lang === "zh" ? "穿搭缺口分析" : "Outfit gap analysis"}
        </p>

        {outfit.gaps.length > 0 ? (
          <div className="space-y-3">
            {outfit.gaps.map((gap) => (
              <div
                key={gap.category}
                className="rounded-2xl border border-amber-200 bg-amber-50 px-3 py-3"
              >
                <p className="text-sm font-medium text-amber-800">
                  {lang === "zh"
                    ? `还缺少：${gap.label.zh}`
                    : `Missing: ${gap.label.en}`}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-amber-700">
                  {gap.reason[lang]}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-surface p-3">
            <p className="text-sm text-muted-foreground">
              {lang === "zh"
                ? "目前没有发现明显的品类缺口，可以优先使用现有衣物搭配。"
                : "No obvious category gaps. You can prioritise styling with your existing clothes."}
            </p>
          </div>
        )}
      </div>

      {outfit.gaps.some((gap) => gap.productIds.length > 0) && (
        <div>
          <p className="mb-2 text-sm font-medium">
            {lang === "zh" ? "为你推荐补缺单品" : "Recommended additions"}
          </p>

          <div className="space-y-4">
            {outfit.gaps.map((gap) => {
              const products = gap.productIds
                .map((id) => PRODUCTS[id])
                .filter(Boolean);

              if (products.length === 0) return null;

              return (
                <div key={gap.category}>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    {lang === "zh"
                      ? `补充${gap.label.zh}`
                      : `Add ${gap.label.en}`}
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    {products.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        added={cart.includes(product.id)}
                        onToggle={() => onToggleCart(product.id)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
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
  const lastId = p.messages[p.messages.length - 1]?.id;

  return (
    <div className="flex h-full min-w-0 flex-col">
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
                        {m.note ? t.exp.actionReply[m.note] : t.scenario[m.scenario].replyIntro}
                      </p>

                      {m.scenario === "outfit" ? (
                        m.outfit ? (
                          <OutfitReply
                            outfit={m.outfit}
                            cart={p.cart}
                            onToggleCart={p.onToggleCart}
                            lang={lang}
                          />
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            {lang === "zh"
                              ? "暂时无法生成穿搭分析，请补充衣橱信息。"
                              : "Unable to generate outfit analysis yet."}
                          </p>
                        )
                      ) : m.scenario === "price" && m.priceData ? (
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
                            {m.productIds.length === 0 ? (
                              <EmptyProducts lang={lang} />
                            ) : (
                              m.productIds.map((id) => {
                                const prod = PRODUCTS[id];
                                return prod ? (
                                  <ProductCard
                                    key={id}
                                    product={prod}
                                    added={p.cart.includes(id)}
                                    onToggle={() => p.onToggleCart(id)}
                                    {...(alternatives(id, m.productIds, m.filters).length > 0
                                      ? { onSwap: () => p.onSwap(m.id, id) }
                                      : {})}
                                  />
                                ) : null;
                              })
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                          {m.productIds.length === 0 ? (
                            <EmptyProducts lang={lang} />
                          ) : (
                            m.productIds.map((id) => {
                              const prod = PRODUCTS[id];
                              return prod ? (
                                <ProductCard
                                  key={id}
                                  product={prod}
                                  added={p.cart.includes(id)}
                                  onToggle={() => p.onToggleCart(id)}
                                  {...(alternatives(id, m.productIds, m.filters).length > 0
                                    ? { onSwap: () => p.onSwap(m.id, id) }
                                    : {})}
                                />
                              ) : null;
                            })
                          )}
                        </div>
                      )}

                      {m.id === lastId && !p.busy && m.scenario !== "outfit" && availableActions(m.productIds).length > 0 && (
                        <div role="group" aria-label={t.exp.actionsLabel} className="flex flex-wrap gap-2">
                          {availableActions(m.productIds).map((a) => (
                            <button
                              key={a}
                              type="button"
                              onClick={() => p.onAction(a, t.exp.actions[a])}
                              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium transition-all hover:border-primary/40 hover:bg-primary-soft active:scale-95"
                            >
                              <Sparkles className="h-3 w-3 text-primary" /> {t.exp.actions[a]}
                            </button>
                          ))}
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

      <div className="shrink-0 px-4 pb-4 md:px-8">
        <div className="mx-auto max-w-3xl">
          <ChatInput onSend={p.onSend} disabled={p.busy} initial={p.initialInput} />
        </div>
      </div>
    </div>
  );
}
