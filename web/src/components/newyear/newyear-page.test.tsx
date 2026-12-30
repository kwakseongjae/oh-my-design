import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import Page, { generateMetadata } from "@/app/(ko)/2027/page";
import NoticePage, { generateMetadata as noticeMetadata } from "@/app/(ko)/2027/notice/page";
import PrivacyPage from "@/app/(en)/privacy/page";
import PrivacyKoPage from "@/app/(en)/privacy/ko/page";
import sitemap from "@/app/sitemap";
import { CONTACT_EMAIL } from "@/components/brand-a/copy/r11-chrome";
import { LOOKS, LOOK_NAMES, type Look } from "@/lib/newyear/looks";
import { START } from "@/lib/newyear/words";
import { ADDRESS, NEWYEAR_PATH, troubleWords } from "./copy";
import type { Consent } from "@/lib/newyear/ask";
import { First } from "./first";
import { PhotoStep } from "./photo-step";
import { PosterStep } from "./poster-step";
import { TroubleStep } from "./trouble-step";
import { WordsForm } from "./words-form";

const nothing = () => {};
const textOf = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");
const open = () => { vi.stubEnv("NEWYEAR_OPEN", "1"); vi.stubEnv("OMD_OPENAI_API_KEY", "test"); };
afterEach(() => vi.unstubAllEnvs());
const privacy = () => [<PrivacyPage key="en" />, <PrivacyKoPage key="ko" />].map((page) => textOf(renderToStaticMarkup(page)));
/** The numbers of the Korean page's sections, in the order they stand. */
const numbers = (text: string) => [...text.matchAll(/제(\d+)조 \(/g)].map(([, n]) => Number(n));

describe("while the event is closed", () => {
  beforeEach(() => { vi.stubEnv("NEWYEAR_OPEN", ""); vi.stubEnv("OMD_OPENAI_API_KEY", "test"); });
  it("neither address is there, and neither says what is coming", () => {
    expect(() => Page()).toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    expect(() => NoticePage()).toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    expect([generateMetadata(), noticeMetadata()]).toEqual([{}, {}]);
  });
  it("the privacy pages do not speak of it", () => {
    const [en, ko] = privacy();
    for (const text of [en, ko]) expect(text).not.toMatch(/OpenAI|New Year|새해/);
    expect([en.includes("Last updated: December 28, 2026"), ko.includes("시행일자: 2026년 12월 28일")]).toEqual([true, true]);
    expect(numbers(ko)).toEqual(Array.from({ length: 13 }, (_, i) => i + 1));
  });
  it("the sitemap does not know it", () => expect(sitemap().some(({ url }) => url.includes("/2027"))).toBe(false));
});

describe("while it is open", () => {
  beforeEach(open);
  it("the sitemap has the page, not the notice", () => expect(sitemap().filter(({ url }) => url.includes("/2027")).map(({ url }) => url)).toEqual([ADDRESS]));
  it("the privacy pages say what is sent where, and name OpenAI among those who get something", () => {
    const [en, ko] = privacy();
    expect(numbers(ko)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
    for (const said of [
      "제13조 ( 새해 포스터 행사 ) 새해 포스터 행사는 1월 8일 오전 9시까지 열립니다. AI로 그리는 느낌을 고르고 두 가지에 동의하시면, 고르신 사진 한 장을 포스터를 그리려고 미국의 OpenAI에 보냅니다. 저희는 사진과 포스터를 저장하지 않습니다. OpenAI는 나쁜 쓰임을 막으려고 최대 30일 보관할 수 있고, 법에 따라 더 오래 보관할 수도 있습니다. 배민 느낌은 사진을 보내지 않습니다.",
      "OpenAI — 새해 포스터 그리기", "이전받는 자(수탁자): OpenAI", "이전 항목: 고르신 사진 한 장", "시행일자: 2026년 12월 31일",
    ]) expect(ko.replace(/제(\d+)조 \((.+?)\)/g, "제$1조 ( $2 )").replace(/ +/g, " ")).toContain(said);
    for (const said of ["The New Year poster event is open until 9:00 a.m. on January 8, Korean time.", "The Baemin look does not send your photo.", "we also use OpenAI , in the United States", "Last updated: December 31, 2026"]) expect(en).toContain(said);
  });
  it("it has its own title and picture, and the notice is shared under its own title", async () => {
    const { title, openGraph, alternates } = generateMetadata();
    expect(title).toContain("새해 포스터");
    expect(alternates?.canonical).toBe(NEWYEAR_PATH);
    expect(openGraph).toMatchObject({ title, locale: "ko_KR", images: [{ url: "/newyear/og.jpg?v=1", width: 1200, height: 630 }] });
    expect(await sharp("public/newyear/og.jpg").metadata()).toMatchObject({ width: 1200, height: 630 });
    expect(noticeMetadata()).toMatchObject({ alternates: { canonical: "/2027/notice" }, openGraph: { title: expect.stringContaining("사진을 보내기 전에"), url: "/2027/notice" }, robots: { index: false } });
  });
  it("the first screen has one heading, the twelve looks as buttons, and says whose event it is not", () => {
    const html = renderToStaticMarkup(<Page />);
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    for (const look of LOOKS) expect(html).toContain(`<b>${LOOK_NAMES[look].name}</b>`);
    expect(textOf(html)).toContain("무료, 로그인 없음. 회사들과 제휴한 행사가 아니에요.");
  });
  it("the notice has the owner's words, and the address of the contact page", () => {
    const text = textOf(renderToStaticMarkup(<NoticePage />));
    for (const said of [
      "사진을 보내기 전에 읽어 주세요",
      "보내는 것 고르신 사진 한 장과 느낌. 인사말과 이름은 보내지 않아요.",
      "쓰는 까닭 포스터 그림을 그리려고 보내요.",
      "받는 곳 OpenAI(미국)로 가요.",
      "보내는 때 “포스터 만들기”를 누를 때 암호화된 연결로 보내요. 그림을 받지 못해 “다시 해 보기”를 누르면 사진을 한 번 더 보내요.",
      "보관 저희는 사진도 포스터도 저장하지 않아요. OpenAI는 나쁜 쓰임을 막으려고 보낸 내용을 최대 30일 보관할 수 있어요. 법에 따라 더 오래 보관할 수도 있어요. 학습에는 쓰지 않아요.",
      "원하지 않으면 동의하지 않아도 돼요. ‘배민 느낌’은 사진을 보내지 않고 휴대폰 안에서 만들어요.",
      "쓸 수 있는 사람 만 19세 이상이에요.",
      "브라우저에 남는 것 하루 세 장까지 세려고, 페이지를 열 때 임의의 번호 하나를 넣어 두고 아침 9시에 지워요.",
      CONTACT_EMAIL,
    ]) expect(text).toContain(said);
  });
});

describe("the consents", () => {
  const photo = { canvas: { width: 4, height: 3 } as HTMLCanvasElement, jpeg: new Blob() };
  const step = (look: Look, consent: Consent, over = false, left = false) => renderToStaticMarkup(
    <PhotoStep photo={photo} opening={false} over={over} left={left} look={look} consent={consent} notice={null} onLook={nothing} onConsent={nothing} onChange={nothing} onMake={nothing} />,
  );
  const ready = (html: string) => html.includes('aria-disabled="false"');
  it("are two, in the approved words, and both are needed", () => {
    const html = step("toss", { people: false, abroad: false });
    expect(html.match(/type="checkbox"/g)).toHaveLength(2);
    expect(html).not.toContain('checked=""');
    expect(html).toContain("저와 사진 속 모두가 만 19세 이상이고, 모두 동의했어요.");
    expect(html).toContain("사진을 AI로 그리려고 미국의 OpenAI로 보내요. 저희는 남기지 않고, OpenAI는 최대 30일, 법에 따라 더 오래 보관할 수 있어요.");
    expect(html).toContain('href="/2027/notice"');
    expect([[false, false], [true, false], [false, true], [true, true]].map(([people, abroad]) => ready(step("toss", { people, abroad })))).toEqual([false, false, false, true]);
  });
  it.each(LOOKS)("%s asks for them only if the photo is sent", (look) => {
    const html = step(look, { people: false, abroad: false });
    expect(html.includes('type="checkbox"')).toBe(look !== "baemin");
    expect(ready(html)).toBe(look === "baemin");
  });
  it("배민 promises that the photo stays on the phone only while none has left it", () => {
    const [before, after] = [false, true].map((left) => textOf(step("baemin", { people: true, abroad: true }, false, left)));
    expect(before).toContain("사진이 휴대폰 밖으로 나가지 않아요");
    expect(after).not.toContain("밖으로 나가지");
    for (const text of [before, after]) expect(text).toContain("배민 느낌은 AI 없이 이 화면에서 바로 만들어요.");
  });
  it("once the event is over no screen offers a look that needs them", () => {
    const browser = { app: null, system: "ios" } as const, looks = (html: string) => new Set([...html.matchAll(/\/newyear\/([a-z]+)(?:-small)?\.webp/g)].map(([, look]) => look));
    const poster = (look: Look) => renderToStaticMarkup(<PosterStep poster={{ look, picture: {} as HTMLCanvasElement }} slow={false} over typed={START} onTyped={nothing} browser={browser} swatches={[]} count={600} onMore={nothing} />);
    expect(looks(renderToStaticMarkup(<First opening={false} over browser={browser} onBegin={nothing} />))).toEqual(new Set(["baemin"]));
    expect(looks(step("baemin", { people: false, abroad: false }, true))).toEqual(new Set(["baemin"]));
    expect(looks(poster("toss"))).toEqual(new Set(["baemin"]));
    expect(poster("baemin")).not.toContain("같은 사진으로 하나 더");
  });
});

describe("the words are asked for", () => {
  it("by every look, and what only some print by those alone", () => {
    const form = (look: Look, done = true) => renderToStaticMarkup(<WordsForm look={look} typed={START} onTyped={nothing} done={done} together={done} label="" />);
    const fields = (look: Look) => (form(look).match(/<input/g) ?? []).length;
    expect(LOOKS.map((look) => [look, fields(look), form(look).includes('role="switch"')])).toEqual([
      ["sunrise", 0, false], ["gukbap", 0, false], ["anime", 0, false], ["cartoon", 0, false], ["momtalk", 0, false], ["card", 1, true],
      ["toss", 1, true], ["karrot", 0, true], ["line", 1, true], ["apple", 0, false], ["linear", 3, true], ["baemin", 0, true],
    ]);
  });
});

describe("when there is no picture", () => {
  const nine = "2027-01-01T00:00:00.000Z";
  it("the hour it opens again is said as today's or tomorrow's in Seoul", () => {
    expect(troubleWords({ code: "day_full", opensAt: nine }, new Date("2026-12-31T14:59:00Z")).text).toContain("내일 아침 9시");
    expect(troubleWords({ code: "day_full", opensAt: nine }, new Date("2026-12-31T15:01:00Z")).text).toContain("오늘 아침 9시");
  });
  it("on the last day it does not say that it opens again", () => {
    const { text, actions } = troubleWords({ code: "day_full", opensAt: "2027-01-08T00:00:00.000Z" }, new Date("2027-01-07T12:00:00Z"));
    expect(text).not.toContain("다시 열려요");
    expect(text).toContain("AI로 그리는 느낌은 1월 8일 아침 9시까지예요.");
    expect(actions.map(({ label }) => label)).toEqual(["배민 느낌으로 만들기", "처음으로"]);
  });
  it("it says whether one of the three is gone, or that nobody knows", () => {
    for (const code of ["refused", "busy", "timeout", "crowded", "other"] as const) {
      const said = [false, true, undefined].map((counted) => troubleWords({ code, counted }).text);
      expect(said.map((text) => ["넣지 않았어요", "들어가요", "빠졌을 수 있어요"].filter((words) => text.includes(words)))).toEqual([["넣지 않았어요"], ["들어가요"], ["빠졌을 수 있어요"]]);
    }
  });
  it("a photo that did not open offers another one, and no retry with the one before", () => {
    for (const code of ["unopened", "not_picture", "too_small", "too_large"] as const) expect(troubleWords({ code }).actions.map(({ act }) => act)).toEqual(["photo"]);
  });
  it.each(["refused", "busy", "timeout", "crowded", "day_full", "device_full", "event_full", "over", "closed", "bot", "lost", "unloaded", "unopened", "undrawn", "not_picture", "too_small", "too_large", "other"] as const)("%s: there is a way on", (code) => {
    const html = renderToStaticMarkup(<TroubleStep trouble={{ code }} photo={null} opening={false} onAct={nothing} />);
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html).toMatch(/<button(?![^>]*disabled)/);
  });
  it("a short wait is counted down on the button", () => {
    expect(renderToStaticMarkup(<TroubleStep trouble={{ code: "crowded", wait: 12 }} photo={null} opening={false} onAct={nothing} />)).toMatch(/disabled="">12초 뒤에/);
  });
});
