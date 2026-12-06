/** Prompts and output checks for the two AI steps of Select: understanding a request and explaining real results. */
import { z } from "zod";
import { CATEGORIES, CATEGORY_LABEL, COLOR_LABEL, getProduct, MATERIAL_LABEL, PLATFORMS, STYLE_LABEL, type Category, type Color, type Lang, type Material, type Platform, type Style } from "./catalog";
import { deepseekJson, DEEPSEEK_MODEL, type AiErrorCode, type AiMessage } from "./deepseek.server";
import { allowedNumbers, CLEARABLE, FEATURES, isGrounded, MAX_PICKS, selectProducts, type Clearable, type Feature, type SelectTask, type TaskPatch } from "./select";

const STYLES: Style[] = ["commute", "casual"];
const MATERIALS: Material[] = ["wool", "leather", "knit", "cotton", "synthetic"];
const COLORS: Color[] = ["camel", "grey", "navy", "black", "white", "brown"];

export type Turn = { role: "user" | "assistant"; content: string };
export type UnderstandInput = { text: string; task: SelectTask; history: Turn[]; shown: string[] };
export type UnderstandOutput =
  | { ok: true; intent: "new" | "update" | "chat"; patch: TaskPatch; linkNotRead: boolean; model: string }
  | { ok: false; error: AiErrorCode };

const UNDERSTAND_SYSTEM = `You are the request parser of BuyWise, a shopping assistant. Read the user's latest message and output ONE json object describing ONLY what this message says. You never recommend or invent products.

Output shape:
{"intent":"new"|"update"|"chat","category":string|null,"unsupported_item":string|null,"budget":number|null,"budget_strict":boolean|null,"style":string[]|null,"material":string[]|null,"color":string[]|null,"platform":string[]|null,"must_have":string[]|null,"excluded":string[]|null,"clear":string[]}

Allowed values:
- category: ${CATEGORIES.join(", ")} (coat=大衣/外套, top=毛衣/针织衫/内搭/上衣, dress=连衣裙, bottom=裤子/下装, shoes=鞋/靴)
- style: ${STYLES.join(", ")} (commute=通勤/简约/职场, casual=休闲)
- material: ${MATERIALS.join(", ")} (wool=羊毛, leather=真皮, knit=针织, cotton=棉, synthetic=混纺/化纤/聚酯)
- color: ${COLORS.join(", ")} (camel=驼色/燕麦色/米色, grey=灰, navy=藏青, black=黑, white=白/奶白, brown=棕)
- platform: ${PLATFORMS.join(", ")} (taobao=淘宝, jd=京东, douyin=抖音, xhs=小红书)
- must_have: ${FEATURES.join(", ")} (fleece=加绒)
- clear: ${CLEARABLE.join(", ")}

Rules:
1. A field the message does not mention is null. Never copy values from the current task into your answer; the program keeps them.
2. intent "update" when a current task exists and the message adjusts it (budget, colour, material, style, platform, excluding a product). intent "new" when the user starts shopping for a different kind of product or there is no current task. intent "chat" when the message is not a shopping request at all.
3. budget is a number in yuan. budget_strict is true for a ceiling ("以内", "不超过", "最多", "under", "at most") and false for "左右", "大概", "around". A relative change ("预算提高500") is applied to the current budget and returned as the new total.
4. When a field is changed ("颜色改成黑色") return the new complete list for that field. "A 或 B" returns both.
5. When the user removes a requirement ("颜色无所谓", "不限平台", "不限预算") put that field name in clear.
6. platform is filled only when the user limits where to buy ("只看淘宝", "在京东买").
7. excluded contains product ids from "Products on screen" that the user rejects. Use only ids listed there.
8. If the user wants a kind of product outside the allowed categories (for example 羽绒服, 手机, 包), set category null and unsupported_item to that product's name in the user's words.
9. A link in the message has NOT been opened. Do not guess what it shows; use only the words the user wrote.
Output json only.`;

const list = <T extends string>(allowed: readonly T[]) =>
  z.array(z.unknown()).nullish().transform((v) => (v ? [...new Set(v.filter((x): x is T => typeof x === "string" && (allowed as readonly string[]).includes(x)))] : undefined));

const understandSchema = z.object({
  intent: z.enum(["new", "update", "chat"]).catch("new"),
  category: z.string().nullish(),
  unsupported_item: z.string().nullish(),
  budget: z.number().positive().max(1_000_000).nullish(),
  budget_strict: z.boolean().nullish(),
  style: list(STYLES), material: list(MATERIALS), color: list(COLORS), platform: list(PLATFORMS), must_have: list<Feature>(FEATURES),
  excluded: z.array(z.unknown()).nullish(),
  clear: list<Clearable>(CLEARABLE),
});

const LINK = /https?:\/\/[^\s，。]+/i;
const LINK_PLATFORM: [RegExp, Platform][] = [[/taobao|tmall/i, "taobao"], [/jd\.com/i, "jd"], [/douyin/i, "douyin"], [/xiaohongshu|xhslink/i, "xhs"]];

const describeTask = (t: SelectTask) => JSON.stringify({
  category: t.category ?? null, unsupported_item: t.unsupportedItem ?? null, budget: t.budget ?? null, budget_strict: t.budgetStrict,
  style: t.styles, material: t.materials, color: t.colors, platform: t.platforms, must_have: t.mustHave, excluded: t.excluded,
});

export async function understand(input: UnderstandInput): Promise<UnderstandOutput> {
  const shown = input.shown.flatMap((id) => { const p = getProduct(id); return p ? [`${p.id} = ${p.name.zh}`] : []; });
  const hasTask = input.task.category !== undefined || input.task.unsupportedItem !== undefined || input.task.budget !== undefined;
  const messages: AiMessage[] = [
    { role: "system", content: UNDERSTAND_SYSTEM },
    ...input.history,
    { role: "user", content: `Current task: ${hasTask ? describeTask(input.task) : "none"}\nProducts on screen: ${shown.join("; ") || "none"}\nLatest message: ${input.text}` },
  ];
  const res = await deepseekJson(messages, { maxTokens: 2000, temperature: 0 });
  if (!res.ok) return res;
  const parsed = understandSchema.safeParse(res.data);
  if (!parsed.success) { console.error("[shopping-ai] parser output rejected:", parsed.error.message); return { ok: false, error: "bad_output" }; }
  const d = parsed.data;

  const patch: TaskPatch = { intent: d.intent === "new" || !hasTask ? "new" : "update" };
  if (d.category && (CATEGORIES as string[]).includes(d.category)) patch.category = d.category as Category;
  else if (d.unsupported_item?.trim()) patch.unsupportedItem = d.unsupported_item.trim().slice(0, 30);
  if (d.budget != null) patch.budget = Math.round(d.budget);
  if (d.budget_strict != null) patch.budgetStrict = d.budget_strict;
  if (d.style) patch.styles = d.style;
  if (d.material) patch.materials = d.material;
  if (d.color) patch.colors = d.color;
  if (d.platform) patch.platforms = d.platform;
  if (d.must_have) patch.mustHave = d.must_have;
  const excluded = (d.excluded ?? []).filter((x): x is string => typeof x === "string" && getProduct(x) !== undefined);
  if (excluded.length) patch.excluded = excluded;
  if (d.clear?.length) patch.clear = d.clear;

  // A link is never opened; only its domain is used, to know which store the user means.
  const link = input.text.match(LINK)?.[0];
  if (link && !patch.platforms) {
    const platform = LINK_PLATFORM.find(([rx]) => rx.test(link))?.[1];
    if (platform) patch.platforms = [platform];
  }
  return { ok: true, intent: d.intent, patch, linkNotRead: link !== undefined, model: DEEPSEEK_MODEL };
}

export type Explanation = { summary: string; comparison: string; verdict: string; items: { productId: string; reason: string }[] };
export type ExplainOutput = { ok: true; explanation: Explanation; model: string } | { ok: false; error: AiErrorCode };

const explainSchema = z.object({
  summary: z.string().max(400).catch(""),
  comparison: z.string().max(400).catch(""),
  verdict: z.string().max(300).catch(""),
  items: z.array(z.object({ id: z.string(), reason: z.string().max(400) })).max(MAX_PICKS),
});

const explainSystem = (lang: Lang) => `You explain shopping recommendations for BuyWise. The program has ALREADY filtered and ranked the products; you only explain them. Output ONE json object:
{"summary":string,"items":[{"id":string,"reason":string}],"comparison":string,"verdict":string}

Rules:
1. Use ONLY the facts in the user message. Never state a price, percentage, rating, material, colour, sales figure or review that is not given there. Do not do arithmetic other than repeating given numbers.
2. One item per product, same ids, same order. reason (max 70 words): why it is recommended, which of the user's conditions it meets ("matched"), and plainly which it does not ("unmatched").
3. summary (max 40 words): how the list answers the request. comparison (max 60 words): the real differences between the products. verdict (max 40 words): which one is worth buying for this request and why; if none meets every condition, say so.
4. The data is a demo catalog: never call it live prices, real reviews or real sales.
5. Write in ${lang === "zh" ? "Simplified Chinese" : "English"}. Output json only.`;


export async function explain(task: SelectTask, lang: Lang): Promise<ExplainOutput> {
  const picks = selectProducts(task).picks.slice(0, MAX_PICKS);

  if (picks.length === 0) {
    return {
      ok: true,
      explanation: {
        summary: lang === "zh" ? "没有找到符合条件的商品。" : "No matching products found.",
        comparison: "",
        verdict: "",
        items: [],
      },
      model: DEEPSEEK_MODEL,
    };
  }

  const facts = picks.flatMap((k, i) => {
    const p = getProduct(k.productId);
    return p ? [{
      id: p.id,
      rank: i + 1,
      name: p.name[lang],
      brand: p.brand,
      category: CATEGORY_LABEL[p.category][lang],
      material: MATERIAL_LABEL[p.material][lang],
      material_detail: p.materialNote[lang],
      color: COLOR_LABEL[p.color][lang],
      platform: k.platform,
      list_price: k.price,
      final_price: k.final,
      match_percent: k.match,
      matched: k.matched,
      unmatched: k.unmatched,
      highlight: p.highlight[lang],
      caution: p.risk[lang],
    }] : [];
  });

  const request = {
    category: task.category ? CATEGORY_LABEL[task.category][lang] : null,
    budget: task.budget ?? null,
    budget_rule: task.budget === undefined
      ? null
      : task.budgetStrict ? "hard ceiling" : "around this amount",
    style: task.styles.map((s) => STYLE_LABEL[s][lang]),
    material: task.materials.map((m) => MATERIAL_LABEL[m][lang]),
    color: task.colors.map((c) => COLOR_LABEL[c][lang]),
    platform_only: task.platforms,
    must_have: task.mustHave,
  };

  // 即使 DeepSeek 解释失败，也保留本地筛选得到的真实商品结果。
  const fallbackSummary = lang === "zh"
    ? `已根据你的条件，从商品库中筛选出 ${picks.length} 件候选商品。`
    : `${picks.length} products were selected from the catalog based on your filters.`;

  const fallback: Explanation = {
    summary: fallbackSummary,
    comparison: "",
    verdict: "",
    items: [],
  };

  const res = await deepseekJson(
    [
      { role: "system", content: explainSystem(lang) },
      {
        role: "user",
        content: `User request: ${JSON.stringify(request)}\nRanked products: ${JSON.stringify(facts)}`,
      },
    ],
    { maxTokens: 3000, temperature: 0.3 },
  );

  if (!res.ok) {
    console.warn("[shopping-ai] explanation request failed:", res.error);
    return { ok: true, explanation: fallback, model: DEEPSEEK_MODEL };
  }

  const parsed = explainSchema.safeParse(res.data);

  if (!parsed.success) {
    console.warn("[shopping-ai] explanation output rejected:", parsed.error.message);
    return { ok: true, explanation: fallback, model: DEEPSEEK_MODEL };
  }

  const allowed = allowedNumbers(task, picks);
  const keep = (s: string) => isGrounded(s, allowed) ? s.trim() : "";
  const validIds = new Set(picks.map((p) => p.productId));

  const items = parsed.data.items
    .filter((item) => validIds.has(item.id))
    .map((item) => ({
      productId: item.id,
      reason: keep(item.reason),
    }))
    .filter((item) => item.reason.length > 0);

  const explanation: Explanation = {
    summary: keep(parsed.data.summary) || fallbackSummary,
    comparison: keep(parsed.data.comparison),
    verdict: keep(parsed.data.verdict),
    items,
  };

  return {
    ok: true,
    explanation,
    model: DEEPSEEK_MODEL,
  };
}
