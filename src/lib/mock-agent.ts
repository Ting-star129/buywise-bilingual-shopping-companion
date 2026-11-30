import type { ScenarioId } from "./scenarios";
import { SCENARIO_PRODUCTS, OUTFIT_WARDROBE, OUTFIT_GAPS } from "./products";
import { inferScenario as infer } from "./agent/parse";
import { CATALOG } from "./catalog";
import { allOffers } from "./pricing";

export const PROGRESS_STEP_COUNT = 6;
export const inferScenario = (text: string): ScenarioId => infer(text) ?? "plan";
export const BUDGET = 2000;

// 标准回复（plan / select）
export const buildMockReply = (scenario: ScenarioId) => ({
  scenario,
  productIds: SCENARIO_PRODUCTS[scenario],
  type: "standard" as const,
});

// price 场景：跨平台比价数据
export const buildPriceReply = (scenario: ScenarioId) => {
  const ids = SCENARIO_PRODUCTS[scenario];
  const focusId = ids[0]; // 取第一个商品做主比价
  const product = CATALOG.find((p) => p.id === focusId);
  if (!product) return { scenario, type: "price" as const, rows: [], bestPlatform: "", productIds: ids };

  const offers = allOffers(product);
  const sorted = [...offers].sort((a, b) => a.final - b.final);
  const best = sorted[0];

  return {
    scenario,
    type: "price" as const,
    productName: product.name,
    rows: sorted.map((o) => ({
      platform: o.platform,
      price: o.price,
      coupon: o.coupon,
      reduction: o.reduction,
      final: o.final,
    })),
    bestPlatform: best.platform,
    bestFinal: best.final,
    saving: sorted[sorted.length - 1].final - best.final,
    productIds: ids,
  };
};

// outfit 场景：三段结构
export const buildOutfitReply = (scenario: ScenarioId) => ({
  scenario,
  type: "outfit" as const,
  wardrobe: OUTFIT_WARDROBE,
  gaps: OUTFIT_GAPS,
  productIds: SCENARIO_PRODUCTS[scenario],
});
