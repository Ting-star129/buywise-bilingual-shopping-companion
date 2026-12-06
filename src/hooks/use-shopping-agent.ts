
import { useCallback, useRef, useState } from "react";
import type { ScenarioId } from "@/lib/scenarios";
import {
  priceDataFor,
  PROGRESS_STEP_COUNT,
  type PriceData,
} from "@/lib/mock-agent";
import {
  actionFromText,
  alternatives,
  applyAction,
  finalPrice,
  swapOne,
  wantsCompare,
  type ProductFilters,
  type QuickAction,
} from "@/lib/quick-actions";
import {
  buildDynamicOutfit,
  type DynamicOutfitResult,
} from "@/lib/agent/outfit";
import { inferScenario, parseMessage } from "@/lib/agent/parse";
import { getProduct, type Category, type Text } from "@/lib/catalog";
import { hasConditions, taskSummary } from "@/lib/task-summary";
import {
  emptyTask,
  applyPatch,
  selectProducts,
  type SelectTask,
  type TaskPatch,
} from "@/lib/select";
import {
  understandRequest,
  explainRecommendations,
} from "@/lib/shopping-ai.functions";
import { useI18n } from "@/lib/i18n";

export type StepStatus = "pending" | "running" | "done";

export type ChatMessage =
  | { id: number; role: "user"; text: string }
  | ({ id: number; role: "agent" } & AgentReply);

export type AgentReply = {
  scenario: ScenarioId;
  productIds: string[];
  priceData?: PriceData;
  outfit?: DynamicOutfitResult;
  note?: QuickAction;
  filters?: ProductFilters;
  aiSummary?: string;
  aiReasons?: Record<string, string>;
  /** What this reply did, built by the app itself; shown when the AI wrote no summary. */
  summary?: Text;
  /** Why no products are shown. "unclear": the request names nothing the demo catalog can filter by. */
  empty?: "unsupported" | "no_match" | "unclear";
  unsupportedItem?: string;
  /** The lowest budget that would give a result, when the budget is what rules everything out. */
  relaxBudget?: number;
  /** Set when the AI could not be reached and built-in rules read the request instead. */
  aiError?: string;
  /** The reply compares the listed products with each other. */
  compare?: boolean;
};

/** "这件大衣" means the user owns it; the outfit builder only recognises "我有…". */
const asOwned = (text: string) => text.replace(/用?(?:这件|这条|这双|这款)/, "我有");

const WOOL_COAT_CASE: SelectTask = { ...emptyTask(), category: "coat", materials: ["wool"], budget: 1000, budgetStrict: true };

function buildReply(
  scenario: ScenarioId,
  productIds: string[],
  note?: QuickAction,
  outfit?: DynamicOutfitResult,
  filters?: ProductFilters,
  aiSummary?: string,
  aiReasons?: Record<string, string>,
): AgentReply {
  const reply: AgentReply = { scenario, productIds };
  const priceData = scenario === "price" && productIds.length === 1 ? priceDataFor(productIds[0]) : undefined;
  if (priceData) reply.priceData = priceData;
  if (note) reply.note = note;
  if (outfit) reply.outfit = outfit;
  if (filters) reply.filters = filters;
  if (aiSummary) reply.aiSummary = aiSummary;
  if (aiReasons) reply.aiReasons = aiReasons;
  return reply;
}

const idle = (): StepStatus[] =>
  Array.from({ length: PROGRESS_STEP_COUNT }, () => "pending");

function mergeCategories(
  previous: Category[],
  incoming: Category[],
  operation: "replace" | "add" | "remove" | null,
): Category[] {
  if (!incoming.length || !operation) return previous;
  if (operation === "replace") return incoming;
  if (operation === "add") return [...new Set([...previous, ...incoming])];
  return previous.filter((category) => !incoming.includes(category));
}

function taskToFilters(task: SelectTask): ProductFilters {
  return {
    ...(task.category ? { categories: [task.category] } : {}),
    ...(task.budget !== undefined ? { budget: task.budget } : {}),
  };
}

function fallbackPatch(value: string, current: SelectTask): TaskPatch {
  const parsed = parseMessage(value, undefined);
  const patch: TaskPatch = {
    intent: current.category || current.budget !== undefined ? "update" : "new",
  };

  const firstCategory = parsed.categories[0];
  if (firstCategory) patch.category = firstCategory;
  if (parsed.budget !== undefined) {
    patch.budget = parsed.budget;
    patch.budgetStrict = /以内|不超过|最多|under|at most/i.test(value);
  }
  if (parsed.material) patch.materials = [parsed.material];
  if (parsed.style) patch.styles = [parsed.style];
  if (parsed.color) patch.colors = [parsed.color];
  if (parsed.platforms.length) patch.platforms = parsed.platforms;

  // 明确的“羊毛大衣”需求必须锁定大衣品类和羊毛材质。
  if (/羊毛.*大衣|大衣.*羊毛|wool.*coat|coat.*wool/i.test(value)) {
    patch.category = "coat";
    patch.materials = ["wool"];
  }
  if (/只推荐大衣|只要大衣|只看大衣/i.test(value)) {
    patch.category = "coat";
  }
  return patch;
}

function normalizeTask(task: SelectTask, value: string): SelectTask {
  const next = { ...task };
  if (/羊毛.*大衣|大衣.*羊毛|wool.*coat|coat.*wool/i.test(value)) {
    next.category = "coat";
    next.materials = ["wool"];
    delete next.unsupportedItem;
  }
  if (/只推荐大衣|只要大衣|只看大衣/i.test(value)) {
    next.category = "coat";
    delete next.unsupportedItem;
  }
  return next;
}

function getHistory(messages: ChatMessage[]) {
  return messages
    .slice(-6)
    .map((m) => ({
      role: m.role === "user" ? "user" as const : "assistant" as const,
      content: m.role === "user"
        ? m.text.slice(0, 300)
        : `Recommended product IDs: ${m.productIds.join(", ")}`.slice(0, 300),
    }));
}

export function useShoppingAgent(initialScenario: ScenarioId | null) {
  const { lang } = useI18n();
  const [scenario, setScenario] = useState<ScenarioId | null>(initialScenario);
  const [taskTitle, setTaskTitle] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [steps, setSteps] = useState<StepStatus[]>(idle);
  const [busy, setBusy] = useState(false);
  const [cart, setCart] = useState<string[]>([]);
  const nextId = useRef(1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const currentFilters = useRef<ProductFilters>({});
  const currentTask = useRef<SelectTask>(emptyTask());

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const run = useCallback(
    (text: string, sc: ScenarioId, reply: AgentReply) => {
      setScenario(sc);
      setTaskTitle((prev) =>
        prev ?? (text.length > 18 ? `${text.slice(0, 18)}…` : text),
      );
      setMessages((items) => [
        ...items,
        { id: nextId.current++, role: "user", text },
      ]);
      setBusy(true);
      clearTimers();
      setSteps(idle());

      const STEP_MS = 450;
      for (let i = 0; i < PROGRESS_STEP_COUNT; i++) {
        timers.current.push(
          setTimeout(() => {
            setSteps((current) =>
              current.map((status, index) =>
                index < i ? "done" : index === i ? "running" : status,
              ),
            );
          }, i * STEP_MS),
        );
      }

      timers.current.push(
        setTimeout(() => {
          setSteps(Array.from({ length: PROGRESS_STEP_COUNT }, () => "done"));
          setMessages((items) => [
            ...items,
            { id: nextId.current++, role: "agent", ...reply },
          ]);
          setBusy(false);
        }, PROGRESS_STEP_COUNT * STEP_MS),
      );
    },
    [],
  );

  const act = useCallback(
    (action: QuickAction, label: string) => {
      if (busy) return;

      const last = [...messages].reverse().find(
        (m): m is Extract<ChatMessage, { role: "agent" }> =>
          m.role === "agent",
      );
      if (!last) return;

      const filters = last.filters ?? currentFilters.current;
      const originalIds = last.productIds;
      let nextIds = [...originalIds];

      if (action === "refresh" || action === "cheaper") {
        // 先排除全部旧商品，再逐个挑选不同的新商品。
        const taken = new Set(originalIds);
        nextIds = originalIds.map((id) => {
          const currentPrice = finalPrice(id);

          const candidates = alternatives(
            id,
            [...taken],
            filters,
          );

          const candidate = action === "cheaper"
            ? candidates
                .filter((candidateId) => finalPrice(candidateId) < currentPrice)
                .sort((a, b) => finalPrice(b) - finalPrice(a))[0]
            : candidates[0];

          if (!candidate) {
            return id;
          }

          taken.add(candidate);
          return candidate;
        });
      } else {
        nextIds = filters.categories?.length
          ? originalIds
          : applyAction(action, originalIds);
      }

      const reply = buildReply(last.scenario, nextIds, action, undefined, filters);
      if (nextIds.join() === originalIds.join()) {
        reply.summary = action === "cheaper"
          ? { zh: "在当前的品类和预算内，已经没有更便宜的选择了，先保留这几件：", en: "There is nothing cheaper within your category and budget, so these stay:" }
          : { zh: "在当前的品类和预算内，没有其他可换的商品了，先保留这几件：", en: "There is nothing else to swap in within your category and budget, so these stay:" };
      }
      run(label, last.scenario, reply);
    },
    [busy, messages, run],
  );


  const send = useCallback(
    async (text: string, forced?: ScenarioId) => {
      const value = text.trim();
      if (!value || busy) return;

      const lastAgent = [...messages].reverse().find(
        (m): m is Extract<ChatMessage, { role: "agent" }> => m.role === "agent",
      );
      const onScreen = lastAgent && !lastAgent.outfit ? lastAgent.productIds : [];

      // “换一件更便宜的”“再推荐一批” typed by hand run the same rule as the chips.
      const typed = actionFromText(value);
      if (typed && onScreen.length > 0) {
        act(typed, value);
        return;
      }

      // “帮我比较一下”: compare the candidates on screen with each other.
      if (wantsCompare(value)) {
        let ids = onScreen;
        let seeded = false;
        if (ids.length < 2) {
          if (!hasConditions(currentTask.current)) {
            currentTask.current = { ...WOOL_COAT_CASE };
            seeded = true;
          }
          ids = selectProducts(currentTask.current).picks.slice(0, 3).map((p) => p.productId);
        }
        const filters = taskToFilters(currentTask.current);
        currentFilters.current = filters;
        const sc = forced ?? "price";
        const reply: AgentReply = { scenario: sc, productIds: ids, filters };
        if (ids.length >= 2) {
          reply.compare = true;
          reply.summary = seeded
            ? { zh: `还没有候选商品，我先用示例任务「1000 元以内的羊毛大衣」的 ${ids.length} 件候选来比较：`, en: `There are no candidates yet, so I compared the ${ids.length} from the sample task "a wool coat under ¥1000":` }
            : { zh: `把当前的 ${ids.length} 件候选放在一起比较：`, en: `Here are the ${ids.length} current candidates side by side:` };
        } else {
          reply.summary = { zh: "当前条件下候选商品不足两件，暂时没法对比。可以先放宽条件，或者让我再推荐一批。", en: "There are fewer than two candidates under your conditions, so there is nothing to compare yet. Loosen a condition or ask for more picks." };
        }
        run(value, sc, reply);
        return;
      }

      const sc: ScenarioId = forced ?? inferScenario(value) ?? "select";

      if (sc === "outfit" || (sc === "plan" && /穿搭|搭配|outfit/i.test(value))) {
        const previousInputs = messages
          .filter((m): m is Extract<ChatMessage, { role: "user" }> => m.role === "user")
          .map((m) => m.text);
        const outfit = buildDynamicOutfit([...previousInputs, asOwned(value)].join("，"));
        const productIds = outfit.gaps.flatMap((gap) => gap.productIds);
        const reply = buildReply(sc, productIds, undefined, outfit);
        if (sc === "plan") {
          reply.summary = {
            zh: `我把这个场景拆成 ${outfit.gaps.length} 个要准备的品类，并在演示商品库里逐个找了合适的单品：`,
            en: `I split this trip into ${outfit.gaps.length} categories to prepare and looked for pieces in the demo catalog for each:`,
          };
        }
        run(value, sc, reply);
        return;
      }

      const progress = (doneCount: number) =>
        setSteps(Array.from({ length: PROGRESS_STEP_COUNT }, (_, i): StepStatus => (i < doneCount ? "done" : i === doneCount ? "running" : "pending")));

      clearTimers();
      setBusy(true);
      setScenario(sc);
      setTaskTitle((prev) => prev ?? (value.length > 18 ? `${value.slice(0, 18)}…` : value));
      setMessages((items) => [...items, { id: nextId.current++, role: "user", text: value }]);
      progress(0);

      let reply: AgentReply;
      try {
        const localPatch = fallbackPatch(value, currentTask.current);
        let patch: TaskPatch = localPatch;
        let aiError: string | undefined;
        let chatOnly = false;

        try {
          const understood = await understandRequest({
            data: {
              text: value.slice(0, 500),
              task: currentTask.current,
              history: getHistory(messages),
              shown: onScreen.slice(-6),
            },
          });
          if (understood.ok) {
            patch = understood.patch;
            chatOnly = understood.intent === "chat";
            // 本地规则兜底，避免模型漏掉明确的品类和材质。
            if (localPatch.category) patch.category = localPatch.category;
            if (localPatch.materials) patch.materials = localPatch.materials;
            // A relative change ("预算提高 500") is worked out by the model; the local parser would read 500 as the budget.
            const relative = /提高|增加|上调|降低|减少|下调|再加|多加|raise|increase|lower|reduce/i.test(value);
            if (localPatch.budget !== undefined && !relative) {
              patch.budget = localPatch.budget;
              patch.budgetStrict = localPatch.budgetStrict ?? false;
            }
          } else {
            console.warn("[BuyWise] DeepSeek request parser failed:", understood.error);
            aiError = understood.error;
          }
        } catch (error) {
          console.error("[BuyWise] DeepSeek parser call failed:", error);
          aiError = "network";
        }
        progress(2);

        const nextTask = normalizeTask(applyPatch(currentTask.current, patch), value);
        const nothingNamed = !patch.category && !patch.unsupportedItem && patch.budget === undefined;
        // Without a kind of product there is nothing honest to filter by: say what the demo catalog covers instead of guessing.
        const unclear = !hasConditions(nextTask) || (chatOnly && nothingNamed) || (aiError !== undefined && !nextTask.category && !nextTask.unsupportedItem);

        if (unclear) {
          reply = { scenario: sc, productIds: [], empty: "unclear" };
        } else {
          currentTask.current = nextTask;
          const selected = selectProducts(nextTask);
          const picks = selected.picks.slice(0, sc === "price" ? 1 : 3);
          const productIds = picks.map((p) => p.productId);
          progress(4);

          let aiSummary = "";
          const aiReasons: Record<string, string> = {};
          if (!aiError && productIds.length > 0) {
            try {
              const explained = await explainRecommendations({ data: { task: nextTask, lang } });
              if (explained.ok) {
                aiSummary = explained.explanation.summary || "";
                for (const item of explained.explanation.items) aiReasons[item.productId] = item.reason;
              }
            } catch (error) {
              console.error("[BuyWise] DeepSeek explanation call failed:", error);
            }
          }

          const filters = taskToFilters(nextTask);
          currentFilters.current = filters;
          reply = buildReply(sc, productIds, undefined, undefined, filters, sc === "price" ? "" : aiSummary, aiReasons);

          const first = getProduct(productIds[0] ?? "");
          reply.summary = sc === "price" && first
            ? { zh: `「${first.name.zh}」在各平台的演示到手价，从低到高：`, en: `Demo final prices for "${first.name.en}" on each platform, lowest first:` }
            : taskSummary(nextTask, productIds.length);
          if (selected.empty) {
            reply.empty = selected.empty;
            if (nextTask.unsupportedItem) reply.unsupportedItem = nextTask.unsupportedItem;
            const budgetFix = selected.relax.find((r) => r.kind === "budget");
            if (budgetFix && budgetFix.kind === "budget") reply.relaxBudget = budgetFix.value;
          }
        }
        if (aiError) reply.aiError = aiError;
      } catch (error) {
        console.error("[BuyWise] Shopping request failed:", error);
        reply = { scenario: sc, productIds: [], empty: "unclear", aiError: "network" };
      }

      const finished = reply;
      setMessages((items) => [...items, { id: nextId.current++, role: "agent", ...finished }]);
      setSteps(Array.from({ length: PROGRESS_STEP_COUNT }, (): StepStatus => "done"));
      setBusy(false);
    },
    [busy, messages, run, act, lang],
  );


  const swapProduct = useCallback(
    (messageId: number, productId: string) => {
      setMessages((items) =>
        items.map((message) => {
          if (message.id !== messageId || message.role !== "agent") return message;
          const filters = message.filters ?? currentFilters.current;
          return {
            id: message.id,
            role: "agent",
            ...buildReply(
              message.scenario,
              swapOne(message.productIds, productId, filters),
              message.note,
              message.outfit,
              filters,
              message.aiSummary,
              message.aiReasons,
            ),
          };
        }),
      );
    },
    [],
  );

  const reset = useCallback((next: ScenarioId | null = null) => {
    clearTimers();
    currentFilters.current = {};
    currentTask.current = emptyTask();
    setMessages([]);
    setSteps(idle());
    setBusy(false);
    setTaskTitle(null);
    setScenario(next);
  }, []);

  const clearChat = useCallback(() => {
    clearTimers();
    currentFilters.current = {};
    currentTask.current = emptyTask();
    setMessages([]);
    setSteps(idle());
    setBusy(false);
    setTaskTitle(null);
    setScenario(null);
  }, []);

  const toggleCart = useCallback((id: string) => {
    setCart((items) =>
      items.includes(id)
        ? items.filter((item) => item !== id)
        : [...items, id],
    );
  }, []);

  return {
    scenario,
    setScenario,
    taskTitle,
    messages,
    steps,
    busy,
    cart,
    send,
    act,
    swapProduct,
    reset,
    clearChat,
    toggleCart,
  };
}
