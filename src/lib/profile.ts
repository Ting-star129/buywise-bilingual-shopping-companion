import type { Category, Color, Style, Text } from "./catalog";

/** Simulated user profile shared by all scenarios. */
export const PROFILE = {
  name: { zh: "体验用户", en: "Demo user" } as Text,
  preferredColors: ["camel", "grey", "black", "white"] as Color[],
  defaultStyle: "commute" as Style,
  defaultBudget: 2000,
  size: "M",
};

export type WardrobeItem = { id: string; category: Category; color: Color; style: Style; name: Text };

/** Clothes the user already owns. These are never priced or added to the budget. */
export const WARDROBE: WardrobeItem[] = [
  { id: "w-shirt", category: "top", color: "white", style: "commute", name: { zh: "白色棉质衬衫", en: "White cotton shirt" } },
  { id: "w-turtle", category: "top", color: "black", style: "commute", name: { zh: "黑色高领打底衫", en: "Black turtleneck" } },
  { id: "w-pants", category: "bottom", color: "grey", style: "commute", name: { zh: "深灰直筒西裤", en: "Dark grey straight trousers" } },
  { id: "w-jeans", category: "bottom", color: "navy", style: "casual", name: { zh: "深蓝直筒牛仔裤", en: "Dark straight jeans" } },
  { id: "w-boots", category: "shoes", color: "black", style: "commute", name: { zh: "黑色低跟短靴", en: "Black low-heel ankle boots" } },
];
