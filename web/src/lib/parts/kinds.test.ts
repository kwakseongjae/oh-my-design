import { describe, expect, it } from "vitest";
import { readdirSync } from "node:fs";
import { partsOf } from "@/lib/parts";
import { fromLines } from "@/lib/parts/list.mjs";
import { sectionsOf } from "@/lib/mcp/catalog";
import { recordedOf } from "@/lib/brand-page/recorded.server";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { ANSWERS } from "@/components/components-page/live-part";
import { paintVars } from "@/components/brand-page/sample";
import { brandComponents } from "@/lib/brand-page/page.server";
import { KINDS, PART_KINDS, PRESSES, viewOf } from "./kinds";

const filled = readdirSync("src/data/brand-parts").map((f) => f.replace(/\.json$/, ""));
const inFiles = filled.flatMap((id) => partsOf(sectionsOf(loadDetail(id)!.designMd).find((s) => s.title === "Components")?.markdown ?? "").map((p) => `${id}/${p.name}`));
const sorted = Object.values(PART_KINDS).flat().map(([brand, part]) => `${brand}/${part}`);

describe("the kinds of components", () => {
  it("has each drawn part of each filled reference under one kind (data/part-kinds.json; \"rest\" for one of no kind)", () => {
    expect(Object.keys(PART_KINDS)).toEqual([...KINDS, "rest"]);
    expect(inFiles.filter((name) => !sorted.includes(name)), 'without a kind: add each to a list in src/data/part-kinds.json ("how" says which)').toEqual([]);
    expect(sorted.filter((name) => !inFiles.includes(name)), "no longer in a file").toEqual([]);
    expect(sorted.filter((name, i) => sorted.indexOf(name) !== i), "under two kinds").toEqual([]);
  });

  it("shows what was measured for a desktop on wide windows only, and a phone's bar on narrow ones", () => {
    expect([viewOf("bar", 1440), viewOf("bar", 390), viewOf("button", 330), viewOf("open", 1440), viewOf("open", 390)]).toEqual(["wide", "phone", undefined, "wide", undefined]);
  });

  it("gives a button the states of a control only where both are the same button", () => {
    for (const [brand, name, key] of PRESSES) {
      const at = `${brand}/${name}`, detail = loadDetail(brand)!, control = recordedOf(detail, "ko").components.find((c) => c.name === key)!;
      expect(PART_KINDS.button.some(([b, p]) => b === brand && p === name), at).toBe(true);
      expect(control?.press, at).toBe("read");
      const { root } = fromLines(partsOf(sectionsOf(detail.designMd).find((s) => s.title === "Components")!.markdown).find((p) => p.name === name)!.inside.split("\n")) as unknown as { root: { fill?: string; h: number; corner?: string; children: { fill?: string; h: number; corner?: string }[] } };
      const clear = control.fill === "transparent", box = root.fill || clear ? root : root.children[0], round = (v = "0px") => (v === "round" || 2 * parseFloat(v) >= box.h ? "round" : v), part = brandComponents(detail, "ko").parts.find((p) => p.name === name)!;
      expect([box.h, round(box.corner)], at).toEqual([parseFloat(control.height!), round(control.radius)]);
      if (clear) expect(part.fill, at).toBeNull(); else expect(part.html, at).toContain(`background:${control.fill}`);
      // A state that changes something else would be lost without a rule of its own (live-part.css).
      for (const change of Object.keys(paintVars(control)).flatMap((v) => /^--[haf]-(\w+)$/.exec(v)?.[1] ?? [])) expect(ANSWERS, at).toContain(change);
    }
  });
});
