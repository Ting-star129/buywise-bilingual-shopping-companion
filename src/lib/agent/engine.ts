import { CATALOG, CATEGORY_LABEL, COLOR_LABEL, getProduct, STYLE_LABEL, type Category, type Platform, type Product, type Text } from "../catalog";
import { bestOffer, offerOn, priceListing } from "../pricing";
import { PROFILE, WARDROBE } from "../profile";
import type { AnalysisResult, CompareResult, CompareRow, OutfitResult, OutfitSlot, PlanItem, PlanResult, Task, Verdict } from "./types";

const T = (zh: string, en: string): Text => ({ zh, en });
const WEIGHT: Record<Category, number> = { coat: 5, dress: 3, shoes: 3, top: 2, bottom: 2 };
export const DEFAULT_CATEGORIES: Category[] = ["coat", "top", "shoes"];

/** Personal ranking score: quality first, then fit to the task and the user profile. */
export function scoreProduct(p: Product, task: Task): number {
  const style = task.style ?? PROFILE.defaultStyle;
  let s = p.quality * 20;
  if (p.styles.includes(style)) s += 15;
  if (task.material && p.material === task.material) s += 12;
  if (task.color && p.color === task.color) s += 8;
  if (PROFILE.preferredColors.includes(p.color)) s += 3;
  if (p.category === "coat" && p.woolPct) s += p.woolPct / 10;
  if (p.category === "shoes" && p.fleece) s += 4;
  return Math.round(s * 10) / 10;
}

type Cand = { p: Product; platform: Platform; price: number; final: number; score: number };

function candidates(cat: Category, task: Task, exclude: string[] = []): Cand[] {
  const restrict = task.platformOnly ? task.platforms : undefined;
  return CATALOG.filter((p) => p.category === cat && !exclude.includes(p.id)).flatMap((p) => {
    const o = bestOffer(p, restrict);
    return o ? [{ p, platform: o.platform, price: o.price, final: o.final, score: scoreProduct(p, task) }] : [];
  }).sort((a, b) => b.score - a.score);
}

function itemReason(c: Cand, allocation: number): Text {
  const within = c.final <= allocation;
  return {
    zh: `${c.p.highlight.zh}；到手价 ¥${c.final}${within ? `，在该品类预算 ¥${allocation} 内` : `，略超品类分配但整体不超预算`}`,
    en: `${c.p.highlight.en}; final ¥${c.final}${within ? `, within the ¥${allocation} category budget` : `, a bit over its share but within the total`}`,
  };
}

function finishPlan(task: Task, items: PlanItem[], missing: Category[]): PlanResult {
  const total = items.reduce((s, i) => s + i.final, 0);
  const cats = items.map((i) => CATEGORY_LABEL[i.category]);
  return {
    title: T(`${cats.map((c) => c.zh).join(" + ") || "购物"}购物计划`, `${cats.map((c) => c.en).join(" + ") || "Shopping"} plan`),
    budget: task.budget, items, missing, total, remaining: task.budget - total,
  };
}

/** Picks one product per category maximising covered categories, then score, never exceeding the budget. */
export function planShopping(task: Task): PlanResult {
  const cats = task.categories.length ? task.categories : DEFAULT_CATEGORIES;
  const pools = cats.map((c) => candidates(c, task));
  const wsum = cats.reduce((s, c) => s + WEIGHT[c], 0);
  let best: { picks: (Cand | null)[]; value: number } = { picks: cats.map(() => null), value: -1 };
  const walk = (i: number, picks: (Cand | null)[], total: number, score: number) => {
    if (total > task.budget) return;
    if (i === cats.length) {
      const value = picks.filter(Boolean).length * 10000 + score;
      if (value > best.value) best = { picks: [...picks], value };
      return;
    }
    for (const c of pools[i] ?? []) walk(i + 1, [...picks, c], total + c.final, score + c.score);
    walk(i + 1, [...picks, null], total, score);
  };
  walk(0, [], 0, 0);

  const total = best.picks.reduce((s, c) => s + (c?.final ?? 0), 0);
  const items: PlanItem[] = [];
  const missing: Category[] = [];
  cats.forEach((cat, i) => {
    const c = best.picks[i];
    const allocation = Math.round((task.budget * WEIGHT[cat]) / wsum);
    if (!c) { missing.push(cat); return; }
    const room = task.budget - (total - c.final);
    const alternatives = (pools[i] ?? []).filter((x) => x.p.id !== c.p.id && x.final <= room).slice(0, 2).map((x) => x.p.id);
    items.push({ category: cat, productId: c.p.id, platform: c.platform, price: c.price, final: c.final, allocation, alternatives, reason: itemReason(c, allocation) });
  });
  return finishPlan(task, items, missing);
}

export function replaceInPlan(plan: PlanResult, task: Task, category: Category, productId: string): PlanResult {
  const p = getProduct(productId);
  const o = p && bestOffer(p, task.platformOnly ? task.platforms : undefined);
  if (!p || !o) return plan;
  const items = plan.items.map((it) => {
    if (it.category !== category) return it;
    const c: Cand = { p, platform: o.platform, price: o.price, final: o.final, score: scoreProduct(p, task) };
    return { ...it, productId, platform: o.platform, price: o.price, final: o.final, reason: itemReason(c, it.allocation),
      alternatives: [it.productId, ...it.alternatives.filter((a) => a !== productId)].slice(0, 2) };
  });
  return finishPlan({ ...task, budget: plan.budget }, items, plan.missing);
}

export function removeFromPlan(plan: PlanResult, task: Task, category: Category): PlanResult {
  return finishPlan({ ...task, budget: plan.budget }, plan.items.filter((i) => i.category !== category), [...plan.missing]);
}

/** Minimum possible spend for a category, used to explain a shortfall. */
export function cheapestIn(cat: Category, task: Task): number | undefined {
  return candidates(cat, task).map((c) => c.final).sort((a, b) => a - b)[0];
}

function avgFinal(cat: Category): number {
  const f = CATALOG.filter((p) => p.category === cat).map((p) => bestOffer(p)?.final ?? 0);
  return f.reduce((s, x) => s + x, 0) / Math.max(1, f.length);
}

export function findTarget(task: Task): Product | undefined {
  if (task.targetProductId) return getProduct(task.targetProductId);
  const cat = task.categories[0] ?? "coat";
  const plat = task.platforms[0];
  const pool = CATALOG.filter((p) => p.category === cat && (!plat || p.listings.some((l) => l.platform === plat)));
  if (task.targetPrice !== undefined) {
    const tp = task.targetPrice;
    const price = (p: Product) => (plat ? offerOn(p, plat)?.price : bestOffer(p)?.price) ?? Infinity;
    return [...pool].sort((a, b) => Math.abs(price(a) - tp) - Math.abs(price(b) - tp))[0];
  }
  return [...pool].sort((a, b) => scoreProduct(b, task) - scoreProduct(a, task))[0];
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export function analyzeProduct(p: Product, task: Task): AnalysisResult {
  const plat = task.platforms.find((x) => p.listings.some((l) => l.platform === x));
  const o = (plat ? offerOn(p, plat) : bestOffer(p))!;
  const style = task.style ?? PROFILE.defaultStyle;
  const avg = avgFinal(p.category);
  const diffPct = Math.round(((o.final - avg) / avg) * 100);

  const pros: AnalysisResult["pros"] = [
    { label: T("材质和做工", "Material & craft"), text: T(`${p.materialNote.zh}，口碑评分 ${p.quality}/5`, `${p.materialNote.en}, rated ${p.quality}/5`) },
    { label: T("设计和风格", "Design & style"), text: p.highlight },
    { label: T("使用场景", "Occasions"), text: p.styles.includes("commute") ? T("适合通勤、会议和日常正式场合", "Office, meetings and smart daily wear") : T("适合周末出行和休闲日常", "Weekends and casual days") },
  ];
  if (diffPct <= -5) pros.push({ label: T("价格优势", "Price advantage"), text: T(`到手价低于同类均价约 ${-diffPct}%`, `About ${-diffPct}% below the category average`) });

  const cons: Text[] = [p.risk];
  if (diffPct >= 15) cons.push(T(`到手价高于同类均价约 ${diffPct}%，价格偏高`, `About ${diffPct}% above the category average`));
  if (p.quality < 4.2) cons.push(T("用户口碑一般，品质稳定性有风险", "Mixed reviews, consistency risk"));
  if (p.category === "coat" && (p.woolPct ?? 0) < 50) cons.push(T("羊毛含量偏低，保暖性有限", "Low wool content, limited warmth"));
  if (o.final > task.budget) cons.push(T(`到手价超出你的预算 ¥${o.final - task.budget}`, `¥${o.final - task.budget} over your budget`));

  const budgetFit = o.final <= task.budget ? 70 + 30 * (1 - o.final / task.budget) : 70 - ((o.final - task.budget) / task.budget) * 150;
  const styleFit = p.styles.includes(style) ? 92 : 58;
  const attr = 55 + (p.quality - 3.5) * 20 + (task.material ? (p.material === task.material ? 12 : -10) : 5) + (PROFILE.preferredColors.includes(p.color) ? 8 : 0);
  const fit = { budget: clamp(budgetFit), style: clamp(styleFit), attributes: clamp(attr), overall: 0 };
  fit.overall = clamp((fit.budget + fit.style + fit.attributes) / 3);
  const verdict: Verdict = fit.overall >= 80 && o.final <= task.budget ? "worth" : fit.overall >= 65 ? "consider" : "skip";

  const alternatives = CATALOG.filter((x) => x.category === p.category && x.id !== p.id)
    .map((x) => ({ x, s: scoreProduct(x, task), f: bestOffer(x)?.final ?? Infinity }))
    .sort((a, b) => b.s - a.s).slice(0, 3)
    .map(({ x, f }) => {
      const reason = f < o.final ? T(`同类风格，到手价便宜 ¥${o.final - f}`, `Similar style, ¥${o.final - f} cheaper`)
        : (x.woolPct ?? 0) > (p.woolPct ?? 0) ? T(`羊毛含量更高（${x.woolPct}%），更保暖`, `Higher wool (${x.woolPct}%), warmer`)
        : x.quality > p.quality ? T(`口碑更好（${x.quality}/5）`, `Better reviews (${x.quality}/5)`)
        : T("风格不同，可作为备选", "Different style, a fallback option");
      return { productId: x.id, reason };
    });

  const summary = verdict === "worth" ? T("综合预算、风格和品质，这件值得入手。", "Across budget, style and quality, this one is worth it.")
    : verdict === "consider" ? T("整体不错但有短板，可以对比替代款再决定。", "Solid but with trade-offs; compare the alternatives first.")
    : T("和你的需求匹配度不高，暂不推荐。", "Low fit with your needs; not recommended for now.");
  return { productId: p.id, platform: o.platform, price: o.price, final: o.final, pros, cons, fit, verdict, summary, alternatives };
}

/** Uses only listings that exist in the catalog; a platform without one is reported, never priced. */
export function comparePrices(p: Product, requested: Platform[]): CompareResult {
  const plats = requested.length ? requested : (["taobao", "jd", "douyin", "xhs"] as Platform[]);
  const rows: CompareRow[] = [];
  const missing: Platform[] = [];
  for (const plat of plats) {
    const exact = p.listings.find((l) => l.platform === plat);
    if (exact) { rows.push({ ...priceListing(exact), productId: p.id, sameSku: true }); continue; }
    const similar = CATALOG.filter((x) => x.id !== p.id && x.category === p.category && x.styles.some((s) => p.styles.includes(s)))
      .map((x) => ({ x, l: x.listings.find((l) => l.platform === plat) }))
      .filter((c): c is { x: Product; l: NonNullable<typeof c.l> } => c.l !== undefined)
      .sort((a, b) => Math.abs(a.l.price - p.listings[0]!.price) - Math.abs(b.l.price - p.listings[0]!.price))[0];
    if (similar) rows.push({ ...priceListing(similar.l), productId: similar.x.id, sameSku: false });
    else missing.push(plat);
  }
  rows.sort((a, b) => a.final - b.final);
  const finals = rows.map((r) => r.final);
  const out: CompareResult = { productId: p.id, rows, missing, spread: finals.length ? Math.max(...finals) - Math.min(...finals) : 0, allSame: rows.every((r) => r.sameSku) };
  if (rows[0]) out.lowest = rows[0];
  return out;
}

/** Combines owned clothes first; only slots the wardrobe can't fill get a product to buy. */
export function buildOutfit(task: Task): OutfitResult {
  const style = task.style ?? PROFILE.defaultStyle;
  const wantsDress = task.categories.includes("dress");
  const slots: Category[] = wantsDress ? ["coat", "dress", "shoes"] : ["coat", "top", "bottom", "shoes"];
  const forceBuy = new Set<Category>(task.categories.filter((c) => c !== "dress"));
  let remaining = task.budget;
  const result: OutfitSlot[] = [];
  for (const slot of slots) {
    const owned = forceBuy.has(slot) && task.scenario === "outfit" && task.categories.length > 0 && slot !== "coat" ? undefined
      : WARDROBE.find((w) => w.category === slot && w.style === style) ?? WARDROBE.find((w) => w.category === slot);
    if (owned && !(forceBuy.has(slot) && slot !== "coat")) { result.push({ slot, owned: true, wardrobeId: owned.id }); continue; }
    const pick = candidates(slot, task).find((c) => c.final <= remaining);
    if (pick) {
      remaining -= pick.final;
      result.push({ slot, owned: false, productId: pick.p.id, platform: pick.platform, final: pick.final,
        reason: T(`衣柜里缺少${CATEGORY_LABEL[slot].zh}，${pick.p.highlight.zh}`, `Your wardrobe lacks a ${CATEGORY_LABEL[slot].en.toLowerCase()}; ${pick.p.highlight.en}`) });
    } else {
      result.push({ slot, owned: false, reason: T("当前预算内没有合适的商品", "Nothing suitable within budget") });
    }
  }
  const colors = result.map((s) => (s.owned ? WARDROBE.find((w) => w.id === s.wardrobeId)?.color : s.productId ? getProduct(s.productId)?.color : undefined)).filter((c) => c !== undefined);
  const uniq = [...new Set(colors)];
  const buyTotal = result.reduce((s, x) => s + (!x.owned && x.final ? x.final : 0), 0);
  return {
    style, slots: result, buyTotal,
    analysis: T(
      `以${uniq.map((c) => COLOR_LABEL[c].zh).join("、")}为主色，${STYLE_LABEL[style].zh}的利落线条，已有单品打底，只补齐衣柜缺少的部分。`,
      `Built on ${uniq.map((c) => COLOR_LABEL[c].en).join(", ")} with ${STYLE_LABEL[style].en} lines; your own pieces form the base and only gaps are bought.`),
  };
}
