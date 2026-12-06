
import { CATALOG, CATEGORY_LABEL, type Category, type Text } from "../catalog";
import { bestOffer } from "../pricing";

export type OwnedClothing = {
  id: string;
  name: string;
  category: Category;
  color?: string;
};

export type OutfitGap = {
  category: Category;
  label: Text;
  reason: Text;
  productIds: string[];
};

export type DynamicOutfitResult = {
  owned: OwnedClothing[];
  gaps: OutfitGap[];
  summary: Text;
};

const CLOTHING_RULES: {
  category: Category;
  terms: string[];
}[] = [
  {
    category: "coat",
    terms: ["羽绒服", "大衣", "风衣", "外套", "夹克"],
  },
  {
    category: "top",
    terms: ["针织衫", "打底衫", "毛衣", "衬衫", "T恤", "上衣"],
  },
  {
    category: "bottom",
    terms: ["直筒裤", "阔腿裤", "牛仔裤", "半身裙", "西裤", "裤子"],
  },
  {
    category: "dress",
    terms: ["连衣裙"],
  },
  {
    category: "shoes",
    terms: ["运动鞋", "乐福鞋", "高跟鞋", "短靴", "长靴", "鞋子"],
  },
];

const COLORS = [
  "藏青色",
  "米白色",
  "深灰色",
  "浅灰色",
  "米色",
  "驼色",
  "棕色",
  "黑色",
  "白色",
  "灰色",
  "蓝色",
  "红色",
  "绿色",
  "粉色",
];

function extractOwnedClothes(input: string): OwnedClothing[] {
  const ownershipMatch = input.match(
    /(?:我衣柜里有|我已经有|我有|衣柜里有|已有|现有单品包括|我的衣柜有)([\s\S]*?)(?=(?:[，,]?\s*(?:我想|想要|想搭配|希望|需要|帮我|请帮我|搭配一套|用于))|[。；;!?！？]|$)/i
  );

  if (!ownershipMatch) return [];

  const ownedText = ownershipMatch[1];
  const candidates: {
    start: number;
    end: number;
    category: Category;
    term: string;
  }[] = [];

  for (const rule of CLOTHING_RULES) {
    for (const term of rule.terms) {
      let from = 0;

      while (true) {
        const start = ownedText.indexOf(term, from);
        if (start < 0) break;

        candidates.push({
          start,
          end: start + term.length,
          category: rule.category,
          term,
        });

        from = start + term.length;
      }
    }
  }

  // 优先保留较长的衣物名称，避免同一件衣服重复识别
  candidates.sort(
    (a, b) =>
      a.start - b.start ||
      b.term.length - a.term.length
  );

  const accepted: typeof candidates = [];

  for (const candidate of candidates) {
    const overlaps = accepted.some(
      (item) =>
        candidate.start < item.end &&
        candidate.end > item.start
    );

    if (!overlaps) accepted.push(candidate);
  }

  const result: OwnedClothing[] = [];
  const seen = new Set<string>();

  for (const item of accepted) {
    // 只在当前单品前面的文本中识别颜色，避免串到上一件衣服
    const previousText = ownedText
      .slice(0, item.start)
      .split(/[、,，和及]/)
      .pop() ?? "";

    const color = COLORS.find((value) =>
      previousText.includes(value)
    );

    const name = `${color ?? ""}${item.term}`;
    const key = `${item.category}:${name}`;

    if (seen.has(key)) continue;
    seen.add(key);

    result.push({
      id: `owned-${result.length + 1}`,
      name,
      category: item.category,
      ...(color ? { color } : {}),
    });
  }

  return result;
}

function recommendProducts(category: Category): string[] {
  return CATALOG
    .filter(
      (product) =>
        product.category === category &&
        bestOffer(product) !== undefined
    )
    .sort((a, b) => b.quality - a.quality)
    .slice(0, 2)
    .map((product) => product.id);
}

export function buildDynamicOutfit(
  input: string
): DynamicOutfitResult {
  const owned = extractOwnedClothes(input);

  // 没有识别到已有衣物时，不擅自判断用户缺少什么
  if (owned.length === 0) {
    return {
      owned: [],
      gaps: [],
      summary: {
        zh: "暂时没有识别到明确的已有衣物。请告诉我你已经拥有的衣服，例如：我有米色大衣、黑色直筒裤和白衬衫。",
        en: "I couldn't identify specific owned clothes. Please describe your wardrobe, for example: I own a beige coat, black straight-leg trousers and a white shirt.",
      },
    };
  }

  const ownedCategories = new Set(
    owned.map((item) => item.category)
  );

  // 有连衣裙时，不强制推荐裤子或上衣
  const requiredCategories: Category[] =
    ownedCategories.has("dress")
      ? ["coat", "shoes"]
      : ["coat", "top", "bottom", "shoes"];

  const gaps = requiredCategories
    .filter((category) => !ownedCategories.has(category))
    .map((category) => ({
      category,
      label: CATEGORY_LABEL[category],
      reason: {
        zh: `根据你提供的衣橱信息，暂未识别到${CATEGORY_LABEL[category].zh}，可以考虑补充。`,
        en: `No ${CATEGORY_LABEL[category].en.toLowerCase()} was identified in your wardrobe details.`,
      },
      productIds: recommendProducts(category),
    }));

  const summary: Text = {
    zh: `已识别到 ${owned.length} 件已有单品。搭配时优先使用你的衣物，只补充真正缺少的品类。`,
    en: `Identified ${owned.length} owned items. Your clothes are prioritised, and only missing categories are suggested.`,
  };

  return { owned, gaps, summary };
}
