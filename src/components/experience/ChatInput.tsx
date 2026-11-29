import { useState } from "react";
import { ArrowUp } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function ChatInput({ onSend, disabled, initial = "" }: { onSend: (text: string) => void; disabled: boolean; initial?: string }) {
  const { t } = useI18n();
  const [v, setV] = useState(initial);
  const submit = () => { if (!v.trim() || disabled) return; onSend(v); setV(""); };
  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="rounded-2xl border border-border bg-card p-2 shadow-soft transition-colors focus-within:border-primary/40">
      <textarea
        value={v}
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }}
        rows={2}
        aria-label={t.exp.placeholder}
        placeholder={t.exp.placeholder}
        className="max-h-40 w-full resize-none bg-transparent px-2.5 py-1.5 text-sm leading-relaxed outline-hidden placeholder:text-muted-foreground/70"
      />
      <div className="flex items-center justify-between px-1.5">
        <span className="hidden text-[11px] text-muted-foreground sm:inline">{t.exp.hint}</span>
        <button type="submit" disabled={!v.trim() || disabled} aria-label={t.exp.send}
          className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground transition-all hover:opacity-90 active:scale-90 disabled:cursor-not-allowed disabled:opacity-30">
          <ArrowUp className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
