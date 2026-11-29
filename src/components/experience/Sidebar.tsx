import { Clock, Heart, Plus, Settings, Shirt, ShoppingBag, Search, Tag, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { SCENARIO_IDS, type ScenarioId } from "@/lib/scenarios";

const SCENE_ICONS: Record<ScenarioId, typeof ShoppingBag> = { plan: ShoppingBag, select: Search, price: Tag, outfit: Sparkles };

export function Sidebar({ scenario, onNewTask, onPickScenario }: { scenario: ScenarioId | null; onNewTask: () => void; onPickScenario: (s: ScenarioId) => void }) {
  const { t } = useI18n();
  const soon = () => toast(t.exp.toastSoon);
  const item = "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors active:scale-[0.98]";
  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="p-3">
        <button type="button" onClick={onNewTask} className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-3 py-2.5 text-sm font-medium text-ink-foreground transition-all hover:opacity-85 active:scale-[0.98]">
          <Plus className="h-4 w-4" /> {t.exp.newTask}
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-3">
        <p className="px-2.5 pb-1.5 pt-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{t.exp.scenes}</p>
        {SCENARIO_IDS.map((id) => {
          const Icon = SCENE_ICONS[id];
          const active = scenario === id;
          return (
            <button key={id} type="button" onClick={() => onPickScenario(id)} aria-current={active ? "true" : undefined}
              className={`${item} ${active ? "bg-sidebar-accent font-medium text-foreground" : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"}`}>
              <Icon className={`h-4 w-4 ${active ? "text-primary" : ""}`} /> {t.scenario[id].title}
            </button>
          );
        })}
        <p className="px-2.5 pb-1.5 pt-5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{t.exp.recent}</p>
        {t.exp.recents.map((r) => (
          <button key={r} type="button" onClick={soon} className={`${item} text-muted-foreground hover:bg-sidebar-accent hover:text-foreground`}>
            <Clock className="h-4 w-4" /> <span className="truncate">{r}</span>
          </button>
        ))}
        <div className="mt-5 border-t border-sidebar-border pt-3">
          <button type="button" onClick={soon} className={`${item} text-muted-foreground hover:bg-sidebar-accent hover:text-foreground`}><Heart className="h-4 w-4" /> {t.exp.prefs}</button>
          <button type="button" onClick={soon} className={`${item} text-muted-foreground hover:bg-sidebar-accent hover:text-foreground`}><Shirt className="h-4 w-4" /> {t.exp.wardrobe}</button>
        </div>
      </nav>
      <div className="flex items-center gap-2.5 border-t border-sidebar-border p-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary">BW</span>
        <span className="min-w-0 flex-1 truncate text-sm">{t.exp.user}</span>
        <button type="button" onClick={soon} aria-label={t.exp.settings} className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground">
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
