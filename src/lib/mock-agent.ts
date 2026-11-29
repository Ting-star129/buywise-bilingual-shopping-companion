import type { ScenarioId } from "./scenarios";
import { SCENARIO_PRODUCTS } from "./products";

export const PROGRESS_STEP_COUNT = 6;

/** Rough keyword routing until the real agent decides the scenario. */
export function inferScenario(text: string): ScenarioId {
  const s = text.toLowerCase();
  if (/比价|价格|平台|便宜|price|compare|cheap/.test(s)) return "price";
  if (/穿搭|衣柜|搭配|outfit|wardrobe|match/.test(s)) return "outfit";
  if (/值得|值不值|worth|should i/.test(s)) return "select";
  return "plan";
}

export function buildMockReply(scenario: ScenarioId) {
  return { scenario, productIds: SCENARIO_PRODUCTS[scenario] };
}

export const BUDGET = 2000;
