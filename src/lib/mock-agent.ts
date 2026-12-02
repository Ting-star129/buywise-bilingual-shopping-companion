import type { ScenarioId } from "./scenarios";
import { SCENARIO_PRODUCTS, OUTFIT_WARDROBE, OUTFIT_GAPS } from "./products";
import { inferScenario as infer } from "./agent/parse";
import { CATALOG, type Platform } from "./catalog";
import { allOffers } from "./pricing";

export const PROGRESS_STEP_COUNT = 6;
export const inferScenario = (text: string): ScenarioId => infer(text) ?? "plan";
export const BUDGET = 2000;

// 标准回复（plan / select）
export const buildMockReply = (scenario: ScenarioId) => ({
  scenario,
  productIds: SCENARIO_PRODUCTS[scenario],
});

export type PriceData = {
  rows: { platform: Platform; price: number; coupon: number; reduction: number; final: number }[];
  bestPlatform: Platform;
  bestFinal: number;
  saving: number;
};

// price 场景：跨平台比价数据（取场景第一个商品做主比价）
/** Cross-platform comparison for one product, cheapest first. */
export const priceDataFor = (productId: string | undefined): PriceData | undefined => {
  const product = CATALOG.find((p) => p.id === productId);
  const rows = product ? allOffers(product).sort((a, b) => a.final - b.final) : [];
  const best = rows[0];
  const worst = rows[rows.length - 1];
  if (!best || !worst) return undefined;
  return { rows, bestPlatform: best.platform, bestFinal: best.final, saving: worst.final - best.final };
};

export const buildPriceReply = (scenario: ScenarioId): { scenario: ScenarioId; productIds: string[]; priceData?: PriceData } => {
  const productIds = SCENARIO_PRODUCTS[scenario];
  const priceData = priceDataFor(productIds[0]);
  return priceData ? { scenario, productIds, priceData } : { scenario, productIds };
};

// outfit 场景：三段结构
export const buildOutfitReply = (scenario: ScenarioId) => ({
  scenario,
  type: "outfit" as const,
  wardrobe: OUTFIT_WARDROBE,
  gaps: OUTFIT_GAPS,
  productIds: SCENARIO_PRODUCTS[scenario],
});
