/** One-tap adjustments to a set of recommended products. Pure rules, shared by the cards and the suggestion chips. */
import { CATALOG, getProduct, type Category } from "./catalog";
import { bestOffer } from "./pricing";

export type QuickAction = "cheaper" | "refresh" | "shoes";
export const QUICK_ACTIONS: QuickAction[] = ["cheaper", "refresh", "shoes"];

// Accessories filed under a clothing category in the demo catalog; never offered in place of a garment.
export const NOT_A_SWAP = new Set(["scarf-camel", "belt-black"]);

export const finalPrice = (id: string): number => {
  const p = getProduct(id);
  return (p && bestOffer(p)?.final) ?? Infinity;
};

/** Same-category products that are not on screen, in catalog order starting after `id`, so repeated swaps cycle. */
export function alternatives(id: string, shown: string[]): string[] {
  const cur = getProduct(id);
  if (!cur) return [];
  const same = CATALOG.filter((p) => p.category === cur.category).map((p) => p.id);
  const at = same.indexOf(id);
  return [...same.slice(at + 1), ...same.slice(0, at)].filter((x) => !shown.includes(x) && !NOT_A_SWAP.has(x));
}

/** Replaces one product with the next alternative; unchanged when there is none. */
export function swapOne(ids: string[], id: string): string[] {
  const next = alternatives(id, ids)[0];
  return next ? ids.map((x) => (x === id ? next : x)) : ids;
}

function replaceEach(ids: string[], pick: (id: string, taken: string[]) => string | undefined): string[] {
  const out: string[] = [];
  for (const id of ids) out.push(pick(id, [...ids, ...out]) ?? id);
  return out;
}

/** Replaces every product that has an alternative. */
export const refresh = (ids: string[]): string[] => replaceEach(ids, (id, taken) => alternatives(id, taken)[0]);

/** Steps each product down to the closest cheaper one in its category; the cheapest stays. */
export const cheaper = (ids: string[]): string[] =>
  replaceEach(ids, (id, taken) => {
    const now = finalPrice(id);
    return alternatives(id, taken).filter((x) => finalPrice(x) < now).sort((a, b) => finalPrice(b) - finalPrice(a))[0];
  });

/** Adds the best-rated product of a category when the set has none. */
export function addCategory(ids: string[], category: Category): string[] {
  if (ids.some((id) => getProduct(id)?.category === category)) return ids;
  const best = CATALOG.filter((p) => p.category === category && !NOT_A_SWAP.has(p.id)).sort((a, b) => b.quality - a.quality)[0];
  return best ? [...ids, best.id] : ids;
}

export function applyAction(action: QuickAction, ids: string[]): string[] {
  if (action === "cheaper") return cheaper(ids);
  if (action === "refresh") return refresh(ids);
  return addCategory(ids, "shoes");
}

/** Only the actions that would actually change what is shown. */
export const availableActions = (ids: string[]): QuickAction[] =>
  QUICK_ACTIONS.filter((a) => applyAction(a, ids).join() !== ids.join());
