#!/usr/bin/env node
// The wider pool of open-licence candidates -> scripts/fonts/candidates.google.json.
//
//   node scripts/fonts/build-candidates.mjs
//
// The lists below only say which families are offered, and in which genre a brand face is compared with them. Every fact
// in the output is read: weights, axes, files and licence from the family's METADATA.pb in github.com/google/fonts, the
// class from Google Fonts' own tags (tags/all/families.csv). A family that is not there stops the run.
import fs from "node:fs";
import path from "node:path";

const RAW = "https://raw.githubusercontent.com/google/fonts/main";
const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), "candidates.google.json");

const POOL = {
  latin: {
    sans: ["Inter", "Roboto", "Noto Sans", "IBM Plex Sans", "DM Sans", "Manrope", "Figtree", "Geist", "Public Sans", "Work Sans", "Open Sans", "Source Sans 3",
      "Libre Franklin", "Hanken Grotesk", "Schibsted Grotesk", "Instrument Sans", "Onest", "Albert Sans", "Plus Jakarta Sans", "Outfit", "Urbanist", "Lexend",
      "Red Hat Text", "Red Hat Display", "Be Vietnam Pro", "Sora", "Rubik", "Nunito Sans", "Mulish", "Montserrat", "Poppins", "Karla", "Lato", "Cabin", "Archivo",
      "Arimo", "Barlow", "Space Grotesk", "Bricolage Grotesque", "Host Grotesk", "Funnel Sans", "Golos Text", "Wix Madefor Text", "Reddit Sans", "Commissioner",
      "Assistant", "Heebo", "Jost", "Questrial", "Epilogue", "Radio Canada", "Fira Sans", "Overpass", "Sofia Sans", "Gantari", "Afacad"],
    square: ["Saira", "Chakra Petch", "Exo 2", "Titillium Web", "Oxanium", "Tomorrow", "Changa", "Kanit"],
    rounded: ["Nunito", "Quicksand", "Varela Round", "Fredoka", "Comfortaa", "M PLUS Rounded 1c", "Baloo 2"],
    serif: ["Noto Serif", "Source Serif 4", "Newsreader", "Lora", "Playfair Display", "Merriweather", "PT Serif", "EB Garamond", "Libre Baskerville", "Libre Caslon Text",
      "Fraunces", "Instrument Serif", "DM Serif Display", "Crimson Pro", "Spectral", "Literata", "Roboto Serif", "Bitter", "Roboto Slab", "Zilla Slab"],
  },
  hangul: {
    sans: ["Noto Sans KR", "IBM Plex Sans KR", "Gothic A1", "Nanum Gothic", "Asta Sans", "Gowun Dodum", "Sunflower", "Orbit"],
    rounded: ["Jua", "Dongle"],
    serif: ["Noto Serif KR", "Nanum Myeongjo", "Gowun Batang", "Hahmlet", "Song Myung"],
    display: ["Black Han Sans", "Do Hyeon", "Gasoek One", "Bagel Fat One", "Gugi", "Jua"],
  },
  kana: {
    sans: ["Noto Sans JP", "IBM Plex Sans JP", "Zen Kaku Gothic New", "Zen Kaku Gothic Antique", "M PLUS 1", "M PLUS 1p", "M PLUS 2", "BIZ UDPGothic", "BIZ UDGothic", "Murecho",
      "LINE Seed JP", "Sawarabi Gothic", "Kosugi"],
    rounded: ["M PLUS Rounded 1c", "Zen Maru Gothic", "Kosugi Maru"],
    serif: ["Noto Serif JP", "Shippori Mincho", "Zen Old Mincho", "BIZ UDPMincho", "Kaisei Tokumin", "Zen Antique"],
  },
  "han-hant": {
    sans: ["Noto Sans TC", "Chiron Hei HK", "Chocolate Classical Sans", "Noto Sans HK"],
    rounded: ["Chiron GoRound TC", "Huninn"],
    serif: ["Noto Serif TC", "Chiron Sung HK", "Cactus Classical Serif", "Noto Serif HK"],
  },
  "han-hans": {
    sans: ["Noto Sans SC"],
    serif: ["Noto Serif SC", "ZCOOL XiaoWei"],
  },
};

const text = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url + ": HTTP " + res.status);
  return res.text();
};

const CLASS = { "Neo Grotesque": "neo-grotesk", Grotesque: "grotesk", Geometric: "geometric", Humanist: "humanist", Rounded: "rounded", Superellipse: "superellipse", Glyphic: "glyphic" };
/** The strongest /Sans or /Serif or /Slab tag; two equal ones mean Google names no single class. */
function classOf(rows) {
  const top = rows.filter((r) => /^\/(Sans|Serif|Slab)\//.test(r.tag)).sort((a, b) => b.weight - a.weight);
  if (!top.length || (top[1] && top[1].weight === top[0].weight)) return null;
  const [, genre, name] = top[0].tag.split("/");
  return { value: CLASS[name] ?? (genre + " " + name).toLowerCase(), tag: top[0].tag };
}

const tags = {};
for (const line of (await text(RAW + "/tags/all/families.csv")).split("\n")) {
  const [family, , tag, weight] = line.split(",").length === 4 ? line.split(",") : [line.split(",")[0], "", line.split(",")[1], line.split(",")[2]];
  if (tag) (tags[family] ??= []).push({ tag, weight: Number(weight) });
}

const wanted = {};
for (const [script, genres] of Object.entries(POOL)) for (const [genre, families] of Object.entries(genres)) for (const family of families) {
  const w = (wanted[family] ??= { scripts: [], genres: [] });
  if (!w.scripts.includes(script)) w.scripts.push(script);
  if (!w.genres.includes(genre)) w.genres.push(genre);
}

const out = [];
const names = Object.keys(wanted);
for (let at = 0; at < names.length; at += 12) out.push(...await Promise.all(names.slice(at, at + 12).map(async (family) => {
  const dir = family.toLowerCase().replace(/ /g, "");
  let base, meta;
  for (const licenceDir of ["ofl", "apache", "ufl"]) {
    try { meta = await text(RAW + "/" + licenceDir + "/" + dir + "/METADATA.pb"); base = licenceDir + "/" + dir; break; } catch { /* the next licence folder */ }
  }
  if (!meta) throw new Error(family + ": no METADATA.pb");
  const files = [...meta.matchAll(/fonts \{([\s\S]*?)\n\}/g)].map((m) => m[1]).filter((f) => /style: "normal"/.test(f))
    .map((f) => ({ weight: Number(f.match(/weight: (\d+)/)[1]), file: f.match(/filename: "([^"]+)"/)[1] })).sort((a, b) => a.weight - b.weight);
  const axis = meta.match(/axes \{\s*tag: "wght"\s*min_value: ([\d.]+)\s*max_value: ([\d.]+)/);
  const weights = axis ? { variable: true, min: Number(axis[1]), max: Number(axis[2]) } : { variable: false, list: files.map((f) => f.weight) };
  const covers = [...meta.matchAll(/subsets: "([^"]+)"/g)].map((m) => m[1]).filter((s) => /korean|japanese|chinese/.test(s));
  const range = axis ? weights.min + ".." + weights.max : weights.list.join(";");
  return {
    family, provider: "google", kind: "sans", genres: wanted[family].genres,
    scripts: wanted[family].scripts,
    weights,
    files: (axis ? files.slice(0, 1).map((f) => ({ ...f, weight: weights.min + " " + weights.max })) : files).map((f) => ({ ...f, url: RAW + "/" + base + "/" + encodeURIComponent(f.file) })),
    licence: { OFL: "OFL-1.1", APACHE2: "Apache-2.0", UFL: "UFL-1.0" }[meta.match(/license: "([^"]+)"/)[1]],
    licenceSource: "https://github.com/google/fonts/blob/main/" + base + "/METADATA.pb",
    classification: classOf(tags[family] ?? []),
    covers,
    cssUrl: "https://fonts.googleapis.com/css2?family=" + family.replace(/ /g, "+") + (axis || weights.list.length > 1 || weights.list[0] !== 400 ? ":wght@" + range : "") + "&display=swap",
  };
})));
const head = JSON.stringify({ source: "github.com/google/fonts METADATA.pb and tags/all/families.csv", read: new Date().toISOString().slice(0, 10) });
fs.writeFileSync(OUT, head.slice(0, -1) + ',"families":[\n' + out.map((f) => JSON.stringify(f)).join(",\n") + "\n]}\n");
console.log(out.length + " families -> " + OUT);
