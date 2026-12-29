import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { svgSize } from "../../scripts/lib/svg-size.mjs";
import { LOGO_RECORDS } from "./brand-logos";
import { companiesNamed, LOGO_FORMATS, LOGO_INDEX, LOGO_KINDS, logoEntry, NOT_ITS_NAME, TERMS, TERMS_RECORDS } from "./logo-index.server";
import { SEARCH_ALIASES } from "./search-aliases";

const PUBLIC = join(process.cwd(), "public");
const ids = (entries: readonly { id: string }[]) => entries.map((e) => e.id);

describe("the logo index", () => {
  it("lists every file once, where it is, in the format and size it has", () => {
    const files = LOGO_INDEX.flatMap((e) => e.files);
    expect(new Set(files.map((f) => f.file)).size).toBe(files.length);
    expect(new Set(ids(LOGO_INDEX)).size).toBe(LOGO_INDEX.length);
    for (const f of files) {
      expect(existsSync(join(PUBLIC, f.file)), f.file).toBe(true);
      expect(f.file.endsWith(`.${f.format}`), f.file).toBe(true);
      expect(LOGO_FORMATS).toContain(f.format);
      expect(LOGO_KINDS).toContain(f.kind);
      expect(f.width > 0 && f.height > 0, f.file).toBe(true);
    }
  });

  it("records the size each SVG of the collection really has (node scripts/logo-sizes.mjs writes it)", () => {
    for (const v of LOGO_RECORDS.flatMap((r) => Object.values(r.variants))) {
      expect({ width: v.width, height: v.height }, v.ref).toEqual(svgSize(readFileSync(join(PUBLIC, v.ref), "utf8")));
    }
  });

  it("withholds the companies whose rule keeps their mark off this site, with the rule and no file", () => {
    const withheld = LOGO_INDEX.filter((e) => e.withheld);
    expect(ids(withheld).sort()).toEqual(["google", "kintone"]);
    for (const e of withheld) {
      expect(e.files).toEqual([]);
      expect(e.withheld!.reason.length).toBeGreaterThan(40);
      expect(e.withheld!.rule_url).toMatch(/^https:/);
    }
    expect(logoEntry("kintone")!.withheld!.reason).toContain("Cybozu");
  });

  it("gives the three the owner decided to show with their rule beside the file", () => {
    for (const [id, status] of [["cybozu", "asks-permission"], ["line", "own"], ["loglass", "asks-permission"]] as const) {
      expect(logoEntry(id)!.withheld, id).toBeUndefined();
      expect(logoEntry(id)!.files, id).toMatchObject([{ kind: "combined", format: "svg", terms: { status: TERMS[status], rule: expect.any(String), rule_url: expect.stringMatching(/^https:/) } }]);
    }
  });

  it("says about each file only what was read", () => {
    const status = (id: string) => logoEntry(id)!.files.map((f) => f.terms.status);
    expect(logoEntry("notion")!.files[0].terms).toMatchObject({ status: TERMS["asks-permission"], rule_url: expect.stringMatching(/^https:/), read: "2026-12-28" });
    expect(status("gmarket").sort()).toEqual([TERMS.own, TERMS.open].sort()); // a free drawing beside the company's own symbol
    expect(status("muji")).toEqual([TERMS["not-checked"]]);
    expect(logoEntry("adobe")!.files[0].terms).toEqual({ status: TERMS["not-checked"] }); // nobody has looked
    for (const record of TERMS_RECORDS) {
      expect(logoEntry(record.id)?.files.length, record.id).toBeGreaterThan(0);
      expect(record.read).toMatch(/^2026-\d\d-\d\d$/);
      expect(record.rule.length).toBeGreaterThan(20);
      if (record.status === "asks-permission") expect(record.url, record.id).toMatch(/^https:\/\//);
    }
    expect(new Set(TERMS_RECORDS.map((r) => r.id)).size).toBe(TERMS_RECORDS.length);
  });

  it("joins a collection record to its reference, and keeps the companies that have none", () => {
    expect(logoEntry("ohouse")!.files.map((f) => f.kind)).toEqual(["symbol", "combined", "app_icon"]);
    expect(logoEntry("asus")).toMatchObject({ name: "ASUS", country: "TW" });
    expect(logoEntry("asus")).not.toHaveProperty("category");
  });
});

describe("companiesNamed", () => {
  it.each([["당근", "karrot"], ["토스", "toss"], ["Toss Bank", "tossbank"], ["토스증권", "toss-securities"], ["여기어때", "yeogiotte"], ["博客來", "books"], ["トヨタ", "toyota"], ["任天堂", "nintendo"], ["楽天", "rakuten"], ["구글", "google"], ["linear.app", "linear.app"]])("knows %s", (name, id) => {
    expect(ids(companiesNamed(name).exact)).toEqual([id]);
  });

  it("offers a name that begins alike as similar, never as the answer", () => {
    const { exact, similar } = companiesNamed("토스증");
    expect(exact).toEqual([]);
    expect(ids(similar)).toEqual(expect.arrayContaining(["toss", "toss-securities"]));
    // A group, a design system, an everyday word, an owner in brackets: none of them is the company's name.
    for (const [name, id] of [["신한", "shinhancard"], ["신한", "shinhanbank"], ["Ant Design", "alipay"], ["red", "xiaohongshu"], ["Uzabase", "speeda"], ["Anthropic", "claude"], ["캐시노트", "kcd"]]) {
      expect(companiesNamed(name).exact, name).toEqual([]);
      expect(ids(companiesNamed(name).similar), name).toContain(id);
    }
    for (const [id, names] of Object.entries(NOT_ITS_NAME)) expect(SEARCH_ALIASES[id], id).toEqual(expect.arrayContaining([...names]));
    for (const nobody of ["Oracle", "오라클", "to", "", "!!"]) expect(companiesNamed(nobody)).toEqual({ exact: [], similar: [] });
  });
});
