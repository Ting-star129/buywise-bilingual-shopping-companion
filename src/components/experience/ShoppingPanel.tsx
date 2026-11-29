import { PanelRightClose, ShoppingBag, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { PRODUCTS } from "@/lib/products";
import { BUDGET } from "@/lib/mock-agent";
import type { ScenarioId } from "@/lib/scenarios";
import type { StepStatus } from "@/hooks/use-shopping-agent";
import { AgentProgress } from "./AgentProgress";

type Props = { scenario: ScenarioId | null; taskTitle: string | null; cart: string[]; steps: StepStatus[]; onRemove: (id: string) => void; onCollapse?: () => void };

export function ShoppingPanel({ scenario, taskTitle, cart, steps, onRemove, onCollapse }: Props) {
  const { t, lang } = useI18n();
  const items = cart.map((id) => PRODUCTS[id]).filter((x) => x !== undefined);
  const total = items.reduce((s, p) => s + p.finalPrice, 0);
  const pct = Math.min(100, (total / BUDGET) * 100);
  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
        <p className="text-sm font-semibold">{t.exp.panelTitle}</p>
        {onCollapse && (
          <button type="button" onClick={onCollapse} aria-label={t.exp.collapse} className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-90">
            <PanelRightClose className="h-4 w-4" />
          </button>
        )}
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-[11px] text-muted-foreground">{t.exp.taskLabel}</p>
          <p className="mt-0.5 truncate text-sm font-semibold">{taskTitle ?? t.exp.untitled}</p>
          {scenario && <span className="mt-2 inline-block rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-medium text-primary">{t.scenario[scenario].title}</span>}
        </div>

        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-sm font-semibold">{t.exp.budget}</p>
          <div className="mt-3 flex items-baseline justify-between text-sm">
            <span className="text-muted-foreground">{t.exp.used}</span>
            <span><span className="font-semibold">¥{total.toLocaleString()}</span><span className="text-muted-foreground"> / ¥{BUDGET.toLocaleString()}</span></span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">{t.exp.list}</p>
            <span className="text-xs text-muted-foreground">{t.exp.selected} {items.length}</span>
          </div>
          {items.length === 0 ? (
            <div className="py-8 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-muted"><ShoppingBag className="h-5 w-5 text-muted-foreground" /></span>
              <p className="mt-3 text-sm font-medium">{t.exp.empty}</p>
              <p className="mx-auto mt-1 max-w-[220px] text-xs leading-relaxed text-muted-foreground">{t.exp.emptySub}</p>
            </div>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {items.map((p) => (
                <li key={p.id} className="flex items-center gap-3">
                  <img src={p.image} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{p.name[lang]}</p>
                    <p className="text-xs text-muted-foreground">{t.platforms[p.platform]} · <span className="font-medium text-primary">¥{p.finalPrice}</span></p>
                  </div>
                  <button type="button" onClick={() => onRemove(p.id)} aria-label={t.product.remove} className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground active:scale-90">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex items-baseline justify-between border-t border-border pt-3">
            <span className="text-sm text-muted-foreground">{t.exp.total}</span>
            <span className="text-xl font-semibold">¥{total.toLocaleString()}</span>
          </div>
        </div>

        <AgentProgress steps={steps} compact />
      </div>
    </div>
  );
}
