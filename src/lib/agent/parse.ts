
import type { Category, Color, Material, Platform, Style } from "../catalog";
import type { ScenarioId } from "../scenarios";

export type Parsed = {
  budget?: number;
  targetPrice?: number;
  categories: Category[];
  catOp: "replace" | "add" | "remove" | null;
  style?: Style;
  material?: Material;
  color?: Color;
  platforms: Platform[];
  platformOnly: boolean;
  scenarioHint?: ScenarioId;
};

const CAT_RX: [Category, RegExp][] = [
  ["dress", /连衣裙|裙子|dress/i],
  ["coat", /大衣|外套|毛呢|呢子|羽绒服|棉服|夹克|风衣|coat|jacket|puffer|down jacket/i],
  ["top", /内搭|毛衣|打底|上衣|针织衫|衬衫|\btops?\b|sweater|turtleneck/i],
  ["bottom", /裤|半身裙|pants|trousers|jeans/i],
  ["shoes", /靴|鞋|boots?|shoes?|sneakers?|loafers?/i],
];

export function inferScenario(text: string): ScenarioId | undefined {
  if (/比价|比较.*价|价格.*比|哪个平台|compare.*pric|price.*compar|cheapest/i.test(text)) return "price";
  if (/穿搭|衣柜|搭配|outfit|wardrobe/i.test(text)) return "outfit";
  if (/值得|值不值|worth/i.test(text)) return "select";
  if (/计划|清单|规划|plan/i.test(text)) return "plan";
  return undefined;
}

export function parseMessage(text: string, scenario: ScenarioId | undefined): Parsed {
  const scenarioHint = inferScenario(text);
  const sc = scenarioHint ?? scenario;

  const nums = [...text.matchAll(/\d{2,6}/g)]
    .map((m) => Number(m[0]))
    .filter((n) => n >= 50);

  const hasBudgetWord = /预算|budget|总共|一共|total/i.test(text);
  let budget: number | undefined;
  let targetPrice: number | undefined;

  if (sc === "select" && !hasBudgetWord) {
    targetPrice = nums[0];
  } else if (nums.length > 0) {
    const kw = text.match(/(?:总预算|单件预算|预算|budget)\D{0,10}(\d{2,6})/i);
    budget = kw?.[1]
      ? Number(kw[1])
      : nums.length === 1
        ? nums[0]
        : Math.max(...nums);
  }

  // 只把否定词之前的品类作为正向筛选条件
  // 例如「只推荐大衣，不要毛衣和鞋子」只识别 coat
  const positiveText = text.split(/不要|不需要|别推荐|排除|去掉|without|exclude/i)[0] ?? text;
  const categories = CAT_RX
    .filter(([, rx]) => rx.test(positiveText))
    .map(([category]) => category);

  const catOp: Parsed["catOp"] =
    categories.length === 0
      ? null
      : /增加|再加|加一|还要|也要|\badd\b|also/i.test(positiveText)
        ? "add"
        : "replace";

  const style: Style | undefined =
    /简约|通勤|极简|minimal|commute|office/i.test(text)
      ? "commute"
      : /休闲|casual/i.test(text)
        ? "casual"
        : undefined;

  const material: Material | undefined =
    /羊毛|wool/i.test(text)
      ? "wool"
      : /真皮|leather/i.test(text)
        ? "leather"
        : undefined;

  const color: Color | undefined =
    /驼|燕麦|camel|beige/i.test(text)
      ? "camel"
      : /灰|grey|gray/i.test(text)
        ? "grey"
        : /藏青|navy/i.test(text)
          ? "navy"
          : /黑|black/i.test(text)
            ? "black"
            : /白|white/i.test(text)
              ? "white"
              : undefined;

  const platforms: Platform[] = [];
  if (/淘宝|taobao/i.test(text)) platforms.push("taobao");
  if (/京东|\bjd\b/i.test(text)) platforms.push("jd");
  if (/抖音|douyin|tiktok/i.test(text)) platforms.push("douyin");
  if (/小红书|xiaohongshu|\bxhs\b|rednote/i.test(text)) platforms.push("xhs");

  const platformOnly = platforms.length > 0 && /只|仅|only/i.test(text);

  const out: Parsed = { categories, catOp, platforms, platformOnly };
  if (budget !== undefined) out.budget = budget;
  if (targetPrice !== undefined) out.targetPrice = targetPrice;
  if (style) out.style = style;
  if (material) out.material = material;
  if (color) out.color = color;
  if (scenarioHint) out.scenarioHint = scenarioHint;

  return out;
}
