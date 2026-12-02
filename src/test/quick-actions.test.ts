import { describe, expect, it } from "vitest";
import { CATALOG, getProduct } from "@/lib/catalog";
import { addCategory, availableActions, cheaper, finalPrice, refresh, swapOne } from "@/lib/quick-actions";

const cat = (id: string) => getProduct(id)?.category;
const PLAN = ["coat-oat", "sweater", "boots"];

describe("swap one product", () => {
  it("gives a different product of the same category that is not already shown", () => {
    for (const p of CATALOG) {
      if (p.id === "coat-grey") continue;
      const shown = [p.id, "coat-grey"];
      const next = swapOne(shown, p.id);
      const swapped = next[0]!;
      if (swapped === p.id) continue;
      expect(cat(swapped)).toBe(p.category);
      expect(shown).not.toContain(swapped);
      expect(next[1]).toBe("coat-grey");
    }
  });

  it("never offers an accessory in place of a garment", () => {
    let ids = ["sweater"];
    for (let i = 0; i < 6; i++) { ids = swapOne(ids, ids[0]!); expect(ids[0]).not.toBe("scarf-camel"); }
  });
});

describe("cheaper options", () => {
  it("only ever moves to a lower final price in the same category", () => {
    const next = cheaper(PLAN);
    expect(next).toHaveLength(PLAN.length);
    PLAN.forEach((id, i) => {
      const n = next[i]!;
      expect(cat(n)).toBe(cat(id));
      if (n !== id) expect(finalPrice(n)).toBeLessThan(finalPrice(id));
    });
    expect(next).not.toEqual(PLAN);
  });

  it("keeps the cheapest product of a category", () => {
    const coats = CATALOG.filter((p) => p.category === "coat").map((p) => p.id);
    const cheapest = coats.reduce((a, b) => (finalPrice(a) <= finalPrice(b) ? a : b));
    expect(cheaper([cheapest])).toEqual([cheapest]);
    expect(availableActions([cheapest])).not.toContain("cheaper");
  });
});

describe("refresh and add shoes", () => {
  it("refresh shows no product twice and keeps each category", () => {
    const next = refresh(["coat-oat", "coat-grey", "coat-navy"]);
    expect(new Set(next).size).toBe(next.length);
    next.forEach((id) => expect(cat(id)).toBe("coat"));
  });

  it("adds shoes only when the set has none", () => {
    const added = addCategory(["coat-oat"], "shoes");
    expect(added).toHaveLength(2);
    expect(cat(added[1]!)).toBe("shoes");
    expect(addCategory(PLAN, "shoes")).toEqual(PLAN);
    expect(availableActions(PLAN)).not.toContain("shoes");
  });
});
