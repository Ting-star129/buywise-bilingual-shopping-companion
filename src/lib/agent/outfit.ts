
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

  candidates.sort(
    (a, b) =>
      a.start - b.start || b.term.length - a.term.length,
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

// 根据用户表达判断穿搭风格
function detectStyle(input: string): Style | undefined {
  if (/通勤|上班|职场|办公室|正式/.test(input)) {
    return "commute";
  }

  if (/休闲|日常|周末|出游|逛街/.test(input)) {
    return "casual";
  }

  return undefined;
}

// 将已有衣物颜色转换为商品库颜色
function getOwnedColors(owned: OwnedClothing[]): string[] {
  return owned
    .map((item) => {
      if (!item.color) return undefined;
      return COLOR_MAP[item.color];
    })
    .filter((color): color is string => Boolean(color));
}

// 严格按照风格筛选商品，不用其他风格商品凑数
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
      if (bestOffer(product) === undefined) return false;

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

  // 有连衣裙时，不强制补充上衣和下装
  const ownedCategories = new Set(
    owned.map((item) => item.category),
  );

  const requiredCategories: Category[] =
    ownedCategories.has("dress")
      ? ["coat", "shoes"]
      : ["coat", "top", "bottom", "shoes"];

  // 没有识别到已有衣物时，从完整搭配所需品类开始推荐
  const missingCategories = requiredCategories.filter(
    (category) => !ownedCategories.has(category),
  );

  const gaps: OutfitGap[] = missingCategories.map(
    (category) => {
      const productIds = recommendProducts(
        category,
        owned,
        desiredStyle,
      );

      return {
        category,
        label: CATEGORY_LABEL[category],
        reason: {
          zh: productIds.length > 0
            ? `根据你的${desiredStyle === "commute" ? "通勤" : desiredStyle === "casual" ? "休闲" : "日常"}穿搭需求，可以考虑补充${CATEGORY_LABEL[category].zh}。`
            : `当前商品库暂时没有符合${desiredStyle === "casual" ? "休闲" : desiredStyle === "commute" ? "通勤" : "当前"}风格的${CATEGORY_LABEL[category].zh}，后续可以补充更多商品。`,
          en: productIds.length > 0
            ? `Consider adding ${CATEGORY_LABEL[category].en.toLowerCase()} to complete your outfit.`
            : `There are currently no ${desiredStyle ?? "matching"} products available in this category.`,
        },
        productIds,
      };
    },
  );

  const styleLabel =
    desiredStyle === "commute"
      ? "通勤风格"
      : desiredStyle === "casual"
        ? "休闲风格"
        : "日常风格";

  const summary: Text = {
    zh: owned.length > 0
      ? `已识别到 ${owned.length} 件已有单品。本次按照${styleLabel}筛选商品，优先使用你的衣物，只补充缺少的品类。`
      : `本次按照${styleLabel}为你规划搭配。当前商品库中没有合适商品的品类会明确标记，不会用其他风格的商品替代。`,
    en: owned.length > 0
      ? `Identified ${owned.length} owned items. Recommendations follow your requested style and prioritize your existing wardrobe.`
      : `This outfit follows your requested style. Categories without matching catalog products will be clearly marked.`,
  };

  return {
    owned,
    gaps,
    summary,
  };
}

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

// 根据用户表达判断本次穿搭风格
function detectStyle(input: string): Style | undefined {
  if (/通勤|上班|职场|办公室|正式/.test(input)) {
    return "commute";
  }

  if (/休闲|日常|周末|出游|逛街/.test(input)) {
    return "casual";
  }

  return undefined;
}

// 将已有衣物颜色转换为商品库中的颜色类型
function getOwnedColors(owned: OwnedClothing[]): string[] {
  return owned
    .map((item) => {
      if (!item.color) return undefined;
      return COLOR_MAP[item.color];
    })
    .filter((color): color is string => Boolean(color));
}

// 根据品类、风格和颜色偏好排序商品
function recommendProducts(
  category: Category,
  owned: OwnedClothing[],
  desiredStyle?: Style,
): string[] {
  const ownedColors = getOwnedColors(owned);
  const neutralColors = ["black", "white", "grey"];

  return CATALOG
    .filter(
      (product) =>
        product.category === category &&
        bestOffer(product) !== undefined
    )
    .map((product) => {
      let score = product.quality;

      // 优先匹配用户明确提出的穿搭风格
      if (desiredStyle) {
        score += product.styles.includes(desiredStyle) ? 2 : -1.5;
      }

      // 已有衣物颜色相同时适当加分
      if (ownedColors.includes(product.color)) {
        score += 0.5;
      }

      // 中性色作为搭配选择时具有较高的通用性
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
  input: string
): DynamicOutfitResult {
  const owned = extractOwnedClothes(input);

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

  const desiredStyle = detectStyle(input);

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
      productIds: recommendProducts(
        category,
        owned,
        desiredStyle
      ),
    }));

  const summary: Text = {
    zh: `已识别到 ${owned.length} 件已有单品。搭配时优先使用你的衣物，并结合${desiredStyle === "commute" ? "通勤风格" : desiredStyle === "casual" ? "休闲风格" : "现有衣物颜色"}筛选补充商品。`,
    en: `Identified ${owned.length} owned items. Recommendations consider your existing clothes and ${desiredStyle ?? "wardrobe"} preferences.`,
  };

  return { owned, gaps, summary };
}
