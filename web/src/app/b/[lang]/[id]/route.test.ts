import { describe, expect, it } from "vitest";
import config from "../../../../../next.config";
import { REGISTRY } from "@/data/registry.generated";
import { briefOf } from "@/lib/mcp/catalog";
import { dynamicParams, generateStaticParams, GET } from "./route";

const get = (lang: string, id: string) => GET(new Request(`https://oh-my-design.kr/${id}/brief.md`), { params: Promise.resolve({ lang, id }) });

describe("/<id>/brief.md", () => {
  it("answers Markdown, noindex, in English and Korean, and builds every reference ahead", async () => {
    for (const lang of ["en", "ko"] as const) {
      const response = await get(lang, "toss");
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
      expect(response.headers.get("x-robots-tag")).toBe("noindex");
      expect(await response.text()).toBe(briefOf("toss", { lang }).text);
    }
    expect(generateStaticParams()).toHaveLength(REGISTRY.length * 2);
    expect(dynamicParams).toBe(false);
  });

  it("is a 404 for an unknown id, a path trick or another language", async () => {
    for (const [lang, id] of [["en", "toss-bank"], ["en", "../toss"], ["ja", "toss"]]) expect((await get(lang, id)).status).toBe(404);
  });

  it("is reached through a rewrite that reads ?lang=ko before the plain address", async () => {
    const rules = (await config.rewrites!()) as { source: string; destination: string; has?: unknown[] }[];
    const brief = rules.filter((rule) => rule.source === "/:id/brief.md");
    expect(brief.map((rule) => rule.destination)).toEqual(["/b/ko/:id", "/b/en/:id"]);
    expect(brief[0].has).toEqual([{ type: "query", key: "lang", value: "ko" }]);
    expect(brief[1]).not.toHaveProperty("has");
  });
});
