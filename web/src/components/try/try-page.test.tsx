import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import * as sheetRoute from "@/app/(ko)/ko/try/print/page";
import * as tryRoute from "@/app/(ko)/ko/try/page";
import sitemap from "@/app/sitemap";
import { ConnectPage } from "@/components/connect/connect-page";
import runs from "@/data/try-runs.json";
import { REFERENCE_COUNT } from "@/lib/catalog-count";
import { PDF_PATH, SHEET_COPY, SHEET_PATH, TRY_COPY, TRY_PATH } from "./copy";
import { linesOf, previewOf, SHOPS, type Shop } from "./runs";
import { ShopChooser } from "./shop-chooser";

const page = renderToStaticMarkup(<tryRoute.default />);
const sheet = renderToStaticMarkup(<sheetRoute.default />);
const plain = (html: string) =>
  html
    .replace(/<br\/?>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&");
const copied = (html: string) => [...html.matchAll(/data-copy="([^"]*)"/g)].map(([, text]) => plain(text));
const marksIn = (html: string) => [...html.matchAll(/<mark>([\s\S]*?)<\/mark>/g)].map(([, text]) => plain(text));
const active = [...runs.shops.flatMap(({ photo, page }) => [photo, page]), ...runs.others];
const archived = [...runs.bungeoppang, ...runs.archive];
const onDisk = (address: string) => join(process.cwd(), "public", address);

describe("what is copied is what was sent", () => {
  const steps = (shop: Shop) => [shop.photo, shop.page];
  const shown = (shop: Shop) => {
    const step = (of: "photo" | "page") => ({ ...shop[of], ...linesOf(shop[of]), picture: "", alt: "" });
    const words = { title: "", copy: "", after: "" };
    return renderToStaticMarkup(
      <ShopChooser
        shops={[{ ...shop, small: "", photo: { ...step("photo"), size: shop.photo.size }, page: step("page") }]}
        steps={{ photo: words, page: words }}
        hint={TRY_COPY.shops.hint}
        names=""
        said={{ copied: "", failed: "" }}
      />,
    );
  };

  it("every copy button holds a recorded sentence, character for character: the photo's, then the page's", () => {
    expect(copied(page)).toEqual([...steps(SHOPS[0]), ...runs.others].map((r) => r.sentence));
    for (const shop of SHOPS) expect(copied(shown(shop)), shop.id).toEqual(steps(shop).map((r) => r.sentence));
  });

  it("marks only wrap words of the recorded sentence, every line of it is shown, and nothing to swap is in the grey part", () => {
    for (const shop of SHOPS) {
      const bodies = shown(shop).split('class="try-s"').slice(1).map((html) => html.split("<button")[0]);
      steps(shop).forEach(({ sentence, marks }, i) => {
        expect(marksIn(bodies[i]), shop.id).toEqual(marks);
        for (const line of sentence.split("\n").filter(Boolean)) expect(plain(bodies[i]), `${shop.id}: ${line}`).toContain(line);
        expect(marksIn(bodies[i].split('class="try-same"')[1]), shop.id).toEqual([]);
      });
    }
    for (const run of runs.others) {
      for (const m of run.marks) expect(run.sentence, `${run.id}: ${m}`).toContain(m);
      expect(plain(page)).toContain(previewOf(run.sentence));
    }
  });

  it("what a page is told of its photo is the same for every shop, and the page says what to do when it is not there", () => {
    const rests = SHOPS.map((shop) => linesOf(shop.page).rest);
    expect(new Set(rests).size).toBe(1);
    expect(rests[0]).toContain("photo.png");
    expect(TRY_COPY.shops.steps.page.after).toContain("photo.png");
  });

  it("keeps the earlier bungeoppang, phone, poster and deck runs archived and prints them on the sheet", () => {
    expect(runs.bungeoppang).toHaveLength(8);
    expect(runs.archive.map((r) => r.id)).toEqual(["poster", "phone", "deck"]);
    for (const id of ["baemin", "phone", "poster"]) {
      expect(plain(sheet)).toContain(archived.find((r) => r.id === id)!.sentence);
    }
  });

  it("names every model that made something on this page, the first day and the last", () => {
    for (const { by } of active) expect(TRY_COPY.made).toContain(by);
    const days = active.map(({ on }) => on).sort();
    const said = (on: string) => on.split("-").map(Number).map((n, i) => n + "년월일"[i]).join(" ");
    expect(TRY_COPY.made).toContain(`${said(days[0])}부터 ${said(days.at(-1)!)} 사이`);
    expect(page.split(TRY_COPY.made)).toHaveLength(2);
  });
});

describe("the pictures", () => {
  it("are all there and light, the active shops at 390 by 844, twice the size", async () => {
    const chooser = SHOPS.flatMap(({ id }) => [`/try/${id}.webp`, `/try/${id}-small.webp`, `/try/${id}-photo.webp`]);
    const legacy = [
      ...runs.bungeoppang.flatMap(({ id }) => [`/try/${id}.webp`, `/try/${id}-small.webp`]),
      "/try/poster.webp",
      "/try/phone.webp",
      "/try/deck-1.webp",
      "/try/deck-2.webp",
      "/try/deck-4.webp",
    ];
    const shown = [...(page + sheet).matchAll(/\/try\/[a-z0-9-]+\.webp/g)].map(([address]) => address);
    for (const address of new Set([...chooser, ...legacy, ...shown])) {
      expect(existsSync(onDisk(address)), address).toBe(true);
      expect(statSync(onDisk(address)).size, address).toBeLessThan(120 * 1024);
    }
    for (const { id, photo: { size: [width, height] } } of SHOPS) {
      expect(await sharp(readFileSync(onDisk(`/try/${id}.webp`))).metadata(), id).toMatchObject({ width: 780, height: 1688 });
      expect(await sharp(readFileSync(onDisk(`/try/${id}-photo.webp`))).metadata(), id).toMatchObject({ width, height });
    }
  });
});

describe("the page", () => {
  it("is there to read without scripts: one heading, four shops with one picked, six rules, two PDF links", () => {
    expect([...page.matchAll(/<h2 class="try-step"><i>(\d)<\/i>/g)].map(([, n]) => n)).toEqual(["1", "2"]);
    expect(page.match(/<h1[ >]/g)).toHaveLength(1);
    expect(page.match(/role="radio"/g)).toHaveLength(4);
    expect(page.match(/aria-checked="true"/g)).toHaveLength(1);
    expect(page.match(/class="kit-card try-rule"/g)).toHaveLength(6);
    expect(page.match(new RegExp(`href="${PDF_PATH}"[^>]*download`, "g"))).toHaveLength(2);
    expect(page).toContain('src="/try/baemin-laundry.webp"');
    expect(page).toContain('src="/try/baemin-laundry-photo.webp"');
    for (const { id } of SHOPS) for (const alt of Object.values(TRY_COPY.shops.alt[id])) expect(alt.length).toBeGreaterThan(10);
  });

  it("is static, and so is its sheet", () => {
    for (const route of [tryRoute, sheetRoute]) {
      expect(route.default.length).toBe(0);
      expect(Object.keys(route).sort()).toEqual(["default", "metadata"]);
    }
  });

  it("says no word of ours", () => {
    const main = page.split("<main")[1].split("</main>")[0];
    for (const text of [plain(main), plain(sheet), TRY_COPY.meta.title, TRY_COPY.meta.description]) {
      expect(text).not.toMatch(/토큰|MCP|컴포넌트|레퍼런스|부품/);
    }
  });

  it("is in the sitemap in Korean only, with its own picture; the sheet is left out of both", () => {
    const listed = sitemap().filter(({ url }) => url.includes(TRY_PATH));
    expect(listed.map(({ url }) => url)).toEqual([`https://oh-my-design.kr${TRY_PATH}`]);
    expect(listed[0]).not.toHaveProperty("alternates");
    expect(tryRoute.metadata.alternates).toEqual({ canonical: TRY_PATH });
    expect(tryRoute.metadata.openGraph).toMatchObject({ locale: "ko_KR", images: [{ url: expect.stringContaining("/og/try-ko.jpg") }] });
    expect(sheetRoute.metadata).toMatchObject({ alternates: { canonical: SHEET_PATH }, robots: { index: false } });
  });

  it("is reached from the Korean connect page and leads back to it", () => {
    expect(renderToStaticMarkup(<ConnectPage locale="ko" />)).toContain(`href="${TRY_PATH}"`);
    expect(renderToStaticMarkup(<ConnectPage locale="en" />)).not.toContain(TRY_PATH);
    expect(page).toContain('href="/ko/connect"');
  });

  it("the sheet counts the companies as the site does", () => expect(plain(sheet)).toContain(SHEET_COPY.foot(REFERENCE_COUNT)));
});
