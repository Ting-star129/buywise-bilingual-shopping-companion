/** One honest sentence describing which conditions a result was filtered by. Built from the task only, never from the model. */
import { CATEGORY_LABEL, COLOR_LABEL, MATERIAL_LABEL, STYLE_LABEL, type Lang, type Platform, type Text } from "./catalog";
import type { SelectTask } from "./select";

const PLATFORM_LABEL: Record<Platform, Text> = {
  douyin: { zh: "抖音", en: "Douyin" },
  xhs: { zh: "小红书", en: "Xiaohongshu" },
  taobao: { zh: "淘宝", en: "Taobao" },
  jd: { zh: "京东", en: "JD" },
};

/** The conditions of a task as short labels, in the order a shopper would say them. */
export function taskConditions(task: SelectTask, lang: Lang): string[] {
  const out: string[] = [];
  if (task.category) out.push(CATEGORY_LABEL[task.category][lang]);
  for (const m of task.materials) out.push(MATERIAL_LABEL[m][lang]);
  for (const c of task.colors) out.push(COLOR_LABEL[c][lang]);
  for (const s of task.styles) out.push(STYLE_LABEL[s][lang]);
  if (task.mustHave.includes("fleece")) out.push(lang === "zh" ? "加绒" : "fleece-lined");
  if (task.budget !== undefined) {
    out.push(lang === "zh" ? `¥${task.budget} ${task.budgetStrict ? "以内" : "左右"}` : `${task.budgetStrict ? "up to" : "around"} ¥${task.budget}`);
  }
  if (task.platforms.length) {
    const names = task.platforms.map((p) => PLATFORM_LABEL[p][lang]).join("/");
    out.push(lang === "zh" ? `仅限${names}` : `${names} only`);
  }
  return out;
}

export const hasConditions = (task: SelectTask): boolean =>
  task.category !== undefined || task.unsupportedItem !== undefined || task.budget !== undefined ||
  task.styles.length + task.materials.length + task.colors.length + task.platforms.length + task.mustHave.length > 0;

export function taskSummary(task: SelectTask, count: number): Text {
  const zh = taskConditions(task, "zh").join(" · ");
  const en = taskConditions(task, "en").join(" · ");
  if (count === 0) {
    return {
      zh: zh ? `按你的条件（${zh}）筛选后，演示商品库里没有符合的商品。` : "演示商品库里没有符合的商品。",
      en: en ? `Nothing in the demo catalog meets your conditions (${en}).` : "Nothing in the demo catalog matches.",
    };
  }
  return {
    zh: zh ? `按你的条件（${zh}），从演示商品库里筛出 ${count} 件：` : `从演示商品库里筛出 ${count} 件：`,
    en: en ? `Filtered by your conditions (${en}), ${count} from the demo catalog:` : `${count} from the demo catalog:`,
  };
}
