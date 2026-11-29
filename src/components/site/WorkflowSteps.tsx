import { Brain, ListTree, Search, Scale, ClipboardCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const ICONS = [Brain, ListTree, Search, Scale, ClipboardCheck];

export function WorkflowSteps() {
  const { t } = useI18n();
  return (
    <ol className="relative grid gap-4 md:grid-cols-5 md:gap-0">
      <div aria-hidden className="absolute left-[10%] right-[10%] top-7 hidden h-px bg-border md:block" />
      {t.workflow.steps.map((s, i) => {
        const Icon = ICONS[i] ?? Brain;
        return (
          <li key={s.en} className="relative flex items-start gap-4 rounded-2xl bg-surface p-5 md:flex-col md:items-center md:bg-transparent md:p-2 md:text-center">
            <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-border bg-background shadow-soft">
              <Icon className="h-6 w-6 text-primary" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground md:mt-3">0{i + 1} · {s.en}</p>
              <h3 className="mt-1 font-semibold">{s.label}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
