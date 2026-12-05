import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { explain, understand } from "./shopping-ai.server";
import type { SelectTask } from "./select";

/** Limits keep one request small: the model is only called when the user sends or confirms a change. */
export const MAX_INPUT_CHARS = 500;

const taskSchema = z.object({
  category: z.enum(["coat", "top", "dress", "bottom", "shoes"]).optional(),
  unsupportedItem: z.string().max(30).optional(),
  budget: z.number().positive().max(1_000_000).optional(),
  budgetStrict: z.boolean(),
  styles: z.array(z.enum(["commute", "casual"])).max(2),
  materials: z.array(z.enum(["wool", "leather", "knit", "cotton", "synthetic"])).max(5),
  colors: z.array(z.enum(["camel", "grey", "navy", "black", "white", "brown"])).max(6),
  platforms: z.array(z.enum(["douyin", "xhs", "taobao", "jd"])).max(4),
  mustHave: z.array(z.enum(["fleece"])).max(1),
  excluded: z.array(z.string().max(40)).max(30),
});

/** zod marks optional keys as `T | undefined`; the app's task type omits them instead. */
const toTask = (t: z.infer<typeof taskSchema>): SelectTask => {
  const { category, unsupportedItem, budget, ...rest } = t;
  const out: SelectTask = rest;
  if (category) out.category = category;
  if (unsupportedItem) out.unsupportedItem = unsupportedItem;
  if (budget !== undefined) out.budget = budget;
  return out;
};

/** Step 1: DeepSeek turns the latest message into the changes to the current task. */
export const understandRequest = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({
    text: z.string().trim().min(1).max(MAX_INPUT_CHARS),
    task: taskSchema,
    history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(300) })).max(6),
    shown: z.array(z.string().max(40)).max(6),
  }).parse(d))
  .handler(async ({ data }) => understand({ text: data.text, task: toTask(data.task), history: data.history, shown: data.shown }));

/** Step 2: the server re-runs the filter for this task and DeepSeek explains those exact products. */
export const explainRecommendations = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ task: taskSchema, lang: z.enum(["zh", "en"]) }).parse(d))
  .handler(async ({ data }) => explain(toTask(data.task), data.lang));
