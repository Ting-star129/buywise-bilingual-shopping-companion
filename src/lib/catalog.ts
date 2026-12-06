/** Simulated product database shared by every scenario. Prices are demo data, never live. */
import coatOat from "@/assets/scene-select.jpg";
import coatGrey from "@/assets/product-coat-grey.jpg";
import coatNavy from "@/assets/product-coat-navy.jpg";
import coatBasic from "@/assets/product-coat-basic.jpg";
import sweater from "@/assets/product-sweater.jpg";
import knitBlack from "@/assets/product-knit-black.jpg";
import boots from "@/assets/product-boots.jpg";
import chelsea from "@/assets/product-chelsea.jpg";
import sneakers from "@/assets/scene-price.jpg";
import loafers from "@/assets/product-loafers.jpg";
import dressKnit from "@/assets/product-dress-knit.jpg";
import dressBlack from "@/assets/product-dress-black.jpg";
import trousers from "@/assets/product-trousers.jpg";

export type Lang = "zh" | "en";
export type Text = Record<Lang, string>;
export type Platform = "douyin" | "xhs" | "taobao" | "jd";
export type Category = "coat" | "top" | "dress" | "bottom" | "shoes";
export type Style = "commute" | "casual";
export type Material = "wool" | "leather" | "knit" | "cotton" | "synthetic";
export type Color = "camel" | "grey" | "navy" | "black" | "white" | "brown";

export const PLATFORMS: Platform[] = ["taobao", "jd", "douyin", "xhs"];
export const CATEGORIES: Category[] = ["coat", "top", "dress", "bottom", "shoes"];

/** One store record. coupon is off the list price; reduction applies when price >= threshold. */
export type Listing = {
  platform: Platform;
  price: number;
  coupon: number;
  threshold: number;
  reduction: number;
};

export type Product = {
  id: string;
  image: string;
  category: Category;
  name: Text;
  brand: string;
  material: Material;
  materialNote: Text;
  woolPct?: number;
  fleece?: boolean;
  color: Color;
  styles: Style[];
  quality: number;
  highlight: Text;
  risk: Text;
  sponsored?: boolean;
  listings: Listing[];
};

const L = (
  platform: Platform,
  price: number,
  coupon = 0,
  threshold = 0,
  reduction = 0,
): Listing => ({
  platform,
  price,
  coupon,
  threshold,
  reduction,
});

export const CATALOG: Product[] = [
  {
    id: "coat-oat",
    image: coatOat,
    category: "coat",
    brand: "MOLLY STUDIO",
    material: "wool",
    woolPct: 70,
    color: "camel",
    styles: ["commute"],
    quality: 4.7,
    name: {
      zh: "双排扣羊毛混纺长款大衣",
      en: "Double-breasted wool-blend long coat",
    },
    materialNote: {
      zh: "70% 羊毛混纺，双面呢工艺",
      en: "70% wool blend, double-faced",
    },
    highlight: {
      zh: "燕麦色百搭，版型挺括，通勤约会都适合",
      en: "Versatile oat tone, crisp cut for work or dates",
    },
    risk: {
      zh: "浅色易脏，需要干洗护理",
      en: "Light colour shows dirt, dry-clean only",
    },
    listings: [
      L("xhs", 1199, 100, 1000, 150),
      L("taobao", 1159, 80, 1000, 100),
      L("jd", 1229, 0, 1000, 200),
      L("douyin", 1099, 60),
    ],
  },
  {
    id: "coat-grey",
    image: coatGrey,
    category: "coat",
    brand: "NORTHLINE",
    material: "wool",
    woolPct: 90,
    color: "grey",
    styles: ["commute"],
    quality: 4.5,
    name: {
      zh: "灰色廓形高羊毛大衣",
      en: "Grey oversized high-wool coat",
    },
    materialNote: {
      zh: "90% 羊毛，手缝双面呢",
      en: "90% wool, hand-sewn double-faced",
    },
    highlight: {
      zh: "高羊毛含量，保暖轻盈，极简廓形",
      en: "High wool content, warm and light, minimal shape",
    },
    risk: {
      zh: "廓形偏大，小个子需选小一码",
      en: "Runs large; petite buyers should size down",
    },
    listings: [
      L("xhs", 899, 0, 800, 50),
      L("taobao", 899, 50, 800, 60),
      L("douyin", 869, 30),
      L("jd", 919, 0, 900, 100),
    ],
  },
  {
    id: "coat-navy",
    image: coatNavy,
    category: "coat",
    brand: "URBAN FOLK",
    material: "wool",
    woolPct: 50,
    color: "navy",
    styles: ["casual", "commute"],
    quality: 4.1,
    name: {
      zh: "藏青短款双排扣毛呢外套",
      en: "Navy short double-breasted pea coat",
    },
    materialNote: {
      zh: "50% 羊毛混纺",
      en: "50% wool blend",
    },
    highlight: {
      zh: "短款显高，休闲通勤两用",
      en: "Cropped length, works casual or office",
    },
    risk: {
      zh: "羊毛含量一般，久穿可能起球",
      en: "Moderate wool, may pill over time",
    },
    listings: [
      L("taobao", 599, 40),
      L("douyin", 569, 30, 500, 50),
      L("xhs", 619),
    ],
  },
  {
    id: "coat-basic",
    image: coatBasic,
    category: "coat",
    brand: "DAILY BASICS",
    material: "synthetic",
    woolPct: 30,
    color: "camel",
    styles: ["casual"],
    quality: 3.7,
    name: {
      zh: "基础款落肩呢大衣",
      en: "Basic drop-shoulder coat",
    },
    materialNote: {
      zh: "30% 羊毛 + 聚酯纤维",
      en: "30% wool + polyester",
    },
    highlight: {
      zh: "价格亲民，驼色好搭配",
      en: "Affordable, easy camel tone",
    },
    risk: {
      zh: "保暖性一般，面料偏薄",
      en: "Average warmth, thinner fabric",
    },
    listings: [
      L("douyin", 429, 30),
      L("taobao", 449, 0, 400, 30),
    ],
  },
  {
    id: "sweater",
    image: sweater,
    category: "top",
    brand: "KNIT LAB",
    material: "wool",
    woolPct: 60,
    color: "white",
    styles: ["commute", "casual"],
    quality: 4.5,
    name: {
      zh: "粗针高领羊毛毛衣",
      en: "Chunky-knit wool turtleneck",
    },
    materialNote: {
      zh: "60% 羊毛，粗针织",
      en: "60% wool, chunky knit",
    },
    highlight: {
      zh: "奶白色可内搭大衣，保暖不臃肿",
      en: "Cream layer under coats, warm not bulky",
    },
    risk: {
      zh: "粗针织略厚，修身外套内搭稍紧",
      en: "Thick knit, snug under slim coats",
    },
    listings: [
      L("taobao", 359, 30, 300, 30),
      L("jd", 379),
    ],
  },
  {
    id: "knit-black",
    image: knitBlack,
    category: "top",
    brand: "DAILY BASICS",
    material: "knit",
    color: "black",
    styles: ["commute"],
    quality: 4.2,
    name: {
      zh: "黑色修身打底针织衫",
      en: "Black slim knit base layer",
    },
    materialNote: {
      zh: "粘纤混纺细针织",
      en: "Viscose-blend fine knit",
    },
    highlight: {
      zh: "百搭打底，通勤必备",
      en: "Go-to base layer for work",
    },
    risk: {
      zh: "保暖度有限，需搭配外套",
      en: "Limited warmth on its own",
    },
    listings: [
      L("taobao", 199, 20),
      L("douyin", 189, 20),
    ],
  },
  {
    id: "boots",
    image: boots,
    category: "shoes",
    brand: "NORDWALK",
    material: "leather",
    fleece: true,
    color: "brown",
    styles: ["casual"],
    quality: 4.4,
    name: {
      zh: "加绒翻毛皮雪地短靴",
      en: "Fleece-lined suede snow boots",
    },
    materialNote: {
      zh: "牛反绒真皮 + 羊毛绒内里",
      en: "Cow suede + wool-fleece lining",
    },
    highlight: {
      zh: "加绒保暖，防滑大底",
      en: "Fleece-lined, non-slip sole",
    },
    risk: {
      zh: "翻毛皮怕水，雨雪天需防水喷雾",
      en: "Suede dislikes water; spray before rain",
    },
    listings: [
      L("jd", 699, 50, 600, 90),
      L("taobao", 659, 30),
    ],
  },
  {
    id: "chelsea",
    image: chelsea,
    category: "shoes",
    brand: "ATELIER K",
    material: "leather",
    fleece: true,
    color: "black",
    styles: ["commute"],
    quality: 4.6,
    name: {
      zh: "加绒真皮切尔西靴",
      en: "Fleece-lined leather Chelsea boots",
    },
    materialNote: {
      zh: "头层牛皮 + 薄绒内里",
      en: "Full-grain leather, light fleece",
    },
    highlight: {
      zh: "真皮质感，通勤正式都得体",
      en: "Real leather, polished for work",
    },
    risk: {
      zh: "新鞋需要磨合",
      en: "Needs a short break-in",
    },
    listings: [
      L("jd", 899, 0, 800, 100),
      L("taobao", 869, 50),
    ],
  },
  {
    id: "sneakers",
    image: sneakers,
    category: "shoes",
    brand: "AIRLINE",
    material: "synthetic",
    color: "white",
    styles: ["casual"],
    quality: 4.0,
    sponsored: true,
    name: {
      zh: "经典厚底小白鞋",
      en: "Classic platform white sneakers",
    },
    materialNote: {
      zh: "超纤皮革",
      en: "Microfibre leather",
    },
    highlight: {
      zh: "直播间专享券，日常百搭",
      en: "Livestream coupon, everyday staple",
    },
    risk: {
      zh: "不加绒，冬季保暖不足",
      en: "Not lined, cold in winter",
    },
    listings: [
      L("douyin", 599, 80, 500, 50),
      L("taobao", 579),
    ],
  },
  {
    id: "loafers",
    image: loafers,
    category: "shoes",
    brand: "DAILY BASICS",
    material: "leather",
    color: "brown",
    styles: ["commute"],
    quality: 4.1,
    name: {
      zh: "棕色真皮乐福鞋",
      en: "Brown leather penny loafers",
    },
    materialNote: {
      zh: "牛皮鞋面",
      en: "Cowhide upper",
    },
    highlight: {
      zh: "通勤百搭，性价比高",
      en: "Office staple, great value",
    },
    risk: {
      zh: "不加绒，深冬偏冷",
      en: "Unlined, cold in deep winter",
    },
    listings: [
      L("taobao", 329, 30),
      L("jd", 349),
    ],
  },
  {
    id: "dress-knit",
    image: dressKnit,
    category: "dress",
    brand: "MOLLY STUDIO",
    material: "knit",
    woolPct: 30,
    color: "camel",
    styles: ["commute"],
    quality: 4.4,
    name: {
      zh: "驼色修身针织连衣裙",
      en: "Camel fitted knit midi dress",
    },
    materialNote: {
      zh: "30% 羊毛针织",
      en: "30% wool knit",
    },
    highlight: {
      zh: "温柔通勤，可单穿可叠穿",
      en: "Soft office look, wear alone or layered",
    },
    risk: {
      zh: "修身款对身材有要求",
      en: "Fitted cut is less forgiving",
    },
    listings: [
      L("taobao", 459, 40, 400, 40),
      L("xhs", 439),
    ],
  },
  {
    id: "dress-black",
    image: dressBlack,
    category: "dress",
    brand: "DAILY BASICS",
    material: "cotton",
    color: "black",
    styles: ["commute", "casual"],
    quality: 4.0,
    name: {
      zh: "黑色长袖简约连衣裙",
      en: "Black long-sleeve simple dress",
    },
    materialNote: {
      zh: "棉混纺",
      en: "Cotton blend",
    },
    highlight: {
      zh: "基础黑色，怎么搭都不出错",
      en: "Black basic, impossible to get wrong",
    },
    risk: {
      zh: "面料偏薄，冬天需叠穿",
      en: "Thin fabric, layer up in winter",
    },
    listings: [
      L("douyin", 299, 40),
    ],
  },
  {
    id: "trousers",
    image: trousers,
    category: "bottom",
    brand: "NORTHLINE",
    material: "wool",
    woolPct: 20,
    color: "grey",
    styles: ["commute"],
    quality: 4.3,
    name: {
      zh: "炭灰高腰阔腿西裤",
      en: "Charcoal high-waist wide trousers",
    },
    materialNote: {
      zh: "20% 羊毛混纺",
      en: "20% wool blend",
    },
    highlight: {
      zh: "垂感好，显腿长",
      en: "Fluid drape, lengthens legs",
    },
    risk: {
      zh: "需要熨烫保持折线",
      en: "Needs pressing to keep the crease",
    },
    listings: [
      L("taobao", 289, 20),
      L("jd", 299, 0, 299, 30),
    ],
  },
  {
    id: "knit-cream",
    image: sweater,
    category: "top",
    brand: "KNIT LAB",
    material: "knit",
    woolPct: 40,
    color: "white",
    styles: ["commute", "casual"],
    quality: 4.3,
    name: {
      zh: "奶白色细针织打底衫",
      en: "Cream fine-knit base layer",
    },
    materialNote: {
      zh: "40% 羊毛细针织",
      en: "40% wool fine knit",
    },
    highlight: {
      zh: "比毛衣更薄更贴身，大衣内搭不显臃肿",
      en: "Thinner than a sweater, no bulk under coats",
    },
    risk: {
      zh: "细针织较娇贵，需手洗",
      en: "Delicate knit, hand wash",
    },
    listings: [
      L("taobao", 229, 20),
      L("douyin", 219, 20),
    ],
  },
  {
    id: "boots-ankle",
    image: chelsea,
    category: "shoes",
    brand: "ATELIER K",
    material: "leather",
    fleece: false,
    color: "black",
    styles: ["commute", "casual"],
    quality: 4.4,
    name: {
      zh: "黑色尖头踝靴",
      en: "Black pointed ankle boots",
    },
    materialNote: {
      zh: "头层牛皮",
      en: "Full-grain leather",
    },
    highlight: {
      zh: "尖头拉长腿线，通勤约会两用",
      en: "Pointed toe elongates legs, work or date night",
    },
    risk: {
      zh: "尖头款需磨合",
      en: "Pointed toe needs break-in",
    },
    listings: [
      L("taobao", 759, 50),
      L("jd", 779, 0, 700, 80),
    ],
  },
];

export const PRODUCT_BY_ID: Record<string, Product> = Object.fromEntries(
  CATALOG.map((p) => [p.id, p]),
);

export const getProduct = (id: string) => PRODUCT_BY_ID[id];

export const CATEGORY_LABEL: Record<Category, Text> = {
  coat: { zh: "大衣", en: "Coat" },
  top: { zh: "内搭", en: "Top" },
  dress: { zh: "连衣裙", en: "Dress" },
  bottom: { zh: "下装", en: "Bottoms" },
  shoes: { zh: "鞋子", en: "Shoes" },
};

export const STYLE_LABEL: Record<Style, Text> = {
  commute: { zh: "简约通勤风", en: "minimal commute" },
  casual: { zh: "休闲风", en: "casual" },
};

export const COLOR_LABEL: Record<Color, Text> = {
  camel: { zh: "驼色", en: "camel" },
  grey: { zh: "灰色", en: "grey" },
  navy: { zh: "藏青", en: "navy" },
  black: { zh: "黑色", en: "black" },
  white: { zh: "白色", en: "white" },
  brown: { zh: "棕色", en: "brown" },
};

export const MATERIAL_LABEL: Record<Material, Text> = {
  wool: { zh: "羊毛", en: "wool" },
  leather: { zh: "真皮", en: "leather" },
  knit: { zh: "针织", en: "knit" },
  cotton: { zh: "棉", en: "cotton" },
  synthetic: { zh: "混纺", en: "synthetic" },
};
