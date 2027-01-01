import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as route from "@/app/(ko)/ko/motion/page";
import sitemap from "@/app/sitemap";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import data from "@/data/motion-words.json";
import { MOTION_COPY, MOTION_PATH, RULE_COPY, WORD_COPY } from "./copy";
import { motionOf, track } from "./easing";
import { startPlayer, switchOff, type Player, type Said } from "./player";
import { ROWS } from "./rows";
import { breaks, OURS, pressedScale, valueOf, WORDS, type WordId } from "./values";

const page = renderToStaticMarkup(<route.default />);
const plain = (html: string) => html.replace(/<[^>]+>/g, "").replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");

describe("the rule under a word", () => {
  it("holds for every value under it, and a value of another word can break it", () => {
    for (const { id, limits, values } of WORDS) {
      for (const value of values) expect(breaks(limits, valueOf(value)), `${WORD_COPY[id].word}: ${value}`).toEqual([]);
      const others = WORDS.filter((w) => w.id !== id).flatMap((w) => w.values);
      expect(others.some((value) => breaks(limits, valueOf(value)).length), id).toBe(true);
      expect(plain(page)).toContain(RULE_COPY[id](limits));
    }
  });
});

describe("the values", () => {
  it("each names a company, a use, the page it was read on and the day; what we chose is kept apart", () => {
    for (const value of data.values) {
      expect(value, value.id).toMatchObject({ company: expect.stringMatching(/./), use: expect.stringMatching(/./), source: { kind: expect.stringMatching(/./), url: expect.stringMatching(/^https:\/\//) } });
      expect("ours" in value, value.id).toBe(false);
      const [y, m, d] = value.read.split("-").map(Number);
      expect(MOTION_COPY.notes[0]).toContain(`${y}년 ${m}월 ${d}일`);
    }
    const shown = new Set(WORDS.flatMap(({ values }) => values.flatMap((id) => [id, valueOf(id).then ?? id])));
    expect(data.values.map(({ id }) => id).sort()).toEqual([...shown].sort());
  });

  it("a press takes what the company's own table says", () => {
    // seed-design.io/foundations/feedback/scale
    for (const [width, height, scale] of [[32, 32, 0.938], [120, 48, 0.958], [343, 48, 0.977], [375, 60, 0.979], [22, 22, 0.917]])
      expect(pressedScale(valueOf("pressKarrot"), { width, height })).toBeCloseTo(scale, 3);
    expect(pressedScale(valueOf("pressTossDown"))).toBe(0.96);
  });
});

describe("the sentence to copy", () => {
  const own = (id: WordId, row: string) => ROWS[id].find((r) => r.id === row)!.say.split("\n");

  it("says in this order what is asked, what it is for at the company, its value, what we do with it, where it is from, and less motion", () => {
    expect(own("glide", "sheetKarrot")).toEqual([
      "바텀시트가 스르륵 올라오게 해 주세요.",
      "원래 쓰임: 당근 SEED Design에서 바텀시트가 올라올 때 쓰는 값입니다.",
      "값: 300ms, cubic-bezier(0.03, 0.4, 0.1, 1)",
      "이 예시의 동작(oh-my-design이 고름): 시트가 아래에서 130px 올라오고, 뒤 화면이 시트와 같은 시간과 곡선으로 34%까지 어두워집니다.",
      `출처: ${["components/bottom-sheet", "duration", "timing-function"].map((f) => `https://unpkg.com/@seed-design/rootage-artifacts@3.6.3/__generated__/${f}.json`).join(" , ")} (2027. 1. 1. 확인)`,
      "움직임 줄이기(권고): 이 설정을 켠 사람에게는 위치와 크기는 그대로 두고 불투명도만 0에서 1로 올려 주세요.",
    ]);
    for (const { id } of WORDS) for (const { id: value, say } of ROWS[id]) {
      const lines = say.split("\n");
      expect(lines.map((line) => line.split(":")[0]).slice(1), value).toEqual(["원래 쓰임", "값", ...(valueOf(value).shift ? [] : [id === "glide" ? "이 예시의 동작(oh-my-design이 고름)" : "이 예시의 동작"]), "출처", "움직임 줄이기(권고)"]);
      expect(say, value).not.toMatch(/undefined|NaN|null|흐리/);
      // ours is never in the company's line
      expect(lines[2], value).not.toContain("oh-my-design");
    }
  });

  it("carries the whole of a value that is more than a time and a curve", () => {
    expect(own("tap", "pressKarrot").slice(2, 4)).toEqual([
      "값: 150ms, cubic-bezier(0, 0, 0.15, 1). 누르면 (기준 - 2px) ÷ 기준 배로 작아집니다. 기준은 높이, 폭 ÷ 4, 24px 가운데 가장 큰 값입니다.",
      "이 예시의 동작: 120 × 48px 버튼이 0.958배까지 작아지고, 손을 떼면 같은 시간과 곡선으로 돌아옵니다(버튼 크기와 돌아오는 방식은 oh-my-design이 고른 값).",
    ]);
    expect(own("tap", "pressAdobe").slice(2, 4)).toEqual([
      "값: 150ms, cubic-bezier(0.45, 0, 0.4, 1). 누르면 2px 뒤로 물러납니다. 원근 거리(perspective)는 높이, 폭 ÷ 3, 24px 가운데 가장 큰 값입니다. 손을 떼면 같은 시간과 곡선으로 돌아옵니다.",
      "이 예시의 동작: 120 × 48px 버튼이 0.96배까지 작아졌다가 돌아옵니다(버튼 크기는 oh-my-design이 고른 값).",
    ]);
    expect(own("glide", "drawerUber")[3]).toMatch(/어두워집니다\. 뒤 화면의 시간과 곡선은 원래 쓰임에서도 시트와 같습니다\. 원래 함께 바뀌는 불투명도\(0 → 1\)는 뺐습니다\.$/);
    expect(own("tap", "pressTossDown")[2]).toBe("값: 누르면 0.96배, 스프링 stiffness 1000, damping 55, mass 1. 손을 떼면 1배, 스프링 stiffness 800, damping 55, mass 1");
    expect(own("pop", "tipToss")[2]).toBe("값: 크기 0 → 1.25배와 불투명도 0 → 1은 스프링 stiffness 800, damping 55, mass 1. 이어서 크기 1.25 → 1배는 스프링 stiffness 300, damping 15, mass 1");
    expect(own("pop", "snackGoogleSpring")[2]).toBe("값: 크기 0.8 → 1배는 스프링 stiffness 1400, damping ratio 0.9. 불투명도 0 → 1은 스프링 stiffness 3800, damping ratio 1");
    expect(own("dash", "flagAtlassianOut")[2]).toBe("값: 왼쪽으로 제 너비의 15%, 불투명도 1 → 0, 200ms, cubic-bezier(0.6, 0, 0.8, 0.6)");
    expect(own("spin", "spinKrds")[2]).toBe("값: 0도 → 359도, 900ms, linear, 쉬지 않고 되풀이");
    expect(own("roll", "staggerFluent")[2]).toBe("값: Stagger의 기본 간격 100ms, 항목마다 Slide의 기본값 200ms, cubic-bezier(0, 0, 0, 1)");
    // every file that holds a part of it
    for (const { id, values } of WORDS) for (const value of values) for (const v of [valueOf(value), ...(valueOf(value).then ? [valueOf(valueOf(value).then!)] : [])])
      for (const { url } of [v.source, ...(v.defined ?? [])]) expect(own(id, value).find((line) => line.startsWith("출처: ")), value).toContain(url);
    expect(own("melt", "fadeSmarthr")[4]).toMatch(/DialogOverlapCenter\.js , https:.*smarthr-ui\.css \(/);
    expect(own("tap", "pressAdobe")[4]).toMatch(/pressScale\.ts , https:.*spectrum-theme\.ts , https:.*Button\.tsx \(/);
  });
});

describe("the move itself", () => {
  it("a spring does what its equation says, step by step", () => {
    for (const [stiffness, damping] of [[300, 15], [800, 55], [1000, 70]]) {
      const { at, end } = motionOf({ spring: { stiffness, damping, mass: 1 } });
      let place = 0, speed = 0;
      const step = 1e-5;
      for (let s = 0, ms = 50; ms < end; ) {
        speed += (stiffness * (1 - place) - damping * speed) * step;
        place += speed * step;
        s += step;
        if (s * 1000 >= ms) { expect(at(ms), `${stiffness}/${damping} at ${ms}`).toBeCloseTo(place, 2); ms += 50; }
      }
    }
  });

  it("a leg takes over from where the one before it is", () => {
    const even = motionOf({ ms: 100, ease: "linear" });
    expect(track(50, 0, [[0, even, 1]])).toBeCloseTo(0.5, 3);
    expect(track(100, 0, [[0, even, 1], [50, even, 0]])).toBeCloseTo(0.25, 3);
  });
});

describe("what moves", () => {
  let waiting: ((now: number) => void)[] = [], now = 0, see: (entries: object[]) => void = () => {};
  const heard: Record<string, (event: object) => void> = {}, said: Partial<Said> = {}, tab = new Set<() => void>();
  let player: Player | undefined;

  beforeEach(() => {
    vi.stubGlobal("requestAnimationFrame", (f: (now: number) => void) => waiting.push(f));
    vi.stubGlobal("document", { addEventListener: (_: string, f: () => void) => tab.add(f), removeEventListener: (_: string, f: () => void) => tab.delete(f) });
    vi.stubGlobal("window", { matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) });
    vi.stubGlobal("IntersectionObserver", class { constructor(f: typeof see) { see = f; } observe() {} disconnect() {} });
  });
  afterEach(() => { player?.stop(); frame(0); vi.unstubAllGlobals(); });

  const frame = (ms: number) => { now += ms; const due = waiting; waiting = []; for (const f of due) f(now); };
  const pass = (ms: number) => { for (let left = ms; left > 0; left -= 10) frame(Math.min(left, 10)); };
  /** A word's panel with its pieces, on the screen and at the first moment of its first company. */
  function start(id: WordId) {
    const names = ["word", "thing", "dim", "letter", ...Array(2).fill("finger"), ...Array(3).fill("old"), ...Array(3).fill("next")] as string[];
    const pieces = names.map((name) => ({ name, style: { transform: "", opacity: "" } }));
    const root = {
      querySelectorAll: (q: string) => pieces.filter(({ name }) => q === "[data-part]" || q.includes(`"${name}"`)),
      addEventListener: (name: string, f: (event: object) => void) => { heard[name] = f; }, removeEventListener() {}, contains: () => false,
    } as unknown as HTMLElement;
    Object.assign(said, { turn: 0, moving: false, held: -1 });
    player = startPlayer(root, id, ROWS[id].map(({ play }) => play), OURS, (news) => Object.assign(said, news));
    see([{ isIntersecting: true, intersectionRatio: 0.5 }]);
    frame(0);
    const { style } = pieces[1];
    return {
      resting: () => pieces.every((piece) => !piece.style.transform && !piece.style.opacity),
      thing: () => {
        const [, x, unit, y] = style.transform.match(/translate3d\((-?[\d.]+)(px|em|%), (-?[\d.]+)/)!, scale = style.transform.match(/scale\(([\d.]+)/)![1], angle = style.transform.match(/rotate\((-?[\d.]+)/)![1];
        return { x: +x, unit, y: +y, scale: +scale, angle: +angle, seen: +style.opacity };
      },
    };
  }
  const rowOf = (id: WordId, value: string) => ROWS[id].findIndex((row) => row.id === value);

  it("the picture does with a company's value what the sentence says", () => {
    const { ms, dash, tap, button } = OURS;
    let seen = start("dash");
    player!.press(rowOf("dash", "flagAtlassianOut"));
    frame(0);
    pass(dash.start + 100);
    const half = motionOf(ROWS.dash[1].play.move).at(100);
    expect(seen.thing()).toMatchObject({ unit: "%", x: expect.closeTo(-15 * half, 2), seen: expect.closeTo(1 - half, 2) });
    pass(200);
    expect(seen.thing()).toMatchObject({ x: -15, seen: 0 });
    player!.stop();

    seen = start("pop");
    for (const [value, scale, fade] of [["snackGoogleSpring", [0.8, 1], { stiffness: 3800, dampingRatio: 1 }], ["tipToss", [0, 1.25], { stiffness: 800, damping: 55, mass: 1 }]] as const) {
      player!.press(rowOf("pop", value));
      frame(0);
      pass(ms.start + 50);
      const { play } = ROWS.pop[rowOf("pop", value)];
      expect(seen.thing().scale, value).toBeCloseTo(scale[0] + (scale[1] - scale[0]) * motionOf(play.move).at(50), 2);
      expect(seen.thing().seen, value).toBeCloseTo(motionOf({ spring: fade }).at(50), 2);
    }
    player!.stop();

    seen = start("spin");
    player!.press(rowOf("spin", "spinKrds"));
    frame(0);
    pass(890);
    expect(seen.thing().angle).toBeCloseTo((359 * 890) / 900, 1);
    player!.stop();

    seen = start("tap");
    for (const [value, scale] of [["pressKarrot", 46 / 48], ["pressAdobe", 48 / 50], ["pressTossDown", 0.96]] as const) {
      player!.press(rowOf("tap", value));
      frame(0);
      pass(tap.release - 10);
      expect(seen.thing().scale, value).toBeCloseTo(scale, 3);
    }
    // and the button that is drawn is the one the scale is worked out for
    expect(page).toContain(`--w:${button.width};--h:${button.height}`);
  });

  it("one button stops a word where it rests; a company pressed meanwhile moves once; pressed again, they go on", () => {
    const seen = start("melt");
    pass(300);
    expect([said.moving, seen.resting()]).toEqual([true, false]);
    switchOff.flip();
    pass(300);
    expect([said.moving, seen.resting(), waiting.length]).toEqual([false, true, 0]);
    player!.press(1);
    pass(300);
    expect([said, seen.resting()]).toEqual([{ moving: true, held: 1, turn: 1 }, false]);
    pass(4000);
    expect([said.moving, seen.resting(), waiting.length]).toEqual([false, true, 0]);
    // the same company again lets it go, and still moves once
    player!.press(1);
    pass(300);
    expect([said, seen.resting()]).toEqual([{ moving: true, held: -1, turn: 1 }, false]);
    pass(4000);
    expect([said.moving, seen.resting(), waiting.length, tab.size]).toEqual([false, true, 0, 0]);
    switchOff.flip();
    pass(300);
    expect([said.moving, seen.resting(), said.turn]).toEqual([true, false, 1]);
    pass(4000);
    expect(said.turn).not.toBe(1);
  });

  it("what is copied stays while the keyboard is in the panel, and the companies take turns again after it", () => {
    start("glide");
    pass(1000);
    heard.focusin({ target: { matches: () => true } });
    pass(6000);
    expect(said.turn).toBe(0);
    heard.focusout({ relatedTarget: null });
    pass(1800);
    expect(said.turn).toBe(1);
    // a press of the mouse is no such thing
    heard.focusin({ target: { matches: () => false } });
    pass(1800);
    expect(said.turn).toBe(2);
  });

  it("a hidden tab's time is not counted, not even a part of it", () => {
    start("glide");
    const length = 1750; // the first company's turn
    pass(length - 50);
    for (const hides of [true, false]) { for (const f of tab) f(); if (hides) now += 60_000; }
    frame(10);
    expect(said.turn).toBe(0);
    pass(40);
    expect(said.turn).toBe(0);
    pass(10);
    expect(said.turn).toBe(1);
    player!.stop();
    expect(tab.size).toBe(0);
  });
});

describe("the page", () => {
  it("is there to read without scripts: one heading, eight words with their companies, and a link to every source", () => {
    expect(page.match(/<h1[ >]/g)).toHaveLength(1);
    for (const { id, values } of WORDS) {
      for (const { say } of ROWS[id]) expect(page).toContain(`<noscript><p class="mo-plain">${say.replaceAll("&", "&amp;")}</p></noscript>`);
      expect(page).toContain(`href="#${id}"`);
      expect(page).toContain(`id="${id}"`);
      for (const value of values) expect(page).toContain(`href="${valueOf(value).source.url}"`);
    }
    const companies = WORDS.flatMap((w) => w.values).length;
    expect(page.match(/aria-pressed="false"/g)).toHaveLength(companies);
    // where a press would do nothing the name is text: the button goes, and with it its place among the tab stops
    expect(page.match(/<noscript><div class="mo-row"><b>/g)).toHaveLength(companies);
    expect(readFileSync(new URL("./motion.css", import.meta.url), "utf8")).toMatch(/@media \(scripting:none\)\{[^}]*button\.mo-row[^}]*\{display:none\}\}/);
    // The button that stops them all says what it does next, and has no pressed state to contradict that.
    expect(page).toContain(`<button type="button" class="kit-pill mo-stop"><span aria-live="polite">${MOTION_COPY.stop}</span></button>`);
  });

  it("is static, and says nothing of whether we tried it", () => {
    expect(route.default.length).toBe(0);
    expect(Object.keys(route).sort()).toEqual(["default", "metadata"]);
    expect(plain(page.split("<main")[1].split("</main>")[0])).not.toMatch(/시험|테스트|부품|검증/);
  });

  it("is one line in the Korean footer, and in no other language's", () => {
    const footer = (locale: "en" | "ko" | "ja") => renderToStaticMarkup(<SiteFooterA locale={locale} current={locale} />);
    expect(footer("ko").split(`href="${MOTION_PATH}"`)).toHaveLength(2);
    for (const locale of ["en", "ja"] as const) expect(footer(locale)).not.toContain(MOTION_PATH);
  });

  it("is in the sitemap in Korean only, with its own picture", () => {
    const listed = sitemap().filter(({ url }) => url.endsWith(MOTION_PATH));
    expect(listed).toHaveLength(1);
    expect(listed[0]).not.toHaveProperty("alternates");
    expect(route.metadata.alternates).toEqual({ canonical: MOTION_PATH });
    expect(route.metadata.openGraph).toMatchObject({ locale: "ko_KR", images: [{ url: expect.stringContaining("/og/motion-ko.jpg") }] });
  });
});
