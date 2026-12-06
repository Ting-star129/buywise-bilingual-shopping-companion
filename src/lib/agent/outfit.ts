
import {
  CATALOG,
  CATEGORY_LABEL,
  type Category,
  type Style,
  type Text,
} from "../catalog";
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

const COLOR_MAP: Record<string, string> = {
  藏青色: "navy",
  米白色: "white",
  深灰色: "grey",
  浅灰色: "grey",
  米色: "camel",
  驼色: "camel",
  棕色: "brown",
  黑色: "black",
  白色: "white",
  灰色: "grey",
  蓝色: "navy",
};

function extractOwnedClothes(input: string): OwnedClothing[] {
  const ownershipMatch = input.match(
    /(?:我衣柜里有|我已经有|我有|衣柜里有|已有|现有单品包括|我的衣柜有)([\s\S]*?)(?=(?:[，,]?\s*(?:我想|想要|想搭配|希望|需要|帮我|请帮我|搭配一套|用于))|[。；;!?！？]|$)/i,
  );

  if (!ownershipMatch) return [];

  const ownedText = ownershipMatch[1] ?? "";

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

  candidates.sort(
    (a, b) => a.start - b.start || b.term.length - a.term.length,
  );

  const accepted: typeof candidates = [];

  for (const candidate of candidates) {
    const overlaps = accepted.some(
      (item) =>
        candidate.start < item.end &&
        candidate.end > item.start,
    );

    if (!overlaps) accepted.push(candidate);
  }

  const result: OwnedClothing[] = [];
  const seen = new Set<string>();

  for (const item of accepted) {
    const previousText = ownedText
      .slice(0, item.start)
      .split(/[、,，和及]/)
      .pop() ?? "";

    const color = COLORS.find((value) =>
      previousText.includes(value),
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

function detectStyle(input: string): Style | undefined {
  if (/通勤|上班|职场|办公室|正式/.test(input)) {
    return "commute";
  }

  if (/休闲|日常|周末|出游|逛街/.test(input)) {
    return "casual";
  }

  return undefined;
}

function getOwnedColors(owned: OwnedClothing[]): string[] {
  return owned
    .map((item) => {
      if (!item.color) return undefined;
      return COLOR_MAP[item.color];
    })
    .filter((color): color is string => Boolean(color));
}

function recommendProducts(
  category: Category,
  owned: OwnedClothing[],
  desiredStyle?: Style,
): string[] {
  const ownedColors = getOwnedColors(owned);
  const neutralColors = ["black", "white", "grey"];

  return CATALOG
    .filter((product) => {
      if (product.category !== category) return false;
      if (!bestOffer(product)) return false;

      // 指定风格时严格筛选，不用其他风格商品凑数
      if (
        desiredStyle &&
        !product.styles.includes(desiredStyle)
      ) {
        return false;
      }

      return true;
    })
    .map((product) => {
      let score = product.quality;

      if (ownedColors.includes(product.color)) {
        score += 0.5;
      }

      if (neutralColors.includes(product.color)) {
        score += 0.3;
      }

      return {
        id: product.id,
        score,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((product) => product.id);
}

export function buildDynamicOutfit(
  input: string,
): DynamicOutfitResult {
  const owned = extractOwnedClothes(input);
  const desiredStyle = detectStyle(input);

  const ownedCategories = new Set(
    owned.map((item) => item.category),
  );

  // 已有连衣裙时，只考虑外套和鞋子，不强制搭配上衣、裤子
  const requiredCategories: Category[] =
    ownedCategories.has("dress")
      ? ["coat", "shoes"]
      : ["coat", "top", "bottom", "shoes"];

  const missingCategories = requiredCategories.filter(
    (category) => !ownedCategories.has(category),
  );

  const gaps: OutfitGap[] = missingCategories.map((category) => {
    const productIds = recommendProducts(
      category,
      owned,
      desiredStyle,
    );

    const styleName =
      desiredStyle === "commute"
        ? "通勤"
        : desiredStyle === "casual"
          ? "休闲"
          : "日常";

    return {
      category,
      label: CATEGORY_LABEL[category],
      reason: {
        zh: productIds.length > 0
          ? `根据你的${styleName}穿搭需求，可以考虑补充${CATEGORY_LABEL[category].zh}。`
          : `当前商品库暂时没有符合${styleName}风格的${CATEGORY_LABEL[category].zh}，不会用其他风格的商品替代。`,
        en: productIds.length > 0
          ? `Consider adding ${CATEGORY_LABEL[category].en.toLowerCase()} to complete your outfit.`
          : `There are currently no matching ${styleName.toLowerCase()} products in this category.`,
      },
      productIds,
    };
  });

  const styleLabel =
    desiredStyle === "commute"
      ? "通勤风格"
      : desiredStyle === "casual"
        ? "休闲风格"
        : "日常风格";

  const summary: Text = {
    zh: owned.length > 0
      ? `已识别到 ${owned.length} 件已有单品。本次按照${styleLabel}筛选商品，优先使用你的衣物，只补充缺少的品类。`
      : `本次按照${styleLabel}为你规划搭配。没有提供已有衣物时，会直接从完整搭配所需品类开始推荐。商品库没有合适商品的品类会明确标记。`,
    en: owned.length > 0
      ? `Identified ${owned.length} owned items. Recommendations follow your requested style and prioritize your existing wardrobe.`
      : `This outfit follows your requested style. Matching products will be recommended directly, and unavailable categories will be clearly marked.`,
  };

  return {
    owned,
    gaps,
    summary,
  };
}
