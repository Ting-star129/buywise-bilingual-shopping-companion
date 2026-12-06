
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
import { CATALOG, type Category } from "@/lib/catalog";
import { bestOffer } from "@/lib/pricing";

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
};

function buildReply(
  scenario: ScenarioId,
  productIds: string[],
  note?: QuickAction,
  outfit?: DynamicOutfitResult,
  filters?: ProductFilters,
): AgentReply {
  const reply: AgentReply = { scenario, productIds };

  const priceData =
    scenario === "price" ? priceDataFor(productIds[0]) : undefined;

  if (priceData) reply.priceData = priceData;
  if (note) reply.note = note;
  if (outfit) reply.outfit = outfit;
  if (filters) reply.filters = filters;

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

function getFilteredProducts(
  filters: ProductFilters,
  parsed: ReturnType<typeof parseMessage>,
): string[] {
  return CATALOG
    .filter((product) => {
      if (
        filters.categories?.length &&
        !filters.categories.includes(product.category)
      ) {
        return false;
      }

      const offer = bestOffer(product);
      if (!offer) return false;

      // 预算是硬性条件，绝不展示超预算商品
      if (filters.budget !== undefined && offer.final > filters.budget) {
        return false;
      }

      if (parsed.style && !product.styles.includes(parsed.style)) return false;
      if (parsed.material && product.material !== parsed.material) return false;
      if (parsed.color && product.color !== parsed.color) return false;

      if (parsed.platforms.length > 0) {
        const hasPlatform = product.listings.some((listing) =>
          parsed.platforms.includes(listing.platform),
        );
        if (!hasPlatform) return false;

        if (
          parsed.platformOnly &&
          !product.listings.some((listing) =>
            parsed.platforms.includes(listing.platform),
          )
        ) {
          return false;
        }
      }

      return true;
    })
    .sort((a, b) => {
      const qualityDiff = b.quality - a.quality;
      if (qualityDiff !== 0) return qualityDiff;
      return (bestOffer(a)?.final ?? Infinity) -
        (bestOffer(b)?.final ?? Infinity);
    })
    .map((product) => product.id);
}

function getFallbackProducts(
  scenario: ScenarioId,
  filters: ProductFilters,
): string[] {
  const defaults: Record<ScenarioId, string[]> = {
    plan: ["coat-oat", "sweater", "boots"],
    select: ["coat-grey", "coat-oat", "coat-navy"],
    price: ["sneakers", "chelsea", "coat-oat"],
    outfit: [],
  };

  return defaults[scenario].filter((id) => {
    const product = CATALOG.find((item) => item.id === id);
    if (!product) return false;

    if (
      filters.categories?.length &&
      !filters.categories.includes(product.category)
    ) {
      return false;
    }

    const price = bestOffer(product)?.final ?? Infinity;
    if (filters.budget !== undefined && price > filters.budget) return false;

    return true;
  });
}

export function useShoppingAgent(initialScenario: ScenarioId | null) {
  const [scenario, setScenario] = useState<ScenarioId | null>(initialScenario);
  const [taskTitle, setTaskTitle] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [steps, setSteps] = useState<StepStatus[]>(idle);
  const [busy, setBusy] = useState(false);
  const [cart, setCart] = useState<string[]>([]);
  const nextId = useRef(1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const currentFilters = useRef<ProductFilters>({});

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
          setSteps(
            Array.from({ length: PROGRESS_STEP_COUNT }, () => "done"),
          );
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
    (text: string) => {
      const value = text.trim();
      if (!value || busy) return;

      const sc = scenario ?? inferScenario(value);
      const parsed = parseMessage(value, sc);

      if (sc === "outfit") {
        const previousInputs = messages
          .filter(
            (message): message is Extract<ChatMessage, { role: "user" }> =>
              message.role === "user",
          )
          .map((message) => message.text);

        const outfitInput = [...previousInputs, value].join("，");
        const outfit = buildDynamicOutfit(outfitInput);
        const productIds = outfit.gaps.flatMap((gap) => gap.productIds);

        run(value, sc, buildReply(sc, productIds, undefined, outfit));
        return;
      }

      const previousFilters = currentFilters.current;
      const categories = mergeCategories(
        previousFilters.categories ?? [],
        parsed.categories,
        parsed.catOp,
      );

      const filters: ProductFilters = {
        ...(categories.length ? { categories } : {}),
        ...(parsed.budget !== undefined
          ? { budget: parsed.budget }
          : previousFilters.budget !== undefined
            ? { budget: previousFilters.budget }
            : {}),
      };

      currentFilters.current = filters;

      let productIds = getFilteredProducts(filters, parsed);

      // 如果用户没有提出新筛选条件，沿用上一轮的条件和商品范围
      if (
        productIds.length === 0 &&
        parsed.categories.length === 0 &&
        parsed.budget === undefined &&
        !parsed.style &&
        !parsed.material &&
        !parsed.color &&
        parsed.platforms.length === 0
      ) {
        productIds = getFallbackProducts(sc, filters);
      }

      // 每次最多展示 3 件；比价场景只展示 1 件商品的跨平台价格
      productIds = sc === "price"
        ? productIds.slice(0, 1)
        : productIds.slice(0, 3);

      run(value, sc, buildReply(sc, productIds, undefined, undefined, filters));
    },
    [busy, scenario, messages, run],
  );

  const act = useCallback(
    (action: QuickAction, label: string) => {
      if (busy) return;

      const last = [...messages]
        .reverse()
        .find((message) => message.role === "agent");

      if (!last || last.role !== "agent") return;

      const filters = last.filters ?? currentFilters.current;
      let nextIds = last.productIds;

      if (action === "refresh") {
        nextIds = last.productIds.map((id) => {
          const alternative = alternatives(
            id,
            last.productIds,
            filters,
          )[0];
          return alternative ?? id;
        });
      } else if (action === "cheaper") {
        nextIds = last.productIds.map((id) => {
          const currentPrice = finalPrice(id);
          return (
            alternatives(id, last.productIds, filters).find(
              (alternative) => finalPrice(alternative) < currentPrice,
            ) ?? id
          );
        });
      } else {
        // 只有用户没有锁定品类时，才允许追加鞋子
        nextIds = filters.categories?.length
          ? last.productIds
          : applyAction(action, last.productIds);
      }

      run(
        label,
        last.scenario,
        buildReply(last.scenario, nextIds, action, undefined, filters),
      );
    },
    [busy, messages, run],
  );

  const swapProduct = useCallback(
    (messageId: number, productId: string) => {
      setMessages((items) =>
        items.map((message) => {
          if (message.id !== messageId || message.role !== "agent") {
            return message;
          }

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
    setMessages([]);
    setSteps(idle());
    setBusy(false);
    setTaskTitle(null);
    setScenario(next);
  }, []);

  const clearChat = useCallback(() => {
    clearTimers();
    currentFilters.current = {};
    setMessages([]);
    setSteps(idle());
    setBusy(false);
    setTaskTitle(null);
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
