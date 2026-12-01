import type { Listing, Platform, Product } from "./catalog";

export type PriceBreakdown = { platform: Platform; price: number; coupon: number; reduction: number; final: number; threshold: number };

/** Final price = list price − coupon − full-reduction (only when list price meets the threshold). */
export function priceListing(l: Listing): PriceBreakdown {
  const reduction = l.reduction > 0 && l.price >= l.threshold ? l.reduction : 0;
  const final = Math.max(0, l.price - l.coupon - reduction);
  return { platform: l.platform, price: l.price, coupon: l.coupon, reduction, final, threshold: l.threshold };
}

export function bestOffer(p: Product, platforms?: Platform[]): PriceBreakdown | undefined {
  const rows = p.listings.filter((l) => !platforms || platforms.length === 0 || platforms.includes(l.platform)).map(priceListing);
  rows.sort((a, b) => a.final - b.final);
  return rows[0];
}

export function offerOn(p: Product, platform: Platform): PriceBreakdown | undefined {
  const l = p.listings.find((x) => x.platform === platform);
  return l ? priceListing(l) : undefined;
}

/** Every platform's offer for one product, priced by the same rule as priceListing. */
export function allOffers(p: Product): PriceBreakdown[] {
  return p.listings.map(priceListing);
}
