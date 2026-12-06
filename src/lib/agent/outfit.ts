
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
    terms: ["白衬衫", "衬衫", "针织衫", "毛衣", "打底衫", "T恤"],
  },
  {
    category: "bottom",
    terms: ["直筒裤", "阔腿裤", "牛仔裤", "西裤", "半身裙", "裤子"],
  },
  {
    category: "dress",
    terms: ["连衣裙"],
  },
  {
    category: "shoes",
    terms: ["短靴", "长靴", "运动鞋", "乐福鞋", "高跟鞋", "鞋子"],
  },
];

const COLORS = [
  "藏青色", "米色", "驼色", "棕色",
  "黑色", "白色", "灰色", "蓝色",
];

function extractOwnedClothes(input: string): OwnedClothing[] {
  const result: OwnedClothing[] = [];
  const seen = new Set<string>();

  // 只将明确表达拥有的内容识别为已有衣物
  const ownershipMatch = input.match(
    /(?:我有|我已经有|我衣柜里有|衣柜里有|已有|现有单品包括|我的衣柜有)([\s\S]*?)(?:，|。|；|想|希望|需要搭配|帮我搭配|$)/i
  );

  if (!ownershipMatch) return result;

  const ownedText = ownershipMatch[1];

  for (const rule of CLOTHING_RULES) {
    for (const term of rule.terms) {
      let from = 0;

      while (true) {
        const index = ownedText.indexOf(term, from);
        if (index < 0) break;

        const prefix = ownedText.slice(
          Math.max(0, index - 5),
          index
        );

        const color = COLORS.find((c) => prefix.includes(c));
        const name = `${color ?? ""}${term}`;
        const key = `${rule.category}:${name}`;

        if (!seen.has(key)) {
          seen.add(key);
          result.push({
            id: `owned-${result.length + 1}`,
            name,
            category: rule.category,
            ...(color ? { color } : {}),
          });
        }

        from = index + term.length;
      }
    }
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

  const ownedCategories = new Set(
    owned.map((item) => item.category)
  );

  // 有连衣裙时不强制推荐裤子或上衣
  const requiredCategories: Category[] =
    ownedCategories.has("dress")
      ? ["coat", "shoes"]
      : ["coat", "top", "bottom", "shoes"];

  const gaps = requiredCategories
    .filter((category) => !ownedCategories.has(category))
    .map((category) => {
      const products = recommendProducts(category);

      return {
        category,
        label: CATEGORY_LABEL[category],
        reason: {
          zh: `根据你提供的衣橱信息，暂未识别到${CATEGORY_LABEL[category].zh}，可以考虑补充。`,
          en: `No ${CATEGORY_LABEL[category].en.toLowerCase()} was identified in your wardrobe details.`,
        },
        productIds: products,
      };
    });

  const summary: Text = owned.length
    ? {
        zh: `已识别到 ${owned.length} 件已有单品。搭配时优先使用你的衣物，只补充真正缺少的品类。`,
        en: `Identified ${owned.length} owned items. Your clothes are prioritised, and only missing categories are suggested.`,
      }
    : {
        zh: "暂时没有识别到明确的已有衣物。请告诉我你已经拥有的衣服，我再帮你分析搭配缺口。",
        en: "I couldn't identify specific owned clothes. Please describe your wardrobe so I can analyse the gaps.",
      };

  return { owned, gaps, summary };
}

