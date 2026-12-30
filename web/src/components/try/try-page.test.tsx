import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import * as sheetRoute from "@/app/(ko)/ko/try/print/page";
import * as tryRoute from "@/app/(ko)/ko/try/page";
import sitemap from "@/app/sitemap";
import { ConnectPage } from "@/components/connect/connect-page";
import { AGENT_MARKS } from "@/data/agent-marks";
import runs from "@/data/try-runs.json";
import { REFERENCE_COUNT } from "@/lib/catalog-count";
import { SHEET_COPY, SHEET_PATH, TRY_COPY, TRY_PATH } from "./copy";
import { SHOPS } from "./runs";
import { ShopChooser } from "./shop-chooser";

const page = renderToStaticMarkup(<tryRoute.default />);
const sheet = renderToStaticMarkup(<sheetRoute.default />);
const plain = (html: string) => html.replace(/<br\/?>/g, "\n").replace(/<[^>]+>/g, "").replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
const copied = (html: string) => [...html.matchAll(/data-copy="([^"]*)"/g)].map(([, text]) => plain(text));
const all = [...runs.shops, ...runs.others];
const onDisk = (address: string) => join(process.cwd(), "public", address);

describe("what is copied is what was sent", () => {
  it("every copy button holds a recorded sentence, whole", () => {
    expect(copied(page)).toEqual([runs.shops[0], ...runs.others].map((r) => r.sentence));
    for (const shop of SHOPS) {
      const html = renderToStaticMarkup(<ShopChooser shops={[{ ...shop, picture: "", small: "", alt: "" }]} label="" names="" copy={{ copy: "", copied: "", failed: "" }} />);
      expect(copied(html), shop.id).toEqual([shop.sentence]);
      // and what is read on the card is the same text
      const read = plain(html.split("</small>")[1].split("<button")[0]);
      expect(read, shop.id).toBe(shop.sentence.replaceAll("\n\n", ""));
    }
  });

  it("the eight requests differ in the company's name alone", () => {
    expect(runs.shops).toHaveLength(8);
    const said = new Set(runs.shops.map(({ name, sentence }) => { expect(sentence.startsWith(`${name} 느낌으로 `), name).toBe(true); return sentence.slice(name.length); }));
    expect(said.size).toBe(1);
  });

  it("a card that shows a part of its sentence shows it word for word, and says that there is more", () => {
    for (const item of TRY_COPY.others.items) {
      const { sentence } = runs.others.find((r) => r.id === item.id)!;
      if (!("shown" in item)) { expect(plain(page)).toContain(sentence); continue; }
      for (const part of item.shown) expect(sentence).toContain(part);
      expect(item.note).toContain("복사하면 전체가 들어갑니다");
    }
  });

  it("the sheet prints recorded sentences too", () => {
    for (const id of ["baemin", "phone", "poster"]) expect(plain(sheet)).toContain(all.find((r) => r.id === id)!.sentence);
  });

  it("the example that nobody sent has no button", () => expect(copied(page).join()).not.toContain("미용실"));

  it("the page names every agent that made something, and the day", () => {
    for (const { agent, on } of all) {
      const [y, m, d] = on.split("-").map(Number);
      expect(TRY_COPY.made).toContain(AGENT_MARKS[agent as keyof typeof AGENT_MARKS].name.ko);
      expect(TRY_COPY.made).toContain(`${y}년 ${m}월 ${d}일`);
    }
    expect(page.split(TRY_COPY.made)).toHaveLength(2);
  });
});

describe("the pictures", () => {
  it("are all there and light, the shops' at 390 by 844, twice the size", async () => {
    const chooser = SHOPS.flatMap(({ id }) => [`/try/${id}.webp`, `/try/${id}-small.webp`]);
    const shown = [...(page + sheet).matchAll(/\/try\/[a-z0-9-]+\.webp/g)].map(([address]) => address);
    for (const address of new Set([...chooser, ...shown])) {
      expect(existsSync(onDisk(address)), address).toBe(true);
      expect(statSync(onDisk(address)).size, address).toBeLessThan(120 * 1024);
    }
    for (const { id } of SHOPS) expect(await sharp(readFileSync(onDisk(`/try/${id}.webp`))).metadata(), id).toMatchObject({ width: 780, height: 1688 });
  });
});

describe("the page", () => {
  it("is there to read without scripts: one heading, the first request, eight names to pick with one picked", () => {
    expect(page.match(/<h1[ >]/g)).toHaveLength(1);
    expect(page.match(/role="radio"/g)).toHaveLength(8);
    expect(page.match(/aria-checked="true"/g)).toHaveLength(1);
    expect(page).toContain('src="/try/baemin.webp"');
  });

  it("is static, and so is its sheet", () => {
    for (const route of [tryRoute, sheetRoute]) {
      expect(route.default.length).toBe(0);
      expect(Object.keys(route).sort()).toEqual(["default", "metadata"]);
    }
  });

  it("says no word of ours", () => {
    for (const html of [page.split("<main")[1].split("</main>")[0], sheet]) expect(plain(html)).not.toMatch(/토큰|MCP|컴포넌트|레퍼런스/);
  });

  it("is in the sitemap in Korean only, with its own picture; the sheet is left out of both", () => {
    const listed = sitemap().filter(({ url }) => url.includes(TRY_PATH));
    expect(listed.map(({ url }) => url)).toEqual([`https://oh-my-design.kr${TRY_PATH}`]);
    expect(listed[0]).not.toHaveProperty("alternates");
    expect(tryRoute.metadata.alternates).toEqual({ canonical: TRY_PATH });
    expect(tryRoute.metadata.openGraph).toMatchObject({ locale: "ko_KR", images: [{ url: expect.stringContaining("/og/try-ko.jpg") }] });
    expect(sheetRoute.metadata).toMatchObject({ alternates: { canonical: SHEET_PATH }, robots: { index: false } });
  });

  it("is reached from the Korean connect page, and leads to it and to the sheet", () => {
    expect(renderToStaticMarkup(<ConnectPage locale="ko" />)).toContain(`href="${TRY_PATH}"`);
    expect(renderToStaticMarkup(<ConnectPage locale="en" />)).not.toContain(TRY_PATH);
    expect(page).toContain(`href="${SHEET_PATH}"`);
    expect(page).toContain('href="/ko/connect"');
  });

  it("the sheet counts the companies as the site does", () => expect(plain(sheet)).toContain(SHEET_COPY.foot(REFERENCE_COUNT)));
});
