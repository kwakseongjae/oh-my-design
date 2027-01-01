import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as route from "@/app/(ko)/ko/motion/page";
import sitemap from "@/app/sitemap";
import data from "@/data/motion-words.json";
import { MOTION_COPY, MOTION_PATH, RULE_COPY, WORD_COPY } from "./copy";
import { motionOf, track } from "./easing";
import { startPlayer, switchOff, type Said } from "./player";
import { ROWS } from "./rows";
import { STOP_COPY } from "./stop-all";
import { breaks, OURS, pressedScale, valueOf, WORDS } from "./values";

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
  it("asks in the page's words and carries the value, where it is from and the day", () => {
    const own = (id: keyof typeof ROWS, row: string) => ROWS[id].find((r) => r.id === row)!.say.split("\n");
    expect(own("glide", "sheetKarrot")).toEqual([
      "바텀시트가 스르륵 올라오게 해 주세요.",
      "300ms, cubic-bezier(0.03, 0.4, 0.1, 1)",
      "공개한 곳: 당근 SEED Design, https://unpkg.com/@seed-design/rootage-artifacts@3.6.3/__generated__/components/bottom-sheet.json (2027. 1. 1. 확인)",
      "움직임 줄이기를 켠 사람에게는 움직이지 않고 흐리게만 나타나게 해 주세요.",
    ]);
    // A press that depends on the size says how, and not only what one size comes to.
    expect(own("tap", "pressKarrot").slice(1, 3)).toEqual(["150ms, cubic-bezier(0, 0, 0.15, 1)", "크기는 (기준 - 2px) ÷ 기준 배로 줄여 주세요. 기준은 높이, 폭 ÷ 4, 24px 가운데 가장 큰 값입니다. 120 × 48px 버튼이면 0.958배입니다."]);
    expect(own("tap", "pressAdobe")[2]).toBe("원근 거리를 높이, 폭 ÷ 3, 24px 가운데 가장 큰 값으로 두고 2px 뒤로 밀어 주세요. 120 × 48px 버튼이면 0.96배입니다.");
    expect(own("tap", "pressTossDown")[1]).toBe("stiffness 1000, damping 55, mass 1, 0.96배로 작아지게, 손을 떼면 stiffness 800, damping 55, mass 1");
    expect(own("pop", "tipToss")[1]).toBe("stiffness 800, damping 55, mass 1, 0에서 1.25배까지 커진 다음 제 크기로 (stiffness 300, damping 15, mass 1)");
    expect(own("roll", "cycleIn")[1]).toBe("400ms, cubic-bezier(0.65, 0, 0.35, 1), 글자 사이 간격 110ms(저희가 고른 값)");
    expect(own("roll", "staggerFluent")[1]).toBe("간격 100ms, 하나는 200ms, cubic-bezier(0, 0, 0, 1)");
    for (const { id } of WORDS) for (const { say } of ROWS[id]) expect(say).not.toMatch(/undefined|NaN|null/);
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

describe("the button that stops them all", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("stops a word where it rests; a company pressed meanwhile moves once; pressed again, they go on", () => {
    let waiting: ((now: number) => void)[] = [], now = 0, see: (entries: object[]) => void = () => {};
    vi.stubGlobal("requestAnimationFrame", (f: (now: number) => void) => waiting.push(f));
    vi.stubGlobal("window", { matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) });
    vi.stubGlobal("IntersectionObserver", class { constructor(f: typeof see) { see = f; } observe() {} disconnect() {} });
    const pass = (ms: number) => { for (const until = now + ms; now < until; ) { now += 16; const due = waiting; waiting = []; for (const f of due) f(now); } };
    const pieces = ["word", "thing"].map((name) => ({ name, style: { transform: "", opacity: "" } }));
    const root = { querySelectorAll: (q: string) => pieces.filter(({ name }) => q === "[data-part]" || q.includes(`"${name}"`)) } as unknown as HTMLElement;
    const resting = () => pieces.every(({ style }) => !style.transform && !style.opacity);
    const said: Partial<Said> = {};

    const player = startPlayer(root, "melt", ROWS.melt.map(({ play }) => play), OURS, (news) => Object.assign(said, news));
    see([{ isIntersecting: true, intersectionRatio: 0.5 }]);
    pass(300);
    expect([said.moving, resting()]).toEqual([true, false]);

    switchOff.flip();
    pass(300);
    expect([said.moving, resting(), waiting.length]).toEqual([false, true, 0]);

    player.press(1);
    pass(300);
    expect([said, resting()]).toEqual([{ moving: true, held: 1, turn: 1 }, false]);
    pass(4000);
    expect([said.moving, resting(), waiting.length]).toEqual([false, true, 0]);

    switchOff.flip();
    pass(300);
    expect([said.moving, resting()]).toEqual([true, false]);
    player.stop();
    pass(32);
    expect(waiting).toHaveLength(0);
  });
});

describe("the page", () => {
  it("is there to read without scripts: one heading, eight words with their companies, and a link to every source", () => {
    expect(page.match(/<h1[ >]/g)).toHaveLength(1);
    for (const { id, values } of WORDS) {
      expect(page).toContain(`href="#${id}"`);
      expect(page).toContain(`id="${id}"`);
      for (const value of values) expect(page).toContain(`href="${valueOf(value).source.url}"`);
    }
    // and the button that stops them all
    expect(page.match(/aria-pressed="false"/g)).toHaveLength(WORDS.flatMap((w) => w.values).length + 1);
    expect(page).toMatch(new RegExp(`aria-pressed="false">${STOP_COPY.stop}</button>`));
  });

  it("is static, and says nothing of whether we tried it", () => {
    expect(route.default.length).toBe(0);
    expect(Object.keys(route).sort()).toEqual(["default", "metadata"]);
    expect(plain(page.split("<main")[1].split("</main>")[0])).not.toMatch(/시험|테스트|부품|검증/);
  });

  it("is in the sitemap in Korean only, with its own picture", () => {
    const listed = sitemap().filter(({ url }) => url.endsWith(MOTION_PATH));
    expect(listed).toHaveLength(1);
    expect(listed[0]).not.toHaveProperty("alternates");
    expect(route.metadata.alternates).toEqual({ canonical: MOTION_PATH });
    expect(route.metadata.openGraph).toMatchObject({ locale: "ko_KR", images: [{ url: expect.stringContaining("/og/motion-ko.jpg") }] });
  });
});
