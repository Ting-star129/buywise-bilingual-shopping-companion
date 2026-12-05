/** Select: filters and ranks the demo catalog for one shopping request. Pure rules; no AI and no network. */
import { CATALOG, COLOR_LABEL, getProduct, MATERIAL_LABEL, STYLE_LABEL, type Category, type Color, type Lang, type Material, type Platform, type Style } from "./catalog";
import { bestOffer } from "./pricing";
import { scoreProduct } from "./agent/engine";
import type { Task } from "./agent/types";
import { NOT_A_SWAP } from "./quick-actions";

export const FEATURES = ["fleece"] as const;
export type Feature = (typeof FEATURES)[number];
export const CLEARABLE = ["category", "budget", "style", "material", "color", "platform", "must_have", "excluded"] as const;
export type Clearable = (typeof CLEARABLE)[number];

/** The user's current requirements. Empty arrays and missing fields mean "no preference". */
export type SelectTask = {
  category?: Category;
  /** Something the user asked for that the catalog does not carry. */
  unsupportedItem?: string;
  budget?: number;
  /** true: the budget is a hard ceiling. false: "around" the budget, a little over is allowed but ranked lower. */
  budgetStrict: boolean;
  styles: Style[];
  materials: Material[];
  colors: Color[];
  /** Hard restriction when not empty. */
  platforms: Platform[];
  mustHave: Feature[];
  excluded: string[];
};

export const emptyTask = (): SelectTask => ({ budgetStrict: false, styles: [], materials: [], colors: [], platforms: [], mustHave: [], excluded: [] });

/** One turn's changes. A missing field means the user did not mention it, so the old value stays. */
export type TaskPatch = {
  intent: "new" | "update";
  category?: Category;
  unsupportedItem?: string;
  budget?: number;
  budgetStrict?: boolean;
  styles?: Style[];
  materials?: Material[];
  colors?: Color[];
  platforms?: Platform[];
  mustHave?: Feature[];
  excluded?: string[];
  clear?: Clearable[];
};

export function applyPatch(current: SelectTask, patch: TaskPatch): SelectTask {
  const t: SelectTask = patch.intent === "new" ? emptyTask() : { ...current };
  for (const f of patch.clear ?? []) {
    if (f === "category") { delete t.category; delete t.unsupportedItem; }
    else if (f === "budget") { delete t.budget; t.budgetStrict = false; }
    else if (f === "style") t.styles = [];
    else if (f === "material") t.materials = [];
    else if (f === "color") t.colors = [];
    else if (f === "platform") t.platforms = [];
    else if (f === "must_have") t.mustHave = [];
    else t.excluded = [];
  }
  if (patch.category) { t.category = patch.category; delete t.unsupportedItem; }
  else if (patch.unsupportedItem) { t.unsupportedItem = patch.unsupportedItem; delete t.category; }
  if (patch.budget !== undefined) { t.budget = patch.budget; t.budgetStrict = patch.budgetStrict ?? false; }
  else if (patch.budgetStrict !== undefined) t.budgetStrict = patch.budgetStrict;
  if (patch.styles) t.styles = patch.styles;
  if (patch.materials) t.materials = patch.materials;
  if (patch.colors) t.colors = patch.colors;
  if (patch.platforms) t.platforms = patch.platforms;
  if (patch.mustHave) t.mustHave = patch.mustHave;
  if (patch.excluded) t.excluded = [...new Set([...t.excluded, ...patch.excluded])];
  return t;
}

export type Criterion = "budget" | "style" | "material" | "color";
export type Pick = {
  productId: string; platform: Platform; price: number; final: number; quality: number;
  /** 0-100, how well the product fits the request. */
  match: number;
  matched: Criterion[];
  unmatched: Criterion[];
};
export type Relax = { kind: "budget"; value: number } | { kind: "platform" } | { kind: "must_have" } | { kind: "excluded" };
export type SelectResult = {
  picks: Pick[];
  /** Why there is nothing to show: the catalog has no such kind of product, or the hard conditions rule everything out. */
  empty?: "unsupported" | "no_match";
  relax: Relax[];
};

/** How far over an "around ¥X" budget a product may be and still be shown. */
export const BUDGET_TOLERANCE = 1.15;
export const MAX_PICKS = 3;

const engineTask = (t: SelectTask): Task => {
  const out: Task = { scenario: "select", budget: t.budget ?? Infinity, budgetSet: t.budget !== undefined, categories: t.category ? [t.category] : [], platforms: t.platforms, platformOnly: t.platforms.length > 0, askedStyle: t.styles.length > 0 };
  if (t.styles[0]) out.style = t.styles[0];
  if (t.materials[0]) out.material = t.materials[0];
  if (t.colors[0]) out.color = t.colors[0];
  return out;
};

type Hard = { budget: boolean; platform: boolean; mustHave: boolean; excluded: boolean };
const ALL_HARD: Hard = { budget: true, platform: true, mustHave: true, excluded: true };

function pool(task: SelectTask, hard: Hard): Pick[] {
  const et = engineTask(task);
  const out: (Pick & { tie: number })[] = [];
  for (const p of CATALOG) {
    if (NOT_A_SWAP.has(p.id)) continue;
    if (task.category && p.category !== task.category) continue;
    if (hard.excluded && task.excluded.includes(p.id)) continue;
    if (hard.mustHave && task.mustHave.includes("fleece") && !p.fleece) continue;
    const offer = bestOffer(p, hard.platform ? task.platforms : undefined);
    if (!offer) continue;
    const budget = task.budget;
    if (hard.budget && budget !== undefined && offer.final > budget * (task.budgetStrict ? 1 : BUDGET_TOLERANCE)) continue;

    const parts: [number, number][] = [[3, Math.max(0, Math.min(1, (p.quality - 3) / 2))]];
    const matched: Criterion[] = [];
    const unmatched: Criterion[] = [];
    const judge = (c: Criterion, weight: number, ok: boolean, score = ok ? 1 : 0) => { parts.push([weight, score]); (ok ? matched : unmatched).push(c); };
    if (budget !== undefined) judge("budget", 3, offer.final <= budget, offer.final <= budget ? 1 : 0.5);
    if (task.styles.length) judge("style", 2, task.styles.some((s) => p.styles.includes(s)));
    if (task.materials.length) judge("material", 2, task.materials.includes(p.material));
    if (task.colors.length) judge("color", 2, task.colors.includes(p.color));
    const wsum = parts.reduce((s, [w]) => s + w, 0);
    const match = Math.round((parts.reduce((s, [w, v]) => s + w * v, 0) / wsum) * 100);
    out.push({ productId: p.id, platform: offer.platform, price: offer.price, final: offer.final, quality: p.quality, match, matched, unmatched, tie: scoreProduct(p, et) });
  }
  out.sort((a, b) => b.match - a.match || b.tie - a.tie);
  return out.map(({ tie: _tie, ...pick }) => pick);
}

const SOFT: Criterion[] = ["style", "material", "color"];

/** Hard conditions (category, platform, budget, must-haves, exclusions) filter; soft ones (style, material, colour) rank. */
export function selectProducts(task: SelectTask): SelectResult {
  if (task.unsupportedItem && !task.category) return { picks: [], empty: "unsupported", relax: [] };
  let picks = pool(task, ALL_HARD);
  // A product that meets none of the stated preferences is not a recommendation while better ones exist.
  const fits = picks.filter((p) => !p.unmatched.some((c) => SOFT.includes(c)) || p.matched.some((c) => SOFT.includes(c)));
  if (fits.length > 0) picks = fits;
  if (picks.length > 0) return { picks, relax: [] };

  const relax: Relax[] = [];
  if (task.budget !== undefined) {
    const cheapest = pool(task, { ...ALL_HARD, budget: false }).map((p) => p.final).sort((a, b) => a - b)[0];
    if (cheapest !== undefined) relax.push({ kind: "budget", value: Math.ceil(cheapest / 50) * 50 });
  }
  if (task.platforms.length && pool(task, { ...ALL_HARD, platform: false }).length) relax.push({ kind: "platform" });
  if (task.mustHave.length && pool(task, { ...ALL_HARD, mustHave: false }).length) relax.push({ kind: "must_have" });
  if (task.excluded.length && pool(task, { ...ALL_HARD, excluded: false }).length) relax.push({ kind: "excluded" });
  return { picks: [], empty: "no_match", relax };
}

/** A reason built only from catalog fields and the match result; used when the AI explanation is unavailable. */
export function localReason(pick: Pick, task: SelectTask, lang: Lang): string {
  const p = getProduct(pick.productId);
  if (!p) return "";
  const zh = lang === "zh";
  const bits: string[] = [p.materialNote[lang]];
  const has = (c: Criterion) => pick.matched.includes(c);
  const lacks = (c: Criterion) => pick.unmatched.includes(c);
  if (has("material")) bits.push(zh ? "符合你要的材质" : "the material you asked for");
  if (lacks("material")) bits.push(zh ? `不是你要的${task.materials.map((m) => MATERIAL_LABEL[m].zh).join("/")}材质` : `not the ${task.materials.map((m) => MATERIAL_LABEL[m].en).join("/")} you asked for`);
  if (has("color")) bits.push(zh ? `${COLOR_LABEL[p.color].zh}符合颜色偏好` : `${COLOR_LABEL[p.color].en} matches your colour`);
  if (lacks("color")) bits.push(zh ? `颜色是${COLOR_LABEL[p.color].zh}，不是你要的${task.colors.map((c) => COLOR_LABEL[c].zh).join("/")}` : `it is ${COLOR_LABEL[p.color].en}, not ${task.colors.map((c) => COLOR_LABEL[c].en).join("/")}`);
  if (has("style")) bits.push(zh ? "风格符合" : "fits the style");
  if (lacks("style")) bits.push(zh ? `不太符合${task.styles.map((s) => STYLE_LABEL[s].zh).join("/")}` : `less of a ${task.styles.map((s) => STYLE_LABEL[s].en).join("/")} piece`);
  if (has("budget")) bits.push(zh ? `到手价 ¥${pick.final}，在预算内` : `final ¥${pick.final}, within budget`);
  else if (lacks("budget") && task.budget !== undefined) bits.push(zh ? `到手价 ¥${pick.final}，超出预算 ¥${pick.final - task.budget}` : `final ¥${pick.final}, ¥${pick.final - task.budget} over budget`);
  else bits.push(zh ? `到手价 ¥${pick.final}` : `final ¥${pick.final}`);
  return bits.join(zh ? "；" : "; ");
}

/** Every number the explanation may mention: values from the request and the picks, plus their differences. */
export function allowedNumbers(task: SelectTask, picks: Pick[]): Set<number> {
  const s = new Set<number>();
  const money: number[] = [];
  if (task.budget !== undefined) money.push(task.budget);
  for (const k of picks) {
    const p = getProduct(k.productId);
    money.push(k.price, k.final);
    s.add(k.quality); s.add(k.match); s.add(k.price - k.final);
    if (p?.woolPct !== undefined) s.add(p.woolPct);
    for (const n of `${p?.materialNote.zh ?? ""} ${p?.name.zh ?? ""}`.matchAll(/\d+(?:\.\d+)?/g)) s.add(Number(n[0]));
  }
  for (const a of money) { s.add(a); for (const b of money) s.add(Math.abs(a - b)); }
  return s;
}

/** false when the text states a number (10 or above) that is not in the allowed set, i.e. one the model made up. */
export function isGrounded(text: string, allowed: Set<number>): boolean {
  for (const m of text.replace(/(\d),(\d{3})/g, "$1$2").matchAll(/\d+(?:\.\d+)?/g)) {
    const n = Number(m[0]);
    if (n >= 10 && !allowed.has(n)) return false;
    if (n < 10 && m[0].includes(".") && !allowed.has(n)) return false;
  }
  return true;
}
