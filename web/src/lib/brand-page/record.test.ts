import { describe, expect, it } from "vitest";
import { parseFragment } from "parse5";
import { drawPart, type PartLook } from "@/lib/parts/draw";
import { drawnOf, hasOwnSizes, partText, rolesOf, standInsOf } from "./record";

const look: PartLook = { brand: "x", colors: { brand: "#0a7f3f" }, typography: { body: { fontSize: "14px", lineHeight: "20px", fontWeight: 400, fontFamily: "sans-serif" } }, face: "sans-serif", ko: true, logo: {}, slots: { author: "글쓴이" } };
const draw = (line: string, more: Partial<PartLook> = {}, root = "part: 300px × 200px") => drawPart({ name: "Card", about: "", inside: `- ${root}\n  - ${line}` }, { ...look, ...more });
interface Node { nodeName: string; attrs?: { name: string; value: string }[]; childNodes?: Node[] }
/** Every element and every attribute that a browser would make of it. */
const madeOf = (html: string) => { const names = new Set<string>(), styles: string[] = []; (function walk(n: Node) { for (const k of n.childNodes ?? []) { if (!k.nodeName.startsWith("#")) names.add(k.nodeName); for (const a of k.attrs ?? []) { names.add(`@${a.name}`); if (a.name === "style") styles.push(a.value); } walk(k); } })(parseFragment(html) as unknown as Node); return { names: [...names], styles: styles.join(" ") }; };
const PLAIN = /^(?:div|span|i|b|img|svg|g|path|rect|circle|line|polyline|polygon|ellipse|mask|@(?:style|src|width|height|loading|alt|xmlns|viewbox|viewBox|aria-hidden|data-p))$/;

describe("a part that somebody else wrote", () => {
  it("cannot leave its words, nor its style", () => {
    const words = ['<img src=x onerror=alert(1)>', "</span><script>alert(1)</script>", "a' onclick='alert(1)", "&lt;b&gt;"];
    for (const word of words) { const { names } = madeOf(draw(`text "${word}": body · brand`)!.html); expect(names.filter((n) => !PLAIN.test(n)), word).toEqual([]); }
    for (const word of words) { const { names } = madeOf(draw("text (author): body · brand", { slots: { author: word } })!.html); expect(names.filter((n) => !PLAIN.test(n)), word).toEqual([]); }
  });
  it("cannot fetch anything, close a style or cover the page through a value", () => {
    const wild = ["#fff;position:fixed;inset:0", "url(https://elsewhere.example/x.png)", '#fff"><script>alert(1)</script>', "#fff}body{display:none", "image-set('https://elsewhere.example/x.png' 1x)", "#fff/*", "\\75rl(x)", 'src("https://elsewhere.example/x.png")', "cross-fade(src(//elsewhere.example/a), red)"];
    for (const value of wild) {
      for (const line of [`box: 10px × 10px · fill ${value}`, `box: 10px × 10px · shadow 0 0 4px ${value}`, `box: 10px × 10px · corner ${value}`, `box: 10px × 10px · line 1px solid ${value}`, `text "a": body · ${value}`, `text "a b c": body · brand · first words ${value}`, `text "a b c": body · brand · last words 700 ${value}`, `text "a": ${value}`, `text "a": 14px/400 line ${value}`, `box: 10px × 10px · pad ${value}`, `box: 10px × 10px · gap ${value}`, `icon (heart, line): 10px × 10px · ${value}`, `icon (${value}, line): 10px × 10px · brand`, `logo (${value}): 10px × 10px`, `picture (photo: ${value}, square, by users): 10px × 10px`, `picture (photo: fruit, square, by users): 10px × 10px · ground ${value}`]) {
        const html = draw(line)?.html ?? ""; const { names, styles } = madeOf(html);
        expect(names.filter((n) => !PLAIN.test(n)), line).toEqual([]); expect(styles, line).not.toMatch(/elsewhere|position:fixed|display:none|75rl/);
      }
      const { names, styles } = madeOf(draw('text "a": body · brand', { colors: { brand: value }, typography: { body: { ...(look.typography.body as object), fontFamily: value } } })!.html);
      expect(names.filter((n) => !PLAIN.test(n)), value).toEqual([]); expect(styles, value).not.toMatch(/elsewhere|position:fixed|display:none|75rl/);
      expect(rolesOf(`### By role\n**Grounds**\n- \`a\` (\`${value}\`): ground`), value).toEqual([]);
    }
  });
});

it("is set as heavy as the record beside the file says of its face, though the page has put another face in its place", () => {
  const components = '### Card\n\nA card.\n\n- part: 100px × 40px\n  - text "Go": title · #000000', words = { read: "2027-01-02", colors: {}, type: {}, parts: { Card: { title: "카드", use: "카드입니다." } }, slots: {} };
  const html = (fontFamily: string, weights?: Record<string, number>) => drawnOf({ id: "x", brand: "X", components, colors: {}, typography: { title: { fontSize: "18px", fontWeight: 400, fontFamily } }, words: { ...words, weights }, ko: true, logo: {}, faces: { of: () => "var(--stand-in)", other: "sans-serif" }, standIns: new Map() })[0].html;
  const weights = { "Made Gothic Bold": 700 }; expect(html("Made Gothic Bold", weights)).toContain("font:700 18px/normal var(--stand-in)"); expect(html("Made Gothic", weights)).toContain("font:400 18px/normal var(--stand-in)"); expect(html("Made Gothic Bold")).toContain("font:400 18px/normal var(--stand-in)");
});
describe("what a person copies of a part", () => {
  const typography = { title: { fontSize: "22px", lineHeight: "30px", fontWeight: 700, fontFamily: 'SamsungOneKorean, "Red Hat Display", Asta Sans, sans-serif' } };
  it("names every stand-in as one, with the script it is chosen for", () => {
    const standIns = standInsOf({ SamsungOneKorean: { substitutes: { latin: { family: "Red Hat Display" }, hangul: { family: "Asta Sans" } } } });
    const text = partText("Samsung", "samsung", { name: "Card", about: "One card.", inside: '- part: 10px × 10px\n  - text "a": title · #000000' }, {}, typography, standIns);
    expect(text).toContain("SamsungOneKorean, Red Hat Display (latin: substitute — not the brand face), Asta Sans (hangul: substitute — not the brand face), sans-serif");
  });
  it("a further stand-in for the same script as well", () => {
    const standIns = standInsOf({ "29CM Editorial": { substitutes: { hangul: { family: "Wanted Sans" } }, alternatives: { hangul: [{ family: "Hahmlet" }, { family: "Asta Sans" }] } } });
    const text = partText("29CM", "29cm", { name: "Menu", about: "A menu.", inside: '- part: 10px × 10px\n  - text "a": title · #000000' }, {}, { title: { fontSize: "22px", fontWeight: 700, fontFamily: '"29CM Editorial", Hahmlet, sans-serif' } }, standIns); expect(text).toContain('"29CM Editorial", Hahmlet (hangul: substitute — not the brand face), sans-serif');
  });
  it("and a text with a size of its own is told from one with a step", () => {
    expect(hasOwnSizes('- part: 1px × 1px\n  - text "a": 13px/700 line 17.33px · #000000')).toBe(true);
    expect(hasOwnSizes('- part: 1px × 1px\n  - text "13px/700": title · #000000')).toBe(false);
  });
});
