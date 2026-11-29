import { Check, Plus } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { Product } from "@/lib/products";

const yuan = (n: number) => `¥${n.toLocaleString()}`;

export function PlatformTag({ platform }: { platform: Product["platform"] }) {
  const { t } = useI18n();
  return <span className="rounded-full bg-background/90 px-2 py-0.5 text-[11px] font-medium backdrop-blur">{t.platforms[platform]}</span>;
}

export function ProductCard({ product, added, onToggle }: { product: Product; added: boolean; onToggle: () => void }) {
  const { t, lang } = useI18n();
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
      </div>
    </article>
  );
}
