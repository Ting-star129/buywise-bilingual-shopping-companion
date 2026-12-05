import { describe, expect, it } from "vitest";
import { getProduct } from "@/lib/catalog";
import { allowedNumbers, applyPatch, emptyTask, isGrounded, selectProducts, type SelectTask } from "@/lib/select";

const task = (over: Partial<SelectTask>): SelectTask => ({ ...emptyTask(), ...over });
const ids = (t: SelectTask) => selectProducts(t).picks.map((p) => p.productId);
const coat = task({ category: "coat", budget: 1000, styles: ["commute"], materials: ["wool"] });

describe("updating a task", () => {
  it("keeps the earlier conditions when only budget and colour change", () => {
    const next = applyPatch(coat, { intent: "update", budget: 1500, colors: ["black"] });
    expect(next).toMatchObject({ category: "coat", styles: ["commute"], materials: ["wool"], budget: 1500, colors: ["black"] });
  });
  it("starts over for a new task and drops a requirement the user removes", () => {
    expect(applyPatch(coat, { intent: "new", category: "shoes" }).materials).toEqual([]);
    expect(applyPatch(task({ category: "coat", colors: ["grey"] }), { intent: "update", clear: ["color"] }).colors).toEqual([]);
  });
});

describe("select", () => {
  it("only returns the requested category", () => {
    for (const id of ids(coat)) expect(getProduct(id)?.category).toBe("coat");
  });

  it("changes the result when the budget changes", () => {
    const strict = (budget: number) => ids(task({ category: "coat", budget, budgetStrict: true }));
    expect(strict(500)).toEqual(["coat-navy", "coat-basic"]);
    expect(strict(1500)).toContain("coat-oat");
    for (const p of selectProducts(task({ category: "coat", budget: 500, budgetStrict: true })).picks) expect(p.final).toBeLessThanOrEqual(500);
  });

  it("ranks blended coats first when the material changes from wool to blend", () => {
    expect(ids(task({ category: "coat", materials: ["wool"] }))[0]).not.toBe("coat-basic");
    expect(ids(task({ category: "coat", materials: ["synthetic"] }))[0]).toBe("coat-basic");
  });

  it("ranks grey first and scores it higher when the colour changes from camel to grey", () => {
    const camel = selectProducts(task({ category: "coat", colors: ["camel"] })).picks;
    const grey = selectProducts(task({ category: "coat", colors: ["grey"] })).picks;
    expect(camel[0]?.productId).toBe("coat-oat");
    expect(grey[0]?.productId).toBe("coat-grey");
    const m = (list: typeof grey) => list.find((p) => p.productId === "coat-grey")?.match ?? 0;
    expect(m(grey)).toBeGreaterThan(m(camel));
  });

  it("never recommends another platform when only Taobao is allowed", () => {
    const picks = selectProducts(task({ category: "shoes", platforms: ["taobao"] })).picks;
    expect(picks.length).toBeGreaterThan(0);
    for (const p of picks) expect(p.platform).toBe("taobao");
    expect(ids(task({ category: "dress", platforms: ["jd"] }))).toEqual([]);
  });

  it("applies budget, colour, material and style together", () => {
    const res = selectProducts(task({ category: "coat", budget: 1000, budgetStrict: true, colors: ["grey"], materials: ["wool"], styles: ["commute"] }));
    expect(res.picks[0]).toMatchObject({ productId: "coat-grey", unmatched: [] });
    expect(res.picks.map((p) => p.productId)).not.toContain("coat-basic");
  });

  it("returns nothing, with a way out, when no product can match", () => {
    expect(selectProducts(task({ unsupportedItem: "羽绒服" }))).toMatchObject({ picks: [], empty: "unsupported" });
    const res = selectProducts(task({ category: "coat", budget: 100, budgetStrict: true }));
    expect(res.picks).toEqual([]);
    expect(res.empty).toBe("no_match");
    expect(res.relax).toContainEqual({ kind: "budget", value: 400 });
  });

  it("leaves out a product the user excluded", () => {
    expect(ids(task({ category: "coat", excluded: ["coat-grey"] }))).not.toContain("coat-grey");
  });
});

describe("explanation numbers", () => {
  it("accepts figures from the data and rejects invented ones", () => {
    const picks = selectProducts(coat).picks;
    const allowed = allowedNumbers(coat, picks);
    const grey = picks.find((p) => p.productId === "coat-grey")!;
    expect(isGrounded(`90% 羊毛，到手价 ¥${grey.final}，预算 1000 元内`, allowed)).toBe(true);
    expect(isGrounded("月销 3200 件，到手价 ¥777", allowed)).toBe(false);
  });
});
