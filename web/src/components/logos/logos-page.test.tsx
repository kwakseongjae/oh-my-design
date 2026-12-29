import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { LOGO_INDEX } from "@/lib/logo-index.server";
import { logoNote, logoRows } from "@/lib/logo-page.server";
import { NO_COUNTS } from "@/lib/popularity";
import { visibleLogo } from "./logos-view";
import { LogosPage } from "./logos-page";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }), usePathname: () => "/logos" }));

const rows = logoRows("ko", { installs: { karrot: 3, line: 2 }, views: {} });
const row = (id: string) => rows.find((r) => r.id === id)!;

describe("the collection of logos", () => {
  it("shows every company the index holds a file of, once, the most used first", () => {
    expect(rows.map((r) => r.id).sort()).toEqual(LOGO_INDEX.filter((e) => e.files.length).map((e) => e.id).sort());
    expect(rows.slice(0, 2).map((r) => r.id)).toEqual(["karrot", "line"]);
    for (const r of rows) expect(r.picture.src, r.id).toMatch(/^\/(brand-svg|logos\/icons)\//);
    for (const id of ["google", "kintone"]) expect(rows.some((r) => r.id === id), id).toBe(false);
  });

  it("hands out the drawn logos, never a site's icon", () => {
    for (const r of rows) for (const f of r.files) expect(f.src, r.id).toMatch(/^\/brand-svg\/.+\.svg$/);
    expect(row("karrot").files.map((f) => f.key)).toEqual(["combined", "symbol"]);
    expect(row("notion").files).toEqual([]);
  });

  it("says where the files come from, who drew them, and whose rule asks for permission", () => {
    expect(row("karrot").note).toEqual({ from: ["daangn.com"], credits: [] });
    expect(row("millie").note.from).toEqual(["millie.co.kr"]); // not the server it keeps the picture on
    expect(row("cybozu").note.rule).toEqual({ url: "https://cybozu.co.jp/logotypes/download/", asks: true });
    // LINE lets its icon be used, unchanged; it asks to be asked only for media.
    expect(row("line").note.rule).toEqual({ url: "https://line.me/ja/logo", asks: false });
    expect(logoNote("naver", "en")!.from).toContain("Wikimedia Commons");
    // CC BY-SA asks for the author's name.
    expect(logoNote("kkday", "en")!.credits).toMatchObject([{ licence: "CC BY-SA 4.0", url: expect.stringContaining("creativecommons.org") }]);
    for (const r of rows) expect(r.note.from.length, r.id).toBeGreaterThan(0);
  });

  it("keeps a company without a page here, unlinked", () => {
    expect(REGISTRY_BY_ID.asus).toBeUndefined();
    expect(row("asus")).toMatchObject({ name: "ASUS", country: "TW" });
    expect(row("asus")).not.toHaveProperty("href");
  });

  it.each(["en", "ko"] as const)("%s: has every company in the HTML and one heading", (locale) => {
    const all = logoRows(locale, NO_COUNTS);
    const html = renderToStaticMarkup(<LogosPage locale={locale} rows={all} />);
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html.match(/role="radio"/g)!.length).toBe(all.length + 5); // and five countries
    // Without scripts each company still leads to its page here.
    const links = [...html.matchAll(/<a class="kit-card kit-pick lg-cell" role="radio"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
    expect(links).toEqual(all.flatMap((r) => (r.href ? [r.href] : [])));
    expect(html.match(/<button[^>]*lg-cell/g) ?? []).toHaveLength(all.filter((r) => !r.href).length);
  });
});

it("S7: the file panel follows the visible selection, first match or empty result", () => {
  const shown = [row("karrot"), row("line")];
  expect(visibleLogo(shown, "line")).toBe(row("line"));
  expect(visibleLogo(shown, "toss")).toBe(row("karrot"));
  expect(visibleLogo([], "toss")).toBeUndefined();
});
