import { useCallback, useEffect, useRef, useState } from "react";
import type { ScenarioId } from "@/lib/scenarios";
import { buildMockReply, inferScenario, priceDataFor, PROGRESS_STEP_COUNT, type PriceData } from "@/lib/mock-agent";
import { applyAction, swapOne, type QuickAction } from "@/lib/quick-actions";

export type StepStatus = "pending" | "running" | "done";
export type ChatMessage =
  | { id: number; role: "user"; text: string }
  | ({ id: number; role: "agent" } & AgentReply);
/** `note` marks a reply produced by a quick action, so the chat can say what changed. */
export type AgentReply = { scenario: ScenarioId; productIds: string[]; priceData?: PriceData; note?: QuickAction };

function buildReply(scenario: ScenarioId, productIds: string[], note?: QuickAction): AgentReply {
  const reply: AgentReply = { scenario, productIds };
  const priceData = scenario === "price" ? priceDataFor(productIds[0]) : undefined;
  if (priceData) reply.priceData = priceData;
  if (note) reply.note = note;
  return reply;
}

const idle = (): StepStatus[] => Array.from({ length: PROGRESS_STEP_COUNT }, () => "pending");

/** Front-end state for one shopping task. Swap buildMockReply for a real agent call later. */
export function useShoppingAgent(initialScenario: ScenarioId | null) {
  const [scenario, setScenario] = useState<ScenarioId | null>(initialScenario);
  const [taskTitle, setTaskTitle] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [steps, setSteps] = useState<StepStatus[]>(idle);
  const [busy, setBusy] = useState(false);
  const [cart, setCart] = useState<string[]>([]);
  const nextId = useRef(1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  const run = useCallback((text: string, sc: ScenarioId, reply: AgentReply) => {
    setScenario(sc);
    setTaskTitle((prev) => prev ?? (text.length > 18 ? `${text.slice(0, 18)}…` : text));
    setMessages((m) => [...m, { id: nextId.current++, role: "user", text }]);
    setBusy(true);
    clearTimers();
    setSteps(idle());
    const STEP_MS = 450;
    for (let i = 0; i < PROGRESS_STEP_COUNT; i++) {
      timers.current.push(setTimeout(() => {
        setSteps((s) => s.map((st, j) => (j < i ? "done" : j === i ? "running" : st)));
      }, i * STEP_MS));
    }
    timers.current.push(setTimeout(() => {
      setSteps(Array.from({ length: PROGRESS_STEP_COUNT }, () => "done"));
      setMessages((m) => [...m, { id: nextId.current++, role: "agent", ...reply }]);
      setBusy(false);
    }, PROGRESS_STEP_COUNT * STEP_MS));
  }, []);

  const send = useCallback((text: string) => {
    const v = text.trim();
    if (!v || busy) return;
    const sc = scenario ?? inferScenario(v);
    run(v, sc, buildReply(sc, buildMockReply(sc).productIds));
  }, [busy, scenario, run]);

  /** A suggestion chip: adjusts the latest recommendation and answers as a new turn. */
  const act = useCallback((action: QuickAction, label: string) => {
    if (busy) return;
    const last = [...messages].reverse().find((m) => m.role === "agent");
    if (!last || last.role !== "agent") return;
    run(label, last.scenario, buildReply(last.scenario, applyAction(action, last.productIds), action));
  }, [busy, messages, run]);

  /** The swap button on a card: replaces that one product in place. */
  const swapProduct = useCallback((messageId: number, productId: string) => {
    setMessages((ms) => ms.map((m) => (m.id === messageId && m.role === "agent"
      ? { id: m.id, role: "agent", ...buildReply(m.scenario, swapOne(m.productIds, productId), m.note) }
      : m)));
  }, []);

  const reset = useCallback((next: ScenarioId | null = null) => {
    clearTimers();
    setMessages([]); setSteps(idle()); setBusy(false); setTaskTitle(null); setScenario(next);
  }, []);

  const clearChat = useCallback(() => { clearTimers(); setMessages([]); setSteps(idle()); setBusy(false); }, []);

  const toggleCart = useCallback((id: string) => {
    setCart((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  }, []);

  return { scenario, setScenario, taskTitle, messages, steps, busy, cart, send, act, swapProduct, reset, clearChat, toggleCart };
}
