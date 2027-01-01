import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { BRAND_PAGE_COPY, faceLine, ownLine, partFaceLine, roleLine, toldLines } from "@/components/brand-page/copy";
import { REGISTRY } from "@/data/registry.generated";
import { LOGO_BY_ID, asksFirst, refusedBy } from "@/lib/brand-logos";
import { hasKoDetailId } from "@/lib/i18n/ko-detail.server";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { brandPage, PAGE_PARTS, partsOf, partsPresent, typeRows } from "./page.server";
import { holds, isSystemFace, type ComponentSample } from "./recorded";
import { recordedOf } from "./recorded.server";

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

  it("names a face once, however its files spell it", () => {
    for (const { page } of pages) for (const set of [page.type?.set, page.partType?.set]) if (set) for (const names of [set.web, ...set.device.map((d) => d.names), ...set.standins.map((s) => s.names)]) expect(new Set(names.map((n) => n.toLowerCase())).size, `${page.id} ${names}`).toBe(names.length);
  });

  it("draws nothing from a file whose values were written from prose", () => {
    const prose = pages.filter(({ page }) => REGISTRY.find((r) => r.id === page.id)!.tokens?.source === "prose-derived");
    expect(prose.length).toBeGreaterThan(0);
    for (const { page } of prose) {
      const there = partsPresent(page);
      expect(PAGE_PARTS.filter((part) => there[part] && !["mark", "logo files", "screens", "about"].includes(part)), page.id).toEqual([]);
      expect([page.line, page.facts, page.faces.sheets], page.id).toEqual([null, [], []]);
    }
  });

  it("fits its places: ten colours without a repeat, three facts, six sizes, four parts, three logos, four brands", () => {
    for (const { page } of pages) {
      expect(new Set(page.strip.map((c) => c.hex)).size, page.id).toBe(page.strip.length);
      const names = page.strip.map((c) => c.label ?? c.name);
      expect(new Set(names).size, page.id).toBe(names.length);
      expect(page.strip.length, page.id).toBeLessThanOrEqual(10);
      expect(page.facts.length, page.id).toBeLessThanOrEqual(3);
      expect(page.parts.length + page.told.length, page.id).toBeLessThanOrEqual(4);
      expect(page.logos.length, page.id).toBeLessThanOrEqual(3);
      // A file that says where each size stands shows up to twelve, and one size can stand in two weights.
      const placed = page.type?.rows.some((r) => r.use);
      expect(page.type?.rows.length ?? 0, page.id).toBeLessThanOrEqual(placed ? 12 : 6);
      expect(new Set(page.type?.rows.map((r) => (placed ? `${r.size} ${r.weight}` : r.size))).size, page.id).toBe(page.type?.rows.length ?? 0);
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

  it("names every face its lines are set in, and nothing it does not draw", () => {
    for (const { page } of pages) {
      if (!page.type) continue;
      const { rows, lead, others, set, alternatives } = page.type, t = BRAND_PAGE_COPY[page.locale].type, line = t.set(page.type) ?? "", said = line + (lead ? `${lead.name} ${faceLine(t, lead, page.type)}` : "");
      const here = new Map(page.faces.sheets.map((f) => [f.family, f.href]));
      expect(set.left, page.id).toBe(rows.filter((r) => !r.specimen).length);
      for (const r of rows) {
        if (!r.specimen) continue;
        // The web faces in it are loaded here, and each is named, by what the page calls it.
        for (const family of r.specimen.needs) expect(here.has(family), `${page.id} ${family}`).toBe(true);
        const stood = alternatives.filter((a) => r.specimen!.needs.includes(a.needs[0]) && set.standins.some((s) => s.names.includes(a.family)));
        const names = r.specimen.device ? [r.specimen.device.name, r.specimen.device.instead] : r.specimen.needs.length ? (stood.length ? stood.map((a) => a.family) : set.web.filter(Boolean)) : [];
        for (const name of names) expect(said, `${page.id} ${page.locale} ${name}`).toContain(name);
        if (!r.specimen.needs.length) expect(isSystemFace(r.specimen.css), page.id).toBe(true);
      }
      if (set.left) expect(line, page.id).not.toBe("");
      // A large face that is not drawn says so by itself, whatever the lines are set in.
      if (lead && !lead.live && lead.name) expect(said, page.id).toMatch(/cannot be drawn here|그릴 수 없/);
      for (const f of [lead, ...others]) {
        if (!f) continue;
        expect(Boolean(f.glyphs), `${page.id} ${f.name}`).toBe(Boolean(f.live));
      }
      // One address for a face, and only faces something on the page is set in.
      expect(here.size, page.id).toBe(page.faces.sheets.length);
      const used = [lead?.live, ...rows.map((r) => r.specimen), ...(page.partType?.rows ?? []).map((r) => r.specimen), ...alternatives, ...page.parts.map((p) => p.sample.family), ...(page.about?.points ?? []).map((p) => (p.value.kind === "names" ? p.value.face : p.value.kind === "part" ? p.value.sample.family : undefined))].flatMap((f) => f?.needs ?? []);
      expect(new Set(here.keys()), page.id).toEqual(new Set(used));
    }
    // Every text is one that the faces asked for it hold: what they lack the browser would take from another, unsaid.
    for (const { page } of pages) for (const { needs, text } of page.faces.asks) expect(text && needs.some((f) => holds(f, text)), `${page.id} ${page.locale} ${needs}: ${text}`).toBe(true);
    const asked = (id: string) => pages.find(({ page }) => page.id === id && page.locale === "ko")!.page.faces.asks;
    expect(asked("karrot")).toEqual(expect.arrayContaining([{ weight: 700, text: "가나Aa" }, { weight: 500, text: "필요할 때 바로 찾습니다" }, { weight: 600, text: "가격 1,284" }].map((a) => ({ ...a, needs: ["Pretendard Variable"] }))));
    // One face for Latin and one for Hangul set a line together, and are asked for it together.
    expect(asked("toss")).toContainEqual({ needs: ["IBM Plex Sans", "Pretendard Variable"], weight: 700, text: "작아도 또렷하게" });
    // Pretendard has one address on every page.
    expect(new Set(pages.flatMap(({ page }) => page.faces.sheets.filter((f) => f.family === "Pretendard Variable").map((f) => f.href))).size).toBe(1);
  });

  it("says what a visitor sees on any device where the face comes with some", () => {
    const line = (id: string, locale: "en" | "ko") => { const { type } = pages.find(({ page }) => page.id === id && page.locale === locale)!.page; return BRAND_PAGE_COPY[locale].type.set(type!); };
    expect(line("naver", "ko")).toBe("아래 글은 Apple 기기에서는 Apple SD Gothic Neo 서체로, 다른 기기에서는 Pretendard 서체로 보입니다.");
    expect(line("karrot", "ko")).toBe("아래 글은 Pretendard 서체로 그렸습니다. Apple 기기에서는 일부가 Apple SD Gothic Neo 서체로 보입니다. 여기서 그릴 수 없는 서체는 대신 쓸 수 있는 Noto Sans KR 서체로 그렸습니다.");
    // Android and some browsers answer "Arial" with another face, so it is not asked for and nothing is promised of it.
    expect(line("591", "en")).toBe("The lines below are set in Noto Sans.");
    const arial = pages.find(({ page }) => page.id === "591" && page.locale === "en")!.page.type!;
    expect([arial.lead!.name, arial.lead!.live, arial.rows[0].specimen!.css]).toEqual(["Arial", undefined, '"Noto Sans"']);
    expect(faceLine(BRAND_PAGE_COPY.en.type, arial.lead!, arial)).toContain("cannot be drawn here");
    expect(line("toss", "ko")).toMatch(/^이 서체는 여기서 그릴 수 없어서, 아래 글은 대신 쓸 수 있는 Pretendard, IBM Plex Sans 서체로 그렸습니다\./);
  });

  it("keeps the sizes it cannot draw, as numbers", () => {
    // Ten sizes are recorded and one names a face and a weight: six are shown, not one. Kakao was read from whole pages, which shows twelve.
    for (const [id, n] of [["laftel", 6], ["kakao", 12]] as const) expect(pages.find(({ page }) => page.id === id)!.page.type!.rows, id).toHaveLength(n);
  });

  it("offers a stand-in only for a face a visitor cannot use, with the code that says it is one", () => {
    const toss = pages.find(({ page }) => page.id === "toss" && page.locale === "ko")!.page.type!;
    expect(toss.lead).toMatchObject({ name: "Toss Product Sans", terms: "own" });
    // The lines take the first choice for each script; the further ones are offered after them, the page's own script first.
    expect(toss.set).toEqual({ web: [], device: [], standins: [{ face: "Toss Product Sans", names: ["Pretendard", "IBM Plex Sans"] }], left: 0 });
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
    const heavy = cm.rows.filter((r) => r.weight === 700), light = cm.rows.filter((r) => r.weight! >= 300 && r.weight! <= 500); expect([heavy.length > 2, light.length > 2]).toEqual([true, true]);
    for (const r of heavy) expect(r.specimen!.css, r.name).toBe('"Hahmlet"');
    for (const r of light) expect(r.specimen!.css, r.name).toBe('"Reddit Sans", "Asta Sans"');
    expect(cm.set).toEqual({ web: [], device: [], standins: [{ face: "29CM Editorial", names: ["Asta Sans", "Reddit Sans", "Hahmlet"] }], left: cm.rows.length - heavy.length - light.length }); // nothing was measured for 200, 600 and 800
    // Its file says 400 and 500 of the company's Medium look like 600, and 400 of its Regular like 500 in Head and like itself in Text.
    const needs: Record<string, number | undefined> = { HyundaiSansHeadKR: 600, HyundaiSansTextKR: 600, HyundaiSansHeadKRR: 500, HyundaiSansTextKRR: undefined }, faceOf = new Map(recordedOf(loadDetail("hyundai")!, "ko").scale.map((s) => [s.name, s.face!]));
    for (const r of rowsOf("hyundai").rows) expect([r.name, r.specimen!.weight]).toEqual([r.name, needs[faceOf.get(r.name)!]]);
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
    for (const id of ["karrot", "naver", "baemin"]) for (const r of pages.find(({ page }) => page.id === id && page.locale === "ko")!.page.type!.rows) if (r.specimen?.device) expect(r.specimen.text, id).toMatch(/[가-힣]/);
  });

  it("says on which days the values it shows were read, from their own claims", () => {
    const said = (id: string, locale: "en" | "ko") => { const { source } = pages.find(({ page }) => page.id === id && page.locale === locale)!.page; return BRAND_PAGE_COPY[locale].source.after(source!.more, source!.days); };
    expect(said("karrot", "ko")).toBe(" 외 2곳에서 2026년 7월 11일부터 12월 30일까지 확인했습니다.");
    expect(said("karrot", "en")).toBe(" and 2 more, from July 11 to December 30, 2026.");
    const t = BRAND_PAGE_COPY;
    expect([t.ko.source.after(0, { from: "2026-07-13", to: "2026-07-13" }), t.en.source.after(0, { from: "2026-07-13", to: "2026-07-13" })]).toEqual(["에서 2026년 7월 13일에 확인했습니다.", " on July 13, 2026."]);
    expect([t.ko.source.after(0, { from: "2026-12-30", to: "2027-01-02" }), t.en.source.after(0, { from: "2026-12-30", to: "2027-01-02" })]).toEqual(["에서 2026년 12월 30일부터 2027년 1월 2일까지 확인했습니다.", ", from December 30, 2026 to January 2, 2027."]);
    expect([t.ko.source.after(2, null), t.en.source.after(2, null)]).toEqual([" 외 2곳에서 확인했습니다.", " and 2 more."]);
    for (const { page } of pages) {
      const { days } = page.source ?? {}, all = (loadDetail(page.id)!.referenceAst?.evidence?.claims ?? []).map((c) => c.capturedAt);
      if (days) expect(all.includes(days.from) && all.includes(days.to) && days.from <= days.to, page.id).toBe(true);
      // Days of the values here, not of all the file: a first colour read on one day has that day in the span.
      const first = page.strip[0] && loadDetail(page.id)!.referenceAst?.evidence?.claims.find((c) => c.claimPath === `tokens.colors.${page.strip[0].name}`)?.capturedAt;
      if (first && page.source) expect(days!.from <= first && first <= days!.to, page.id).toBe(true);
    }
  });

  it("says which site each part was read on", () => {
    const parts = pages.find(({ page }) => page.id === "karrot" && page.locale === "ko")!.page.parts;
    expect(parts.map((p) => [p.kind, p.sample.height, p.sample.site])).toContainEqual(["main", "52px", "seed-design.io"]);
    expect(parts.map((p) => [p.kind, p.sample.height, p.sample.site])).toContainEqual(["secondary", "36px", "karrotmarket.com"]);
    // A verified reference records a place for each value it has checked.
    for (const { page } of pages) for (const { sample } of page.parts) if (sample.site) expect(sample.site, page.id).toMatch(/^[\w.-]+\.\w+$/);
  });

  const page = (id: string, locale: "en" | "ko" = "en") => pages.find((p) => p.page.id === id && p.page.locale === locale)!.page;
  const linesOf = (id: string, name: string, locale: "en" | "ko" = "en") => { const found = page(id, locale).told.find((p) => p.button.name === name)!; return [...toldLines(BRAND_PAGE_COPY[locale].parts, found).map((l) => `${l.what}: ${l.value}`), BRAND_PAGE_COPY[locale].parts.spec(found.button)]; };

  it("gives a button in numbers when a value its drawing needs is not on record or cannot be drawn, and draws nothing for it", () => {
    expect(linesOf("doda", "register")).toEqual(["Label: #ffffff", "Padding: 0px", "Hovered, Pressed: #ff8340", "48px, corners 8px"]);
    expect(linesOf("sparkful", "button-primary")).toEqual(["Label: #ffffff", "Padding: 14px 28px", "56px, pill"]);
    expect(linesOf("surveycake", "button-primary")).toEqual(["Background: #3dba90", "Label: #ffffff", "corners 4px"]);
    expect(linesOf("mailchimp", "login-secondary", "ko")).toEqual([
      "글자색: #231e15",
      "여백: 12px 24px",
      "올렸을 때: 그림자 rgb(35, 30, 21) 0px 0px 0px 1px, rgb(35, 30, 21) 0px 4.875px 0px 0px, 변형 matrix(1, 0, 0, 1, 0, -4.875)",
      "눌렀을 때: 그림자 rgb(35, 30, 21) 0px 0px 0px 1px, rgb(35, 30, 21) 0px 3.25px 0px 0px, 변형 matrix(1, 0, 0, 1, 0, -1.625)",
      "43.5px, 알약 모양",
    ]);
    for (const id of ["richart", "emag"]) expect(page(id).told.length, id).toBeGreaterThan(0);
    // On record, but in a colour space this page does not draw: said as it is written.
    expect(linesOf("lovable", "header-primary-action")).toEqual(["Background: lab(0 0 0 / 0.88)", "Label: lab(98.2716 0 0)", "Padding: 6px 10px", "32px, corners 8px"]);
    // A background and no corners is still a button; a clear one under a gradient is not what a visitor sees.
    expect(linesOf("portone", "hero-cta")).toEqual(["Background: linear-gradient(180deg, #363a44 0%, #030712 100%)", "Label: #ffffff", "49.5px"]);
    expect(linesOf("dailymotion", "button-gradient")).toEqual(["Label: #0d0d0d", "Padding: 0px 16px", "Hovered: #f682f2", "Pressed: #fde1fc", "40px, corners 6px"]);
    expect(linesOf("emag", "search-button")).toContain("Line: #0082e6");
    // The brief's main button is the card's.
    expect(page("surveycake").told.map((p) => p.kind)).toEqual(["main", "secondary"]);
    let told = 0, colours = 0;
    for (const { md, page } of pages) for (const { button } of page.told) {
      told++;
      // Every value is in the file, and no state is said in the words of whoever wrote it down.
      for (const value of [button.fill, button.text, button.border]) if (value && value !== "transparent") expect(md, `${page.id} ${button.name}`).toContain(value.toLowerCase());
      for (const value of [button.radius, button.height, button.padding]) for (const n of value?.match(/[\d.]+/g) ?? []) if (value !== "9999px") expect(md, `${page.id} ${button.name}`).toContain(n);
      for (const { value } of toldLines(BRAND_PAGE_COPY[page.locale].parts, { kind: "button", button })) expect(value, `${page.id} ${button.name}`).not.toMatch(/->|::|undefined|NaN|;/);
      expect(page.parts.some((p) => p.sample.name === button.name), `${page.id} ${button.name}`).toBe(false);
      // A colour the file gives for it is on the card, however it is written.
      const { bg, fg } = (REGISTRY.find((r) => r.id === page.id)!.tokens?.components as Record<string, Record<string, unknown>> | undefined)?.[button.name] ?? {};
      for (const [recorded, shown] of [[bg, button.fill], [fg, button.text]]) if (/^(?:#[0-9a-f]{3,8}|[a-z]+\([^()]+\))$/i.test(String(recorded))) { colours++; expect(shown, `${page.id} ${button.name}`).toBe(recorded); }
    }
    expect(told).toBeGreaterThan(100);
    expect(colours).toBeGreaterThan(100);
  });

  it("shows both main buttons of a file that keeps two, each with what it is for", () => {
    const uses = (id: string, locale: "en" | "ko" = "en") => page(id, locale).parts.filter((p) => p.kind === "main").map((p) => p.use);
    expect(uses("karrot")).toEqual(["For connecting neighbours, such as chat, and core actions, such as posting", "For most screens"]);
    expect(uses("karrot", "ko")).toEqual(["채팅처럼 이웃을 잇는 행동, 글쓰기 같은 핵심 행동에", "대부분의 화면에"]);
    expect(uses("notion", "ko")).toEqual(["마케팅 화면", "문서 화면"]);
    for (const { page } of pages) { const mains = page.parts.filter((p) => p.kind === "main"); if (mains.length > 1) for (const p of mains) expect(p.use, `${page.id} ${page.locale}`).toBeTruthy(); }
    expect(page("karrot", "ko").parts.map((p) => [p.kind, p.sample.fill])).toEqual([["main", "#ff6600"], ["main", "#2a3038"], ["secondary", "transparent"], ["input", undefined]]);
  });

  it("says on a part's card which face its label is seen in, unless that is the large one", () => {
    const faces = (id: string, locale: "en" | "ko" = "en") => page(id, locale).parts.map((p) => partFaceLine(BRAND_PAGE_COPY[locale].parts, p.sample.family, page(id, locale).type?.lead?.live));
    expect(faces("qraft")).toContain("Helvetica Neue where the device has it, Noto Sans elsewhere");
    expect(faces("workday")).toContain("Set in Roboto");
    expect(faces("idus", "ko")).toContain("Apple 기기에서는 Apple SD Gothic Neo, 다른 기기에서는 Noto Sans KR 서체");
    for (const { page } of pages) {
      const large = page.type?.lead, t = BRAND_PAGE_COPY[page.locale];
      const seen = [...page.parts.map((p) => p.sample), ...(page.about?.points ?? []).flatMap((p) => (p.value.kind === "part" ? [p.value.sample] : []))];
      for (const { family, name } of seen) {
        const line = partFaceLine(t.parts, family, large?.live);
        for (const face of !family ? [] : family.device ? [family.device.name, family.device.instead] : family.css === large?.live?.css ? [] : family.needs.map((f) => f.replace(/ Variable$/, ""))) expect(line, `${page.id} ${name}`).toContain(face);
      }
      // A part drawn in a sentence of ours has no card to say it on.
      for (const p of page.about?.points ?? []) if (p.value.kind === "part") expect(partFaceLine(t.parts, p.value.sample.family, large?.live), page.id).toBeNull();
    }
  });

  it("claims no edition and no device face for the large specimen before its file has come", () => {
    let held = 0;
    for (const { page } of pages) {
      const { type } = page, t = BRAND_PAGE_COPY[page.locale].type;
      if (!type?.lead?.live || !(type.lead.edition || type.lead.live.device)) continue;
      held++;
      const before = faceLine(t, type.lead, type, false);
      expect(before.length, page.id).toBeLessThan(faceLine(t, type.lead, type).length);
      expect(before, page.id).not.toMatch(/Drawn here|show it here|cannot be drawn|그렸습니다|보입니다|그릴 수 없/);
    }
    expect(held).toBeGreaterThan(0);
  });

  it("says when a control's label is set in this site's own face", () => {
    const toss = pages.find(({ page }) => page.id === "toss" && page.locale === "ko")!.page.parts.map((p) => p.sample);
    expect(toss.every((s) => !s.family)).toBe(true);
    expect(ownLine(BRAND_PAGE_COPY.ko.parts, toss)).toMatch(/^서체.*이 사이트의 값으로 그렸습니다/);
  });

  it("links every site its values were read on, to a page one was read on, and no other site", () => {
    let more = 0;
    for (const { page } of pages) for (const { name, url } of page.source?.hosts ?? []) expect(new URL(url).hostname.replace(/^www\./, ""), page.id).toBe(name);
    for (const { page } of pages) more += Number((page.source?.more ?? 0) > 0);
    expect(more).toBeGreaterThan(0); // the sentence names three; the rest are counted
    // An address made up to test a site is not where anything was read.
    for (const { page } of pages) for (const { url } of page.source?.hosts ?? []) expect(url, page.id).not.toMatch(/does-not-exist/);
    for (const { page } of pages) {
      const detail = loadDetail(page.id)!, evidence = detail.referenceAst?.evidence;
      // What a reader sees on the page, as the claims in reference.json name it. The body size among the facts can be a step the list of sizes leaves out.
      const body = page.facts.find((f) => f.kind === "body"), scale = recordedOf(detail, page.locale).scale;
      const steps = [...(page.type?.rows ?? []).map((r) => r.name), ...(body ? scale.filter((s) => `${s.size}px` === body.size && !page.type?.rows.some((r) => r.name === s.name)).map((s) => s.name) : [])];
      const seen = [...page.strip.map((c) => `colors.${c.name}`), ...steps.map((name) => `typography.${name}`), ...[page.type?.lead, ...(page.type?.others ?? [])].flatMap((f) => f?.roles ?? []).map((role) => `typography.family.${role}`), ...(page.shape ? ["spacing", "rounded", "shadow"] : []), ...page.parts.map((p) => `components.${p.sample.name}`), ...page.told.map((p) => `components.${p.button.name}`)];
      // Where a claim says its value was read: the page it was measured on, or the document it was taken from.
      const at = new Set((evidence?.claims ?? []).filter((c) => seen.some((path) => `${c.claimPath}.`.startsWith(`tokens.${path}.`))).map((c) => (c.method.startsWith("computed-style") ? evidence!.surfaces.find((s) => s.id === c.surfaceId) : evidence!.sources.find((s) => s.id === c.sourceId))!.url));
      // In the order they were read: a site that is read again later does not lose its place.
      const all = [...(evidence?.surfaces ?? []), ...(evidence?.sources ?? [])].flatMap(({ url }) => (at.has(url) && !url.includes("/zz-") ? [{ name: new URL(url).hostname.replace(/^www\./, ""), url }] : [])), names = [...new Set(all.map((h) => h.name))];
      expect(page.source?.hosts ?? [], page.id).toEqual(names.slice(0, 3).map((name) => all.find((h) => h.name === name)));
      expect(page.source?.more ?? 0, page.id).toBe(Math.max(0, names.length - 3));
    }
    const named = (id: string) => { const { hosts, more } = pages.find(({ page }) => page.id === id && page.locale === "en")!.page.source!; return [...hosts.map((h) => h.name), more]; };
    expect(named("evaair")).toEqual(["evaair.com", 0]); // github.com is on file for the licence of a face
    expect(named("sktelecom")).toEqual(["sktelecom.com", 0]); // news.sktelecom.com is on file for the company's story
    expect(named("intuit")).toEqual(["design.intuit.com", 0]); // and not the host of the font file it loads
    expect(named("samsung")).toEqual(["samsung.com", "developer.samsung.com", 0]); // one value is from the document
    // A typeface the page names is a value too, with a site of its own.
    expect(named("pinkoi")).toEqual(["pinkoi.com", "jp.pinkoi.com", 0]);
    expect(named("socar")).toEqual(["socar.kr", "design.socar.kr", 0]);
    expect(named("naver")).toEqual(["naver.com", "search.naver.com", "navercorp.com", 2]);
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
