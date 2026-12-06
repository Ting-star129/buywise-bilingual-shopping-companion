
import { useCallback, useRef, useState } from "react";
import type { ScenarioId } from "@/lib/scenarios";
import {
  inferScenario,
  priceDataFor,
  PROGRESS_STEP_COUNT,
  type PriceData,
} from "@/lib/mock-agent";
import {
  alternatives,
  applyAction,
  finalPrice,
  swapOne,
  type ProductFilters,
  type QuickAction,
} from "@/lib/quick-actions";
import {
  buildDynamicOutfit,
  type DynamicOutfitResult,
} from "@/lib/agent/outfit";
import { parseMessage } from "@/lib/agent/parse";
import type { Category } from "@/lib/catalog";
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
};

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
  const priceData = scenario === "price" ? priceDataFor(productIds[0]) : undefined;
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

  if (parsed.categories.length) {
    patch.category = parsed.categories[0];
  }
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

  const send = useCallback(
    async (text: string) => {
      const value = text.trim();
      if (!value || busy) return;

      const hinted = inferScenario(value);
      const sc: ScenarioId =
        hinted ?? (scenario === "outfit" ? "outfit" : scenario === "price" ? "price" : "select");

      if (sc === "outfit") {
        const previousInputs = messages
          .filter((m): m is Extract<ChatMessage, { role: "user" }> => m.role === "user")
          .map((m) => m.text);
        const outfit = buildDynamicOutfit([...previousInputs, value].join("，"));
        const productIds = outfit.gaps.flatMap((gap) => gap.productIds);
        run(value, sc, buildReply(sc, productIds, undefined, outfit));
        return;
      }

      setBusy(true);
      setSteps(idle());

      try {
        const shown = messages
          .filter((m): m is Extract<ChatMessage, { role: "agent" }> => m.role === "agent")
          .flatMap((m) => m.productIds)
          .slice(-6);

        let patch: TaskPatch;
        let aiAvailable = false;

        try {
          const understood = await understandRequest({
            data: {
              text: value.slice(0, 500),
              task: currentTask.current,
              history: getHistory(messages),
              shown,
            },
          });

          if (understood.ok) {
            patch = understood.patch;
            aiAvailable = true;
          } else {
            console.warn("[BuyWise] DeepSeek request parser failed:", understood.error);
            patch = fallbackPatch(value, currentTask.current);
          }
        } catch (error) {
          console.error("[BuyWise] DeepSeek parser call failed:", error);
          patch = fallbackPatch(value, currentTask.current);
        }

        // 本地规则兜底，避免模型漏掉明确的品类和材质。
        const localPatch = fallbackPatch(value, currentTask.current);
        if (localPatch.category) patch.category = localPatch.category;
        if (localPatch.materials) patch.materials = localPatch.materials;
        if (localPatch.budget !== undefined) {
          patch.budget = localPatch.budget;
          patch.budgetStrict = localPatch.budgetStrict;
        }

        let nextTask = applyPatch(currentTask.current, patch);
        nextTask = normalizeTask(nextTask, value);
        currentTask.current = nextTask;

        const selected = selectProducts(nextTask);
        const picks = selected.picks.slice(0, 3);
        const productIds = sc === "price"
          ? picks.slice(0, 1).map((p) => p.productId)
          : picks.map((p) => p.productId);

        let aiSummary = "";
        const aiReasons: Record<string, string> = {};

        if (aiAvailable && productIds.length > 0) {
          try {
            const explained = await explainRecommendations({
              data: { task: nextTask, lang },
            });
            if (explained.ok) {
              aiSummary = explained.explanation.summary || "";
              for (const item of explained.explanation.items) {
                aiReasons[item.productId] = item.reason;
              }
            } else {
              console.warn("[BuyWise] DeepSeek explanation failed:", explained.error);
            }
          } catch (error) {
            console.error("[BuyWise] DeepSeek explanation call failed:", error);
          }
        }

        const filters = taskToFilters(nextTask);
        currentFilters.current = filters;

        const reply = buildReply(
          sc,
          productIds,
          undefined,
          undefined,
          filters,
          aiSummary,
          aiReasons,
        );

        setTaskTitle((prev) =>
          prev ?? (value.length > 18 ? `${value.slice(0, 18)}…` : value),
        );
        setMessages((items) => [
          ...items,
          { id: nextId.current++, role: "user", text: value },
          { id: nextId.current++, role: "agent", ...reply },
        ]);
        setScenario(sc);
        setSteps(Array.from({ length: PROGRESS_STEP_COUNT }, () => "done"));
      } catch (error) {
        console.error("[BuyWise] Shopping request failed:", error);
        const parsed = fallbackPatch(value, currentTask.current);
        currentTask.current = applyPatch(currentTask.current, parsed);
        const selected = selectProducts(currentTask.current);
        const ids = selected.picks.slice(0, sc === "price" ? 1 : 3).map((p) => p.productId);
        const filters = taskToFilters(currentTask.current);
        currentFilters.current = filters;
        setMessages((items) => [
          ...items,
          { id: nextId.current++, role: "user", text: value },
          {
            id: nextId.current++,
            role: "agent",
            ...buildReply(sc, ids, undefined, undefined, filters),
          },
        ]);
        setSteps(Array.from({ length: PROGRESS_STEP_COUNT }, () => "done"));
      } finally {
        setBusy(false);
      }
    },
    [busy, scenario, messages, run, lang],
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

      run(
        label,
        last.scenario,
        buildReply(
          last.scenario,
          nextIds,
          action,
          undefined,
          filters,
        ),
      );
    },
    [busy, messages, run],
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
