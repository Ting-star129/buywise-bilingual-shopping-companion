export const SCENARIO_IDS = ["plan", "select", "price", "outfit"] as const;
export type ScenarioId = (typeof SCENARIO_IDS)[number];
export function isScenarioId(v: unknown): v is ScenarioId {
  return typeof v === "string" && (SCENARIO_IDS as readonly string[]).includes(v);
}
