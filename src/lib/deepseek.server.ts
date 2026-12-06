/** The only place that talks to DeepSeek. Server-only: the key is read from the environment per request. */
export const DEEPSEEK_BASE_URL = "https://api.deepseek.com";
export const DEEPSEEK_MODEL = "deepseek-flash";
const TIMEOUT_MS = 25_000;

export type AiErrorCode = "no_key" | "auth" | "balance" | "rate_limit" | "timeout" | "network" | "server" | "bad_request" | "bad_output";
export type AiResult = { ok: true; data: unknown } | { ok: false; error: AiErrorCode };
export type AiMessage = { role: "system" | "user" | "assistant"; content: string };

const STATUS: Record<number, AiErrorCode> = { 400: "bad_request", 401: "auth", 402: "balance", 403: "auth", 404: "bad_request", 422: "bad_request", 429: "rate_limit" };

/** One JSON-mode chat completion. Never throws; every failure becomes a code the UI can explain. */
export async function deepseekJson(messages: AiMessage[], opts: { maxTokens: number; temperature: number }): Promise<AiResult> {
  const key = process.env["DEEPSEEK_API_KEY"];
  if (!key) return { ok: false, error: "no_key" };
  let res: Response;
  try {
    res = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: DEEPSEEK_MODEL, messages, response_format: { type: "json_object" }, max_tokens: opts.maxTokens, reasoning_effort: "low", temperature: opts.temperature, stream: false }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e) {
    const timeout = e instanceof Error && (e.name === "TimeoutError" || e.name === "AbortError");
    console.error("[deepseek] request failed:", e instanceof Error ? `${e.name}: ${e.message}` : "unknown");
    return { ok: false, error: timeout ? "timeout" : "network" };
  }
  if (!res.ok) {
    const body = (await res.text().catch(() => "")).slice(0, 500);
    console.error(`[deepseek] HTTP ${res.status}: ${body}`);
    return { ok: false, error: STATUS[res.status] ?? (res.status >= 500 ? "server" : "bad_request") };
  }
  try {
    const payload = (await res.json()) as { choices?: { message?: { content?: unknown } }[] };
    const content = payload.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) throw new Error("empty content");
    return { ok: true, data: JSON.parse(content) as unknown };
  } catch (e) {
    console.error("[deepseek] unreadable output:", e instanceof Error ? e.message : "unknown");
    return { ok: false, error: "bad_output" };
  }
}
