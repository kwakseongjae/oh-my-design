import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { BRAND_PAGE_COPY, faceLine, roleLine, ownLine } from "@/components/brand-page/copy";
import { REGISTRY } from "@/data/registry.generated";
import { LOGO_BY_ID, asksFirst, refusedBy } from "@/lib/brand-logos";
import { hasKoDetailId } from "@/lib/i18n/ko-detail.server";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { brandPage, PAGE_PARTS, partsOf, partsPresent, typeRows } from "./page.server";
import { firstFamily, isSystemFace, type ComponentSample } from "./recorded";

/** Every reference through both pages: what holds for all of them, not for a chosen few. */
describe("every brand page", () => {
  const pages = REGISTRY.flatMap((r) => {
    const detail = loadDetail(r.id)!;
    return (hasKoDetailId(r.id) ? (["en", "ko"] as const) : (["en"] as const)).map((locale) => ({ md: detail.designMd.toLowerCase(), page: brandPage(detail, r.name, locale) }));
  });

  it("shows no value its file does not have", () => {
    for (const { md, page } of pages) {
      for (const c of page.strip) expect(md, `${page.id} ${c.name}`).toContain(c.hex);
      for (const f of page.facts) {
        if (f.kind === "lead") expect(md, page.id).toContain(f.hex.toLowerCase());
        if (f.kind === "body") expect(md, `${page.id} body`).toContain(String(parseFloat(f.size)));
      }
      for (const r of page.type?.rows ?? []) expect(md, `${page.id} ${r.name}`).toContain(String(r.size));
      const { spacing, corners } = page.shape ?? {};
      for (const v of spacing?.shown ?? []) expect(md, `${page.id} spacing`).toContain(String(v));
      for (const v of corners?.shown ?? []) expect(md, `${page.id} corner ${v}`).toContain(String(parseFloat(v)));
    }
  });

  it("draws nothing from a file whose values were written from prose", () => {
    const prose = pages.filter(({ page }) => REGISTRY.find((r) => r.id === page.id)!.tokens?.source === "prose-derived");
    expect(prose.length).toBeGreaterThan(0);
    for (const { page } of prose) {
      const there = partsPresent(page);
      expect(PAGE_PARTS.filter((part) => there[part] && !["mark", "logo files", "screens", "about"].includes(part)), page.id).toEqual([]);
      expect([page.line, page.facts, page.stylesheets], page.id).toEqual([null, [], []]);
    }
  });

  it("fits its places: ten colours without a repeat, three facts, six sizes, four parts, three logos, four brands", () => {
    for (const { page } of pages) {
      expect(new Set(page.strip.map((c) => c.hex)).size, page.id).toBe(page.strip.length);
      const names = page.strip.map((c) => c.label ?? c.name);
      expect(new Set(names).size, page.id).toBe(names.length);
      expect(page.strip.length, page.id).toBeLessThanOrEqual(10);
      expect(page.facts.length, page.id).toBeLessThanOrEqual(3);
      expect(page.parts.length, page.id).toBeLessThanOrEqual(4);
      expect(page.logos.length, page.id).toBeLessThanOrEqual(3);
      expect(page.type?.rows.length ?? 0, page.id).toBeLessThanOrEqual(6);
      expect(new Set(page.type?.rows.map((r) => r.size)).size, page.id).toBe(page.type?.rows.length ?? 0);
      expect(page.type?.others.length ?? 0, page.id).toBeLessThanOrEqual(6);
      expect(page.shape?.shadows.length ?? 0, page.id).toBeLessThanOrEqual(3);
      expect(page.near, page.id).toHaveLength(4);
      expect(page.near.some((n) => n.id === page.id), page.id).toBe(false);
      expect(page.asks.map((a) => a.kind), page.id).toEqual(["screen"]);
    }
  });

  it("draws only logo files that exist, with a licence on record, and none where a company's rule keeps it off", () => {
    let files = 0;
    for (const { page } of pages) {
      const recorded = Object.values(LOGO_BY_ID.get(page.id)?.variants ?? {});
      for (const card of page.logos) {
        files++;
        expect(existsSync(join(process.cwd(), "public", card.picture.src)), card.picture.src).toBe(true);
        expect(recorded.some((v) => v.license && card.picture.src === "/" + v.ref), card.picture.src).toBe(true);
      }
      if (refusedBy(page.id)) expect([page.picture, page.logos], page.id).toEqual([null, []]);
      if (page.picture && asksFirst(page.id)) expect(page.picture.flat, page.id).toBe(true);
    }
    expect(files).toBeGreaterThan(0);
  });

  it("sets a line in the brand's face only when it is, and names any other face that is used instead", () => {
    for (const { page } of pages) {
      if (!page.type) continue;
      const { rows, lead, others, set, alternatives } = page.type;
      const t = BRAND_PAGE_COPY[page.locale].type, line = t.set(page.type);
      const used = [...new Set(rows.flatMap((r) => (r.specimen ? [r.specimen.css] : [])))];
      if (set.by === "lead") expect([used.every((css) => css === lead?.live), line], page.id).toEqual([true, null]);
      if (set.by === "recorded") {
        // A size may name a face the list of faces does not have; the line names it all the same, and nothing else.
        expect(set.names, page.id).toHaveLength(used.length);
        for (const [i, css] of used.entries()) if (!set.names[i]) expect(isSystemFace(css), page.id).toBe(true);
        for (const name of set.names.filter(Boolean)) expect(line, page.id).toContain(name);
      }
      if (set.by === "alternatives") {
        // Every face in the stack is one of the measured stand-ins, and the line names each.
        const stand = used.flatMap((css) => css.split(",").map((f) => f.trim().replace(/"/g, "")).filter((f) => f !== "sans-serif"));
        for (const family of stand) expect(alternatives.some((a) => firstFamily(a.css) === family), `${page.id} ${family}`).toBe(true);
        for (const name of set.names) expect(line, page.id).toContain(name);
        expect(lead!.live, page.id).toBeUndefined();
      }
      if (set.by === "none") expect([used, Boolean(line)], page.id).toEqual([[], true]);
      for (const f of [lead, ...others]) {
        if (!f) continue;
        expect(Boolean(f.glyphs), `${page.id} ${f.name}`).toBe(Boolean(f.live));
        if (f.edition) expect(page.stylesheets.some((href) => decodeURIComponent(href).includes(f.edition!.name)), `${page.id} ${f.name}`).toBe(true);
      }
    }
  });

  it("offers a stand-in only for a face a visitor cannot use, with the code that says it is one", () => {
    const toss = pages.find(({ page }) => page.id === "toss" && page.locale === "ko")!.page.type!;
    expect(toss.lead).toMatchObject({ name: "Toss Product Sans", terms: "own" });
    // The lines take the first choice for each script; the further ones are offered after them, the page's own script first.
    expect(toss.set).toEqual({ by: "alternatives", names: ["Pretendard", "IBM Plex Sans"] });
    expect(toss.alternatives.map((a) => [a.family, a.scripts, a.free])).toEqual([["Pretendard", ["hangul"], true], ["IBM Plex Sans", ["latin"], true], ["Asta Sans", ["hangul"], true], ["Manrope", ["latin"], true]]);
    for (const a of toss.alternatives) { expect(a.reason, a.family).toMatch(/[가-힣]/); expect(a.off!.width, a.family).toBeLessThan(8); }
    for (const { page } of pages) for (const a of page.type?.alternatives ?? []) {
      expect(a.code, page.id).toContain("not the brand face");
      expect([page.type!.lead, ...page.type!.others].some((f) => f && f.terms !== "open"), page.id).toBe(true);
    }
  });

  it("puts the named face first, and names each device's own instead of 'the system's'", () => {
    const typeOf = (id: string) => pages.find(({ page }) => page.id === id && page.locale === "ko")!.page.type!, t = BRAND_PAGE_COPY.ko.type;
    const line = typeOf("line");
    expect(line.lead).toMatchObject({ name: "LINE Seed", terms: "open", edition: { name: "LINE Seed JP", from: "Google Fonts" } });
    expect(line.others.slice(0, 2).map((f) => [f.name, roleLine(t, f)])).toEqual([["SF Pro Text", "iPhone"], ["Roboto", "Android"]]);
    const karrot = typeOf("karrot");
    expect(karrot.lead!.name).toBe("Pretendard");
    // The app keeps the phone's own face, so the large one says where it is used.
    expect(faceLine(t, karrot.lead!, karrot)).toBe("Windows, 웹에 씁니다. 누구나 무료로 쓸 수 있는 서체입니다.");
    expect(line.lead!.placed).toBeUndefined();
    expect(karrot.others.map((f) => [f.name, roleLine(t, f)])).toEqual([["Apple SD Gothic Neo", "iPhone, Mac"], ["Karrot Sans", "브랜드"]]);
    // The registry has one entry for all of San Francisco; Apple's file tells its Korean cut apart.
    expect(typeOf("apple").others.map((f) => f.name)).toContain("SF Pro KR");
    for (const { page } of pages) for (const f of page.type?.others ?? []) expect(roleLine(BRAND_PAGE_COPY[page.locale].type, f), page.id).not.toBe("");
    // A name in two scripts is said in the page's.
    expect(typeOf("baemin").lead!.name).toBe("배민 WORK");
    // Pretendard comes from another host under its "Variable" name: the same face, so there is no edition to name.
    for (const { page } of pages) for (const f of page.type ? [page.type.lead, ...page.type.others] : []) if (f && /^Pretendard/.test(f.family)) expect(f.edition, page.id).toBeUndefined();
  });

  it("sets each size in the stand-in meant for its weight, at the weight that needs", () => {
    const rowsOf = (id: string) => pages.find(({ page }) => page.id === id && page.locale === "ko")!.page.type!;
    const cm = rowsOf("29cm");
    expect(cm.rows.filter((r) => r.weight! >= 700).map((r) => r.specimen!.css)).toEqual(Array(3).fill('"Hahmlet", sans-serif'));
    expect(cm.rows.filter((r) => r.weight! <= 500).map((r) => r.specimen!.css)).toEqual(Array(3).fill('"Reddit Sans", "Asta Sans", sans-serif'));
    expect(cm.set).toEqual({ by: "alternatives", names: ["Asta Sans", "Reddit Sans", "Hahmlet"] });
    for (const r of rowsOf("hyundai").rows) expect(r.specimen!.weight, String(r.size)).toBe(600); // its file says 400 and 500 of the company's face look like 600
    // NAVER's stylesheet has no weights, only a family for each: its heavy one, at its own weight.
    expect(rowsOf("baemin").alternatives.map((a) => [a.family, a.css.split(",")[0], a.weight])).toEqual([["Gothic A1", '"Gothic A1"', 900], ["Rubik", '"Rubik"', 900], ["NanumSquareNeo", '"NanumSquareNeoHeavy"', 400], ["Pretendard", '"Pretendard Variable"', undefined]]);
    const human = rowsOf("karrot").alternatives.find((a) => a.family === "NanumHuman")!;
    expect(human.css).toContain("NanumHumanBold");
    // The code to copy is for all the text: the plain family, with what the weights turn into beside it.
    expect(rowsOf("baemin").alternatives[1].code).toMatch(/font-family: "Rubik", sans-serif;\n\/\* its weights for the brand's: 400 -> 900 \*\/$/);
    expect(human.code).toMatch(/font-family: "NanumHuman", sans-serif;\n\/\* each weight is a family of its own: .*NanumHumanBold \(700\)/);
    for (const { page } of pages) for (const a of page.type?.alternatives ?? []) expect(a.code, page.id).not.toContain("font-weight");
  });

  it("writes Korean lines on a Korean page where the sizes are in the device's own face", () => {
    for (const id of ["karrot", "naver", "baemin"]) for (const r of pages.find(({ page }) => page.id === id && page.locale === "ko")!.page.type!.rows) expect(r.specimen?.text, id).toMatch(/[가-힣]/);
  });

  it("says when a control's label is set in this site's own face", () => {
    const toss = pages.find(({ page }) => page.id === "toss" && page.locale === "ko")!.page.parts.map((p) => p.sample);
    expect(toss.every((s) => !s.family)).toBe(true);
    expect(ownLine(BRAND_PAGE_COPY.ko.parts, toss)).toMatch(/^서체.*이 사이트의 값으로 그렸습니다/);
  });

  it("links every site its values were read on, to a page of it", () => {
    let more = 0;
    for (const { page } of pages) for (const { name, url } of page.source?.hosts ?? []) expect(new URL(url).hostname.replace(/^www\./, ""), page.id).toBe(name);
    for (const { page } of pages) more += Number((page.source?.more ?? 0) > 0);
    expect(more).toBeGreaterThan(0); // the sentence names three; the rest are counted
    // In the order they were read: a site that is read again later does not lose its place.
    for (const { page } of pages.filter(({ page }) => page.locale === "ko")) {
      const evidence = loadDetail(page.id)!.referenceAst?.evidence, all = [...(evidence?.surfaces ?? []), ...(evidence?.sources ?? [])].flatMap(({ url }) => (URL.canParse(url) ? [{ name: new URL(url).hostname.replace(/^www\./, ""), url }] : []));
      expect(page.source?.hosts ?? [], page.id).toEqual([...new Set(all.map((h) => h.name))].slice(0, 3).map((name) => all.find((h) => h.name === name)));
    }
  });

  it("sets a size that names no face in the only face for text, and never in one for code", () => {
    const vercel = pages.find(({ page }) => page.id === "vercel" && page.locale === "en")!.page.type!;
    expect(vercel.others.map((f) => f.name)).toContain("Geist Mono");
    for (const { page } of pages) for (const r of page.type?.rows ?? []) if (r.specimen && /(?:^|-)(?:mono|code)(?:-|$)/i.test(r.name)) expect(r.specimen.css, `${page.id} ${r.name}`).toMatch(/mono|code|courier|consol|menlo/i);
  });

  it("asks in a whole sentence that names us, or an agent has no reason to call our server", () => {
    for (const { page } of pages) expect(page.asks[0].text, page.id).toMatch(page.locale === "ko" ? /[을를] 만들어 줘\. oh-my-design에서 값을 가져와서 써 줘\.$/ : /^Make .+ in the style of .+\. Take the values from oh-my-design\.$/);
  });
});

describe("choosing what to show", () => {
  const part = (name: string, extra: Partial<ComponentSample> = {}): ComponentSample => ({ type: "button", name, fill: "#" + name.length.toString(16).padStart(6, "0"), text: "#ffffff", radius: "8px", height: "40px", states: [], ...extra });

  it("takes the main button, one unlike it, then a field; never the same look twice, never a size it does not know", () => {
    const field = part("search", { type: "input" });
    const twin = { ...part("cta"), name: "cta-copy" };
    const kinds = partsOf([part("cta"), twin, part("ghost-button"), part("floating", { height: undefined }), field], ["cta"]).map((p) => [p.kind, p.sample.name]);
    expect(kinds).toEqual([["main", "cta"], ["secondary", "ghost-button"], ["input", "search"]]);
  });

  it("spreads six sizes over the scale, keeps the body text among them, and takes the fuller of two steps of one size", () => {
    const scale = [64, 48, 40, 34, 28, 24, 20, 18, 16, 14, 12, 11].map((size) => ({ name: size === 16 ? "body" : `t${size}`, size }));
    const rows = typeRows([{ name: "said", size: 64, weight: 700 }, ...scale]);
    expect(rows).toHaveLength(6);
    expect(rows[0].name).toBe("said");
    expect(rows.map((r) => r.name)).toContain("body");
    expect(rows.at(-1)!.size).toBe(11);
  });
});
