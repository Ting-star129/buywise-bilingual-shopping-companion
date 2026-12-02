import { useState } from "react";
import { Check, ChevronDown, Plus, RefreshCw } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { getProduct } from "@/lib/catalog";
import { allOffers } from "@/lib/pricing";
import type { Product } from "@/lib/products";

const yuan = (n: number) => `¥${n.toLocaleString()}`;

export function PlatformTag({ platform }: { platform: Product["platform"] }) {
  const { t } = useI18n();
  return <span className="rounded-full bg-background/90 px-2 py-0.5 text-[11px] font-medium backdrop-blur">{t.platforms[platform]}</span>;
}

const ghost = "inline-flex flex-1 whitespace-nowrap items-center justify-center gap-1 rounded-full border border-border px-2 py-1.5 text-[11px] font-medium text-muted-foreground transition-all hover:border-primary/40 hover:text-foreground active:scale-95";

/** onSwap is passed only when another product of the same kind is available. */
export function ProductCard({ product, added, onToggle, onSwap }: { product: Product; added: boolean; onToggle: () => void; onSwap?: () => void }) {
  const { t, lang } = useI18n();
  const [showPrices, setShowPrices] = useState(false);
  const source = getProduct(product.id);
  const offers = source ? allOffers(source).sort((a, b) => a.final - b.final) : [];
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:shadow-lift">
      <div className="relative aspect-square overflow-hidden bg-surface">
        <img src={product.image} alt={product.name[lang]} loading="lazy" width={600} height={600} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute left-2.5 top-2.5 flex gap-1.5">
          <PlatformTag platform={product.platform} />
          {product.sponsored && <span className="rounded-full bg-ink/80 px-2 py-0.5 text-[11px] font-medium text-ink-foreground">{t.product.ad}</span>}
        </div>
        <span className="absolute bottom-2.5 right-2.5 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
          {t.product.match} {product.match}%
        </span>
      </div>
      <div className="flex flex-1 flex-col p-3.5">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{product.brand}</p>
        <h4 className="mt-0.5 line-clamp-2 text-sm font-medium leading-snug">{product.name[lang]}</h4>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-xs text-muted-foreground">{t.product.final}</span>
          <span className="text-lg font-semibold text-primary">{yuan(product.finalPrice)}</span>
          <span className="text-xs text-muted-foreground line-through">{yuan(product.price)}</span>
        </div>
        <p className="mt-2 flex-1 rounded-lg bg-surface px-2.5 py-2 text-xs leading-relaxed text-muted-foreground">
          <span className="font-medium text-foreground">{t.product.reason} · </span>{product.reason[lang]}
        </p>
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={added}
          className={`mt-3 inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-all active:scale-95 ${added ? "bg-primary-soft text-accent-foreground" : "bg-ink text-ink-foreground hover:opacity-85"}`}
        >
          {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {added ? t.product.added : t.product.add}
        </button>
        <div className="mt-2 flex gap-2">
          {onSwap && (
            <button type="button" onClick={onSwap} className={ghost}>
              <RefreshCw className="h-3 w-3" /> {t.product.swap}
            </button>
          )}
          {offers.length > 1 && (
            <button type="button" onClick={() => setShowPrices((v) => !v)} aria-expanded={showPrices} className={ghost}>
              {t.product.prices} <ChevronDown className={`h-3 w-3 transition-transform ${showPrices ? "rotate-180" : ""}`} />
            </button>
          )}
        </div>
        {showPrices && (
          <ul className="mt-2 space-y-1 rounded-lg bg-surface px-2.5 py-2 text-xs">
            {offers.map((o, i) => (
              <li key={o.platform} className={`flex items-center justify-between gap-2 ${i === 0 ? "font-semibold text-primary" : "text-muted-foreground"}`}>
                <span className="min-w-0 truncate">{t.platforms[o.platform]}{i === 0 ? ` · ${t.product.best}` : ""}</span>
                <span className="shrink-0">{yuan(o.final)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
