import { CATALOG, type Lang, type Platform } from "./catalog";
import { bestOffer } from "./pricing";
import type { ScenarioId } from "./scenarios";

export type { Platform };
/** Card-ready view of catalog products (best offer across platforms). */
export type Product = { id: string; image: string; name: Record<Lang, string>; brand: string; platform: Platform; price: number; finalPrice: number; match: number; reason: Record<Lang, string>; sponsored?: boolean };

export const PRODUCTS: Record<string, Product> = Object.fromEntries(CATALOG.map((p) => {
  const o = bestOffer(p)!;
  const v: Product = { id: p.id, image: p.image, name: p.name, brand: p.brand, platform: o.platform, price: o.price, finalPrice: o.final, match: Math.round(p.quality * 20), reason: p.highlight };
  if (p.sponsored) v.sponsored = true;
  return [p.id, v];
}));

export const SCENARIO_PRODUCTS: Record<ScenarioId, string[]> = {
  plan: ["coat-oat", "sweater", "boots"], select: ["coat-grey", "coat-oat", "coat-navy"],
  price: ["sneakers", "chelsea", "coat-oat"], outfit: ["coat-oat", "knit-black", "chelsea"],
};
