import { CATALOG, type Lang, type Platform } from "./catalog";
import { bestOffer } from "./pricing";
import type { ScenarioId } from "./scenarios";

export type { Platform };

export type Product = {
  id: string;
  image: string;
  name: Record<Lang, string>;
  brand: string;
  platform: Platform;
  price: number;
  finalPrice: number;
  match: number;
  reason: Record<Lang, string>;
  sponsored?: boolean;
};

export const PRODUCTS: Record<string, Product> = Object.fromEntries(
  CATALOG.map((p) => {
    const o = bestOffer(p)!;
    const v: Product = {
      id: p.id,
      image: p.image,
      name: p.name,
      brand: p.brand,
      platform: o.platform,
      price: o.price,
      finalPrice: o.final,
      match: Math.round(p.quality * 20),
      reason: p.highlight,
    };
    if (p.sponsored) v.sponsored = true;
    return [p.id, v];
  }),
);

export const SCENARIO_PRODUCTS: Record<ScenarioId, string[]> = {
  plan: ["coat-oat", "sweater", "boots"],
  select: ["coat-grey", "coat-oat", "coat-navy"],
  price: ["sneakers", "chelsea", "coat-oat"],
  outfit: ["coat-oat", "knit-black", "chelsea"],
};

// outfit 场景：用户现有衣柜
export const OUTFIT_WARDROBE = [
  { id: "trousers", role: { zh: "下装", en: "Bottoms" } },
  { id: "knit-cream", role: { zh: "内搭", en: "Top" } },
  { id: "dress-black", role: { zh: "连衣裙", en: "Dress" } },
];

// outfit 场景：缺口单品推荐（搭配现有衣柜）
export const OUTFIT_GAPS: {
  gap: Record<Lang, string>;
  reason: Record<Lang, string>;
  unlocks: Record<Lang, string>;
  productIds: string[];
}[] = [
  {
    gap: { zh: "外套", en: "Outer layer" },
    reason: {
      zh: "你有内搭和裤子，缺一件外套把整套搭配撑起来",
      en: "You have tops and trousers — a coat pulls the look together",
    },
    unlocks: {
      zh: "补上外套后，现有单品可以多搭出 4 套通勤穿搭",
      en: "Adding a coat unlocks 4 more commute outfits from what you own",
    },
    productIds: ["coat-oat", "coat-grey"],
  },
  {
    gap: { zh: "靴子", en: "Boots" },
    reason: {
      zh: "你没有秋冬靴子，现有的穿搭在换季后会缺少支撑",
      en: "No autumn/winter boots in your wardrobe yet",
    },
    unlocks: {
      zh: "一双靴子能搭配你衣柜里所有的下装和连衣裙",
      en: "One pair of boots pairs with every bottom and dress you own",
    },
    productIds: ["chelsea", "boots-ankle"],
  },
];
