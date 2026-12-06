/** BuyWise demo catalog. All prices are illustrative demo data, not live offers. */
import coatOat from "@/assets/coat-oat.jpg";
import coatGrey from "@/assets/coat-grey.jpg";
import coatNavy from "@/assets/coat-navy.jpg";
import coatCamel from "@/assets/coat-camel.jpg";
import pufferBlack from "@/assets/puffer-black.jpg";
import pufferCream from "@/assets/puffer-cream.jpg";
import sweaterCream from "@/assets/sweater-cream.jpg";
import knitBlack from "@/assets/knit-black.jpg";
import knitCream from "@/assets/knit-cream.jpg";
import shirtBlue from "@/assets/shirt-blue.jpg";
import knitStripe from "@/assets/knit-stripe.jpg";
import sweaterBrown from "@/assets/sweater-brown.jpg";
import trousersGrey from "@/assets/trousers-grey.jpg";
import jeansBlue from "@/assets/jeans-blue.jpg";
import trousersBlack from "@/assets/trousers-black.jpg";
import skirtKnit from "@/assets/skirt-knit.jpg";
import skirtPleated from "@/assets/skirt-pleated.jpg";
import leggingsFleece from "@/assets/leggings-fleece.jpg";
import dressCamel from "@/assets/dress-camel.jpg";
import dressBlack from "@/assets/dress-black.jpg";
import dressGrey from "@/assets/dress-grey.jpg";
import snowBoots from "@/assets/snow-boots.jpg";
import chelseaBoots from "@/assets/chelsea-boots.jpg";
import sneakersWhite from "@/assets/sneakers-white.jpg";

export type Lang = "zh" | "en";
export type Text = Record<Lang, string>;
export type Platform = "douyin" | "xhs" | "taobao" | "jd";
export type Category = "coat" | "top" | "dress" | "bottom" | "shoes";
export type Style = "commute" | "casual";
export type Material = "wool" | "leather" | "knit" | "cotton" | "synthetic";
export type Color = "camel" | "grey" | "navy" | "black" | "white" | "brown";
export const PLATFORMS: Platform[] = ["taobao", "jd", "douyin", "xhs"];
export const CATEGORIES: Category[] = ["coat", "top", "dress", "bottom", "shoes"];
export type Listing = { platform: Platform; price: number; coupon: number; threshold: number; reduction: number };
export type Product = {
  id: string; image: string; category: Category; name: Text; brand: string; material: Material;
  materialNote: Text; woolPct?: number; fleece?: boolean; color: Color; styles: Style[];
  quality: number; highlight: Text; risk: Text; sponsored?: boolean; listings: Listing[];
};
const L = (platform: Platform, price: number, coupon = 0, threshold = 0, reduction = 0): Listing => ({ platform, price, coupon, threshold, reduction });
const T = (zh: string, en: string): Text => ({ zh, en });
const P = (id: string, image: string, category: Category, name: Text, brand: string, material: Material, materialNote: Text, color: Color, styles: Style[], quality: number, highlight: Text, risk: Text, listings: Listing[], extra: { woolPct?: number; fleece?: boolean; sponsored?: boolean } = {}): Product => ({ id, image, category, name, brand, material, materialNote, color, styles, quality, highlight, risk, listings, ...extra });

export const CATALOG: Product[] = [
  P("coat-oat", coatOat, "coat", T("燕麦色双排扣羊毛大衣", "Oat double-breasted wool coat"), "MOLLY STUDIO", "wool", T("70% 羊毛混纺", "70% wool blend"), "camel", ["commute"], 4.7, T("经典长款版型，通勤百搭", "Classic long silhouette for work"), T("浅色需注意日常打理", "Light colour needs care"), [L("xhs",1199,100,1000,150),L("taobao",1159,80,1000,100),L("jd",1229),L("douyin",1099,60)], {woolPct:70}),
  P("coat-grey", coatGrey, "coat", T("灰色廓形羊毛大衣", "Grey oversized wool coat"), "NORTHLINE", "wool", T("90% 羊毛", "90% wool"), "grey", ["commute"], 4.5, T("高羊毛含量，简约有质感", "High wool content, clean finish"), T("廓形偏宽松，建议核对尺码", "Relaxed fit; check sizing"), [L("xhs",899,0,800,50),L("taobao",899,50,800,60),L("douyin",869,30),L("jd",919)], {woolPct:90}),
  P("coat-navy", coatNavy, "coat", T("藏青短款毛呢外套", "Navy cropped wool coat"), "URBAN FOLK", "wool", T("50% 羊毛混纺", "50% wool blend"), "navy", ["casual","commute"], 4.1, T("短款显比例，休闲通勤两用", "Cropped cut for casual or office"), T("羊毛含量一般", "Moderate wool content"), [L("taobao",599,40),L("douyin",569,30,500,50),L("xhs",619)], {woolPct:50}),
  P("coat-camel", coatCamel, "coat", T("驼色落肩呢大衣", "Camel drop-shoulder coat"), "DAILY BASICS", "synthetic", T("羊毛混纺面料", "Wool-blend fabric"), "camel", ["casual"], 3.9, T("温暖驼色，适合日常叠穿", "Warm camel tone for layering"), T("面料厚度中等", "Medium-weight fabric"), [L("douyin",429,30),L("taobao",449,0,400,30)], {woolPct:30}),
  P("puffer-black", pufferBlack, "coat", T("黑色短款羽绒服", "Black cropped down jacket"), "NORDWARM", "synthetic", T("轻量羽绒填充", "Lightweight down filling"), "black", ["casual"], 4.4, T("短款轻便，适合日常通勤", "Light cropped everyday warmth"), T("需查看具体充绒量", "Check the stated down fill"), [L("taobao",699,50),L("jd",729),L("douyin",679,30)]),
  P("puffer-cream", pufferCream, "coat", T("米白色长款羽绒服", "Cream long down coat"), "NORDWARM", "synthetic", T("长款羽绒填充", "Longline down filling"), "white", ["commute","casual"], 4.3, T("长款覆盖度好，浅色清爽", "Long coverage in a fresh light tone"), T("浅色易沾污", "Light colour can stain"), [L("taobao",899,80),L("jd",929,50),L("xhs",919)]),
  P("sweater", sweaterCream, "top", T("奶白色高领粗针毛衣", "Cream chunky turtleneck"), "KNIT LAB", "wool", T("60% 羊毛粗针织", "60% wool chunky knit"), "white", ["commute","casual"], 4.5, T("保暖柔软，适合搭配大衣", "Warm soft layer under coats"), T("厚针织不适合紧身外套", "Thick knit needs a roomy coat"), [L("taobao",359,30,300,30),L("jd",379)], {woolPct:60}),
  P("knit-black", knitBlack, "top", T("黑色修身打底针织衫", "Black slim knit base layer"), "DAILY BASICS", "knit", T("粘纤混纺细针织", "Viscose-blend fine knit"), "black", ["commute"], 4.2, T("百搭打底，适合叠穿", "Versatile base layer"), T("单穿保暖度有限", "Limited warmth on its own"), [L("taobao",199,20),L("douyin",189,20)]),
  P("knit-cream", knitCream, "top", T("奶白色细针织打底衫", "Cream fine-knit base layer"), "KNIT LAB", "knit", T("40% 羊毛细针织", "40% wool fine knit"), "white", ["commute","casual"], 4.3, T("轻薄贴身，大衣内搭不臃肿", "Light layer without bulk"), T("面料较娇贵，建议轻柔洗涤", "Delicate fabric; wash gently"), [L("taobao",229,20),L("douyin",219,20)], {woolPct:40}),
  P("shirt-blue", shirtBlue, "top", T("浅蓝色基础衬衫", "Light blue classic shirt"), "MORNING EDIT", "cotton", T("棉混纺面料", "Cotton-blend fabric"), "navy", ["commute"], 4.2, T("清爽利落，可单穿或叠穿", "Crisp and easy to layer"), T("浅色需注意透感", "Check opacity in light colours"), [L("taobao",189,20),L("jd",209),L("xhs",199)]),
  P("knit-stripe", knitStripe, "top", T("黑白条纹针织衫", "Black-and-white striped knit"), "WEEKEND KNIT", "knit", T("柔软混纺针织", "Soft blended knit"), "white", ["casual"], 4.1, T("条纹增加层次，适合休闲搭配", "Stripes add a casual accent"), T("图案风格相对明显", "A more distinctive pattern"), [L("taobao",259,20),L("douyin",249)]),
  P("sweater-brown", sweaterBrown, "top", T("咖啡色高领毛衣", "Coffee brown turtleneck"), "KNIT LAB", "knit", T("中厚针织面料", "Midweight knit"), "brown", ["commute","casual"], 4.2, T("深棕色耐看，适合秋冬", "Rich brown for autumn and winter"), T("深色衣物建议分开洗涤", "Wash dark colours separately"), [L("taobao",299,30),L("jd",319)]),
  P("trousers", trousersGrey, "bottom", T("炭灰色高腰阔腿西裤", "Charcoal high-waist wide trousers"), "NORTHLINE", "wool", T("20% 羊毛混纺", "20% wool blend"), "grey", ["commute"], 4.3, T("垂感好，显腿长", "Fluid drape lengthens the leg"), T("建议熨烫保持裤线", "Press to maintain the crease"), [L("taobao",289,20),L("jd",299,0,299,30)], {woolPct:20}),
  P("jeans-blue", jeansBlue, "bottom", T("浅蓝色直筒牛仔裤", "Light-blue straight jeans"), "DENIM DAY", "cotton", T("棉质牛仔面料", "Cotton denim"), "navy", ["casual"], 4.2, T("直筒版型日常好搭", "Easy straight fit for everyday"), T("初次洗涤建议单独清洗", "Wash separately the first time"), [L("taobao",239,20),L("douyin",229),L("jd",259)]),
  P("trousers-black", trousersBlack, "bottom", T("黑色直筒西裤", "Black straight-leg trousers"), "DAILY BASICS", "synthetic", T("垂感混纺面料", "Drapey blended fabric"), "black", ["commute"], 4.1, T("简洁利落，适合通勤", "Clean and polished for work"), T("需根据身高选择裤长", "Check inseam for your height"), [L("taobao",219,20),L("jd",239)]),
  P("skirt-knit", skirtKnit, "bottom", T("奶白色针织半身裙", "Cream knit midi skirt"), "SOFT FORM", "knit", T("弹力针织面料", "Stretch knit fabric"), "white", ["commute","casual"], 4.0, T("柔和配色，适合搭配针织上衣", "Soft tone pairs with knit tops"), T("浅色建议搭配合适内搭", "Choose suitable underlayers"), [L("taobao",199,20),L("xhs",219)]),
  P("skirt-pleated", skirtPleated, "bottom", T("黑色百褶半身裙", "Black pleated midi skirt"), "MORNING EDIT", "synthetic", T("轻盈垂感面料", "Light drapey fabric"), "black", ["commute","casual"], 4.1, T("百褶设计有层次，搭配灵活", "Pleats add movement and texture"), T("褶皱需注意收纳", "Store carefully to protect pleats"), [L("taobao",229,20),L("douyin",219)]),
  P("leggings-fleece", leggingsFleece, "bottom", T("黑色加绒打底裤", "Black fleece-lined leggings"), "WARM DAYS", "synthetic", T("弹力加绒面料", "Stretch fleece-lined fabric"), "black", ["casual"], 4.0, T("加绒保暖，适合冬季叠穿", "Fleece lining for winter layering"), T("需确认厚度与尺码", "Check thickness and sizing"), [L("taobao",129,10),L("douyin",119)]),
  P("dress-knit", dressCamel, "dress", T("驼色修身针织连衣裙", "Camel fitted knit dress"), "MOLLY STUDIO", "knit", T("30% 羊毛针织", "30% wool knit"), "camel", ["commute"], 4.4, T("温柔通勤，可单穿或叠穿", "Soft office look, wear alone or layered"), T("修身款需留意版型", "Fitted cut; check the fit"), [L("taobao",459,40,400,40),L("xhs",439)], {woolPct:30}),
  P("dress-black", dressBlack, "dress", T("黑色长袖简约连衣裙", "Black long-sleeve simple dress"), "DAILY BASICS", "cotton", T("棉混纺", "Cotton blend"), "black", ["commute","casual"], 4.0, T("基础黑色，日常搭配不易出错", "A versatile black everyday basic"), T("冬季建议搭配外套", "Layer with a coat in winter"), [L("douyin",299,40),L("taobao",319)]),
  P("dress-grey", dressGrey, "dress", T("深灰色针织连衣裙", "Dark-grey knit dress"), "SOFT FORM", "knit", T("柔软弹力针织", "Soft stretch knit"), "grey", ["commute","casual"], 4.2, T("简约显气质，适合秋冬叠穿", "Minimal and easy to layer"), T("针织面料需避免挂丝", "Avoid snagging the knit"), [L("taobao",389,30),L("jd",409)]),
  P("boots", snowBoots, "shoes", T("驼色加绒雪地靴", "Camel fleece-lined snow boots"), "NORDWALK", "leather", T("牛反绒鞋面，绒感内里", "Cow suede upper with fleece lining"), "brown", ["casual"], 4.4, T("加绒保暖，适合寒冷天气", "Warm fleece lining for cold days"), T("翻毛皮需避免长时间淋雨", "Protect suede from heavy rain"), [L("jd",699,50,600,90),L("taobao",659,30)], {fleece:true}),
  P("chelsea", chelseaBoots, "shoes", T("黑色真皮切尔西靴", "Black leather Chelsea boots"), "ATELIER K", "leather", T("真皮鞋面，简洁靴型", "Leather upper, clean boot shape"), "black", ["commute"], 4.6, T("利落百搭，通勤休闲皆可", "Polished for work or casual wear"), T("新鞋可能需要磨合", "May need a short break-in"), [L("jd",899,0,800,100),L("taobao",869,50)]),
  P("sneakers", sneakersWhite, "shoes", T("白色简约厚底运动鞋", "Minimal white platform sneakers"), "AIRLINE", "synthetic", T("超纤合成革鞋面", "Microfibre synthetic upper"), "white", ["casual"], 4.0, T("日常百搭，适合休闲出行", "An easy everyday casual pair"), T("非加绒款，深冬保暖有限", "Unlined; limited warmth in deep winter"), [L("douyin",599,80,500,50),L("taobao",579)], {sponsored:true}),
];

export const PRODUCT_BY_ID: Record<string, Product> = Object.fromEntries(CATALOG.map((p) => [p.id, p]));
export const getProduct = (id: string) => PRODUCT_BY_ID[id];
export const CATEGORY_LABEL: Record<Category, Text> = { coat:T("大衣/外套","Coats"), top:T("上衣","Tops"), dress:T("连衣裙","Dresses"), bottom:T("下装","Bottoms"), shoes:T("鞋子","Shoes") };
export const STYLE_LABEL: Record<Style, Text> = { commute:T("简约通勤风","minimal commute"), casual:T("休闲风","casual") };
export const COLOR_LABEL: Record<Color, Text> = { camel:T("驼色","camel"), grey:T("灰色","grey"), navy:T("藏青/蓝色","navy/blue"), black:T("黑色","black"), white:T("白色","white"), brown:T("棕色","brown") };
export const MATERIAL_LABEL: Record<Material, Text> = { wool:T("羊毛","wool"), leather:T("真皮","leather"), knit:T("针织","knit"), cotton:T("棉","cotton"), synthetic:T("混纺/合成面料","synthetic/blend") };
