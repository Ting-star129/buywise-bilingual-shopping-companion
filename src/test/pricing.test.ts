import { describe, expect, it } from "vitest";
import { allOffers, priceListing } from "@/lib/pricing";
import { getProduct } from "@/lib/catalog";

describe("final price", () => {
  it("is list price minus coupon minus reduction when the threshold is met", () => {
    expect(priceListing({ platform: "jd", price: 1199, coupon: 100, threshold: 1000, reduction: 150 }).final).toBe(949);
  });
  it("skips the reduction below the threshold", () => {
    const o = priceListing({ platform: "jd", price: 900, coupon: 100, threshold: 1000, reduction: 150 });
    expect(o.final).toBe(800);
    expect(o.reduction).toBe(0);
  });
  it("prices every platform of a product with the same rule", () => {
    const p = getProduct("sneakers")!;
    expect(allOffers(p).map((o) => [o.platform, o.final])).toEqual([["douyin", 469], ["taobao", 579]]);
  });
});
