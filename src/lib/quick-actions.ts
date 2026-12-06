
/** One-tap adjustments to a set of recommended products. */
import { CATALOG, getProduct, type Category } from "./catalog";
import { bestOffer } from "./pricing";

export type QuickAction = "cheaper" | "refresh" | "shoes";

export type ProductFilters = {
  categories?: Category[];
  budget?: number;
};

export const QUICK_ACTIONS: QuickAction[] = ["cheaper", "refresh", "shoes"];

export const NOT_A_SWAP = new Set(["scarf-camel", "belt-black"]);

export const finalPrice = (id: string): number => {
  const p = getProduct(id);
  return (p && bestOffer(p)?.final) ?? Infinity;
};

function matchesFilters(id: string, filters?: ProductFilters): boolean {
  const product = getProduct(id);
  if (!product) return false;
  if (NOT_A_SWAP.has(id)) return false;

  if (filters?.categories?.length && !filters.categories.includes(product.category)) {
    return false;
  }

  if (filters?.budget !== undefined && finalPrice(id) > filters.budget) {
    return false;
  }

  return true;
}

/** Same-category alternatives, excluding products already shown. */
export function alternatives(
  id: string,
  shown: string[],
  filters?: ProductFilters,
): string[] {
  const cur = getProduct(id);
  if (!cur) return [];

  const same = CATALOG
    .filter((p) => p.category === cur.category)
    .map((p) => p.id)
    .filter((x) => matchesFilters(x, filters));

  const at = same.indexOf(id);
  const ordered = at >= 0
    ? [...same.slice(at + 1), ...same.slice(0, at)]
    : same;

  return ordered.filter((x) => x !== id && !shown.includes(x));
}

/** Replace one product while preserving category and budget constraints. */
export function swapOne(
  ids: string[],
  id: string,
  filters?: ProductFilters,
): string[] {
  const next = alternatives(id, ids, filters)[0];
  return next ? ids.map((x) => (x === id ? next : x)) : ids;
}

function replaceEach(
  ids: string[],
  pick: (id: string, taken: string[]) => string | undefined,
): string[] {
  const out: string[] = [];
  for (const id of ids) out.push(pick(id, [...ids, ...out]) ?? id);
  return out;
}

export const refresh = (ids: string[]): string[] =>
  replaceEach(ids, (id, taken) => alternatives(id, taken)[0]);

export const cheaper = (ids: string[]): string[] =>
  replaceEach(ids, (id, taken) => {
    const now = finalPrice(id);
    return alternatives(id, taken)
      .filter((x) => finalPrice(x) < now)
      .sort((a, b) => finalPrice(b) - finalPrice(a))[0];
  });

export function addCategory(ids: string[], category: Category): string[] {
  if (ids.some((id) => getProduct(id)?.category === category)) return ids;

  const best = CATALOG
    .filter((p) => p.category === category && !NOT_A_SWAP.has(p.id))
    .sort((a, b) => b.quality - a.quality)[0];

  return best ? [...ids, best.id] : ids;
}

export function applyAction(action: QuickAction, ids: string[]): string[] {
  if (action === "cheaper") return cheaper(ids);
  if (action === "refresh") return refresh(ids);
  return addCategory(ids, "shoes");
}

export const availableActions = (ids: string[]): QuickAction[] =>
  QUICK_ACTIONS.filter((a) => applyAction(a, ids).join() !== ids.join());

/** A typed request that means the same as a quick-action chip. A message with a number sets new conditions instead. */
export function actionFromText(text: string): QuickAction | undefined {
  if (/\d/.test(text)) return undefined;
  if (/更便宜|便宜一?点|便宜些|cheaper|less expensive/i.test(text)) return "cheaper";
  if (/换一批|换一换|换一件|换一个|再推荐一批|再来一批|show (me )?(other|different)|another (one|batch|set)/i.test(text)) return "refresh";
  return undefined;
}

/** true when the user asks to compare the products on screen with each other, not one product across stores. */
export const wantsCompare = (text: string): boolean =>
  /比较|对比|比一下|compare/i.test(text) && !/平台|抖音|淘宝|京东|小红书|platform|douyin|taobao|\bjd\b|xiaohongshu/i.test(text);

/** Best value among the given products: the highest quality score per yuan of final price. */
export function bestValue(ids: string[]): string | undefined {
  let best: string | undefined;
  let top = -Infinity;
  for (const id of ids) {
    const p = getProduct(id);
    const price = finalPrice(id);
    if (!p || !Number.isFinite(price) || price <= 0) continue;
    const value = p.quality / price;
    if (value > top) { top = value; best = id; }
  }
  return best;
}
