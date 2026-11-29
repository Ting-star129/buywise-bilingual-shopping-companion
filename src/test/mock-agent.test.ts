import { describe, expect, it } from "vitest";
import { inferScenario } from "@/lib/mock-agent";

describe("inferScenario", () => {
  it("routes price questions to price comparison", () => expect(inferScenario("帮我比较不同平台的价格")).toBe("price"));
  it("routes wardrobe questions to outfit matching", () => expect(inferScenario("根据我的衣柜推荐穿搭")).toBe("outfit"));
  it("routes worth-it questions to product selection", () => expect(inferScenario("这件大衣值得买吗？")).toBe("select"));
  it("defaults to shopping plan", () => expect(inferScenario("帮我制定秋冬购物计划")).toBe("plan"));
});
