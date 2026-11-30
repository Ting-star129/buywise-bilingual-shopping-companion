import type { Category, Color, Material, Platform, Style, Text } from "../catalog";
import type { ScenarioId } from "../scenarios";

/** The live requirements of one shopping task. Only fields the user changes get overwritten. */
export type Task = {
  scenario: ScenarioId;
  budget: number;
  budgetSet: boolean;
  categories: Category[];
  style?: Style;
  material?: Material;
  color?: Color;
  platforms: Platform[];
  platformOnly: boolean;
  targetProductId?: string;
  targetPrice?: number;
  askedStyle: boolean;
};

export type PlanItem = { category: Category; productId: string; platform: Platform; price: number; final: number; allocation: number; alternatives: string[]; reason: Text };
export type PlanResult = { title: Text; budget: number; items: PlanItem[]; missing: Category[]; total: number; remaining: number };

export type FitScores = { budget: number; style: number; attributes: number; overall: number };
export type Verdict = "worth" | "consider" | "skip";
export type AnalysisResult = {
  productId: string; platform: Platform; price: number; final: number;
  pros: { label: Text; text: Text }[]; cons: Text[]; fit: FitScores; verdict: Verdict; summary: Text;
  alternatives: { productId: string; reason: Text }[];
};

export type CompareRow = { platform: Platform; productId: string; sameSku: boolean; price: number; coupon: number; reduction: number; threshold: number; final: number };
export type CompareResult = { productId: string; rows: CompareRow[]; missing: Platform[]; lowest?: CompareRow; spread: number; allSame: boolean };

export type OutfitSlot =
  | { slot: Category; owned: true; wardrobeId: string }
  | { slot: Category; owned: false; productId?: string; platform?: Platform; final?: number; reason: Text };
export type OutfitResult = { style: Style; slots: OutfitSlot[]; buyTotal: number; analysis: Text };

export type AgentResult =
  | { kind: "plan"; plan: PlanResult }
  | { kind: "analysis"; analysis: AnalysisResult }
  | { kind: "compare"; compare: CompareResult }
  | { kind: "outfit"; outfit: OutfitResult };

export type AgentTurn = { task: Task; text: Text; chips?: Text[]; result?: AgentResult };
