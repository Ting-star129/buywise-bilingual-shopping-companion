import type { ScenarioId } from "./scenarios";
import { SCENARIO_PRODUCTS } from "./products";
import { inferScenario as infer } from "./agent/parse";

export const PROGRESS_STEP_COUNT = 6;
export const inferScenario = (text: string): ScenarioId => infer(text) ?? "plan";
export const buildMockReply = (scenario: ScenarioId) => ({ scenario, productIds: SCENARIO_PRODUCTS[scenario] });
export const BUDGET = 2000;
