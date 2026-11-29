import coat from "@/assets/scene-select.jpg";
import sweater from "@/assets/product-sweater.jpg";
import boots from "@/assets/product-boots.jpg";
import sneakers from "@/assets/scene-price.jpg";
import type { ScenarioId } from "./scenarios";
import type { Lang } from "./dictionary";

export type Platform = "douyin" | "xhs" | "taobao" | "jd";

/** Unified product shape; later replaced by the simulated product database. */
export type Product = {
  id: string;
  image: string;
  name: Record<Lang, string>;
  brand: string;
  platform: Platform;
  price: number;
  finalPrice: number;
  match: number;
  reason: Record<Lang, string>;
  sponsored?: boolean;
};

export const PRODUCTS: Record<string, Product> = {
  coat: { id: "coat", image: coat, brand: "MOLLY STUDIO", platform: "xhs", price: 1199, finalPrice: 989, match: 94,
    name: { zh: "双排扣羊毛混纺长款大衣", en: "Double-breasted wool-blend long coat" },
    reason: { zh: "燕麦色百搭，70% 羊毛，叠券后低于预算", en: "Versatile oat tone, 70% wool, under budget with coupons" } },
  sweater: { id: "sweater", image: sweater, brand: "KNIT LAB", platform: "taobao", price: 359, finalPrice: 299, match: 91,
    name: { zh: "粗针高领羊毛毛衣", en: "Chunky-knit wool turtleneck" },
    reason: { zh: "奶白色可内搭大衣，保暖不臃肿", en: "Cream layer under coats, warm but not bulky" } },
  boots: { id: "boots", image: boots, brand: "NORDWALK", platform: "jd", price: 699, finalPrice: 559, match: 88,
    name: { zh: "加绒翻毛皮雪地短靴", en: "Fleece-lined suede ankle boots" },
    reason: { zh: "京东自营次日达，防滑大底", en: "Next-day delivery, non-slip sole" } },
  sneakers: { id: "sneakers", image: sneakers, brand: "AIRLINE", platform: "douyin", price: 599, finalPrice: 469, match: 82, sponsored: true,
    name: { zh: "经典厚底小白鞋", en: "Classic platform white sneakers" },
    reason: { zh: "直播间专享券，到手价全网最低", en: "Livestream coupon, lowest final price online" } },
};

export const SCENARIO_PRODUCTS: Record<ScenarioId, string[]> = {
  plan: ["coat", "sweater", "boots"],
  select: ["coat", "sweater", "sneakers"],
  price: ["sneakers", "boots", "coat"],
  outfit: ["coat", "sweater", "boots"],
};
