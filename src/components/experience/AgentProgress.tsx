import { Check, Loader2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { StepStatus } from "@/hooks/use-shopping-agent";

export function AgentProgress({ steps, compact = false }: { steps: StepStatus[]; compact?: boolean }) {
  const { t } = useI18n();
  const done = steps.filter((s) => s === "done").length;
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold">{t.exp.progressTitle}</p>
        <span className="text-xs text-muted-foreground">{done}/{steps.length}</span>
      </div>
      <div className="mb-4 h-1 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${(done / steps.length) * 100}%` }} />
      </div>
      <ol className={compact ? "space-y-2.5" : "grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3"}>
        {t.exp.progress.map((label, i) => {
          const st = steps[i] ?? "pending";
          return (
            <li key={label} className="flex items-center gap-2.5">
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold transition-colors ${st === "done" ? "bg-primary text-primary-foreground" : st === "running" ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"}`}>
                {st === "done" ? <Check className="h-3.5 w-3.5" /> : st === "running" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : i + 1}
              </span>
              <span className={`min-w-0 flex-1 truncate text-sm ${st === "pending" ? "text-muted-foreground" : "text-foreground"}`}>{label}</span>
              <span className={`shrink-0 text-[11px] ${st === "running" ? "text-primary" : "text-muted-foreground"}`}>{t.exp.status[st]}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
