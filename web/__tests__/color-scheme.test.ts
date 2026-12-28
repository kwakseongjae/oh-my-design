import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RootDocument } from "@/components/root-document";
import { deviceScheme } from "@/lib/color-scheme";

/**
 * Dark follows the device, behind one build switch (owner, 2026-12-28; replaces "light only" of 2026-10-16). Until
 * every page has a dark form production leaves the switch off, and then an OS dark preference must reach nothing. (The
 * DESIGN.md → CSS generator in lib/core keeps its own prefers-color-scheme output: that is product output, not the site.)
 */
const WEB = path.resolve(__dirname, "..");
const read = (p: string) => fs.readFileSync(path.join(WEB, p), "utf8");
const cssIn = (dir: string): string[] =>
  fs.readdirSync(path.join(WEB, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? cssIn(`${dir}/${e.name}`) : e.name.endsWith(".css") ? [`${dir}/${e.name}`] : []));
const SITE_CSS = cssIn("src").filter((f) => !f.includes("shadcn"));

/** Selectors inside every `@media (prefers-color-scheme: dark)` block of a sheet. */
function darkSelectors(css: string): string[] {
  const out: string[] = [];
  for (const at of css.matchAll(/@media[^{]*prefers-color-scheme[^{]*\{/g)) {
    let depth = 1, i = at.index + at[0].length, head = "";
    for (; depth > 0 && i < css.length; i++) {
      if (css[i] === "{") { if (depth === 1) out.push(head.trim()); depth++; head = ""; }
      else if (css[i] === "}") { depth--; head = ""; }
      else head += css[i];
    }
  }
  return out;
}

afterEach(() => vi.unstubAllEnvs());

describe("the dark switch", () => {
  it("is off unless the build sets OMD_DARK=1, and then <html> says nothing", () => {
    expect(deviceScheme({})).toBeUndefined();
    expect(deviceScheme({ OMD_DARK: "0" })).toBeUndefined();
    const html = () => (RootDocument({ lang: "ko", className: "", children: null }) as { props: Record<string, unknown> }).props["data-scheme"];
    vi.stubEnv("OMD_DARK", "");
    expect(html()).toBeUndefined();
    vi.stubEnv("OMD_DARK", "1");
    expect(html()).toBe("device");
  });

  it("every dark rule on the site waits for that attribute", () => {
    let rules = 0;
    for (const f of SITE_CSS) {
      const css = read(f).replace(/\/\*[\s\S]*?\*\//g, "");
      expect(/(^|[\s,}])\.dark\b/.test(css.replace(/@custom-variant[^;]*;/g, "")), `${f} has a .dark rule`).toBe(false);
      for (const selector of darkSelectors(css)) {
        rules++;
        for (const one of selector.split(",")) expect(one.trim(), f).toMatch(/^html\[data-scheme="device"\]/);
      }
    }
    expect(rules).toBeGreaterThan(0);
  });

  it("light is the default: <html> declares color-scheme: light", () => {
    expect(read("src/app/globals.css")).toMatch(/html\s*{[^}]*color-scheme:\s*light/);
  });

  it("gives a second value only to roles that have a first one", () => {
    const names = (css: string) => new Set([...css.matchAll(/^\s*(--sq-[\w-]+):/gm)].map((m) => m[1]));
    const light = names(read("src/styles/brand-a.css"));
    for (const name of names(read("src/styles/dark.css"))) {
      expect(light.has(name), name).toBe(true);
      expect(name, "a step of the ramp has one value").not.toMatch(/^--sq-[pn]\d+$/);
    }
  });

  it("has no theme switcher and no theme library", () => {
    const pkg = JSON.parse(read("package.json")) as { dependencies?: Record<string, string> };
    expect(pkg.dependencies?.["next-themes"]).toBeUndefined();
  });

  it("hero posters exist for every cap set, light only", () => {
    const files = fs.readdirSync(path.join(WEB, "public/brand-a"));
    expect(files.filter((f) => f.includes("dark"))).toEqual([]);
    for (const set of ["", "-ja", "-zh-tw"]) for (const sfx of ["", "@2x", "-m"]) expect(files, `hero-logos${set}-light${sfx}.webp`).toContain(`hero-logos${set}-light${sfx}.webp`);
  });
});
