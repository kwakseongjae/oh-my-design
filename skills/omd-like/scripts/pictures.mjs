#!/usr/bin/env node
// Makes the pictures of the plan, the main one first and the rest from it, so that all of them show the same thing.
// With Codex on the machine (a ChatGPT plan) it makes them itself. Without, it writes pictures.md: what to paste into
// ChatGPT, and under which name to save what comes back; run it again when the files are there.
//
//   node pictures.mjs [like/pictures.json]
//
// pictures.json: { "object": "the item, described once, to the last detail", "light": "ground and light, the same for all",
//   "pictures": [ { "name": "hero", "main": true, "shape": "tall|square|wide", "prompt": "…", "same": true, "ground": "#f5f5f7" } ] }
//   same: the item is in it, drawn after the main picture (default true). ground: the colour of the page it stands on; the
//   picture's own ground is brought to it and its edges run out into it, so no edge is seen.
import { execFile, execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { launch } from "./common.mjs";

const file = resolve(process.argv[2] ?? "like/pictures.json"), dir = dirname(file), raw = join(dir, "raw"), done = join(dir, "pictures"), plan = JSON.parse(readFileSync(file, "utf8")), SIZE = { tall: "1024x1536", square: "1024x1024", wide: "1536x1024" };
mkdirSync(raw, { recursive: true }); mkdirSync(done, { recursive: true });
const names = plan.pictures.map((p) => p.name); if (new Set(names).size !== names.length || names.some((n) => !/^[a-z0-9-]+$/.test(n))) { console.error("names: once each, in a-z, 0-9 and -"); process.exit(2); }
const main = plan.pictures.find((p) => p.main) ?? plan.pictures[0], at = (p) => join(raw, `${p.name}.png`), missing = () => plan.pictures.filter((p) => !existsSync(at(p)));
const words = (p) => [p.same === false ? "" : plan.object, p.prompt, plan.light, "No text, no letters, no logo."].filter(Boolean).join(" ");
const codex = (() => { try { execFileSync("codex", ["--version"], { stdio: "ignore" }); return true; } catch { return false; } })();

if (codex) {
  const make = (p) => new Promise((ok) => {
    const home = join(raw, p.name), after = p !== main && p.same !== false; mkdirSync(home, { recursive: true }); if (after) copyFileSync(at(main), join(home, "reference.png"));
    const ask = `$imagegen Make one image from the request below.${after ? " Use reference.png in this folder for the object: the very same object, material and proportions." : ""} Give the request to the image tool word for word, add nothing. Size ${SIZE[p.shape] ?? SIZE.tall}. Save it as picture.png in this folder.\n\n${words(p)}`, t = Date.now();
    const child = execFile("codex", ["exec", "-C", home, "-s", "workspace-write", "--skip-git-repo-check", ask], { timeout: 420000, maxBuffer: 1 << 26 }, () => { const made = join(home, "picture.png"); if (existsSync(made)) copyFileSync(made, at(p)); console.log(`${p.name}: ${existsSync(at(p)) ? "made" : "NOT made"} in ${Math.round((Date.now() - t) / 1000)} s`); ok(); }); child.stdin?.end();
  });
  if (!existsSync(at(main))) await make(main); if (!existsSync(at(main))) { console.error("the main picture was not made; the others wait for it"); process.exit(1); }
  const queue = missing(); await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) await make(queue.shift()); }));
}
const left = missing();
if (left.length) {
  writeFileSync(join(dir, "pictures.md"), `# Pictures to make in ChatGPT\n\nMake them in one chat and in this order, so that the item stays the same. Save each under the name given, then run pictures.mjs again.\n\n${left.map((p) => `## ${join("raw", p.name + ".png")} (${p.shape ?? "tall"})\n\n${p !== main && p.same !== false ? "The very same object as in the first picture. " : ""}${words(p)}\n`).join("\n")}`);
  console.log(`${left.length} to make by hand: ${join(dir, "pictures.md")}`);
}

/* for the page: the ground brought to the page's colour, the edges run out into it, WebP */
const ready = plan.pictures.filter((p) => existsSync(at(p))); if (!ready.length) process.exit(1);
const browser = await launch(), page = await browser.newPage();
for (const p of ready) {
  const made = await page.evaluate(async ({ src, ground }) => {
    const cut = [], img = new Image(); img.src = src; await img.decode(); const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = Object.assign(document.createElement("canvas"), { width: Math.round(img.width * k), height: Math.round(img.height * k) }), x = c.getContext("2d"), W = c.width, H = c.height; x.drawImage(img, 0, 0, W, H);
    if (ground) {
      const to = [1, 3, 5].map((i) => parseInt(ground.slice(i, i + 2), 16)), d = x.getImageData(0, 0, W, H), a = d.data, edge = [[], [], []]; for (let i = 0; i < W; i += 4) for (const y of [2, H - 3]) for (let c = 0; c < 3; c++) edge[c].push(a[(y * W + i) * 4 + c]); for (let y = 0; y < H; y += 4) for (const i of [2, W - 3]) for (let c = 0; c < 3; c++) edge[c].push(a[(y * W + i) * 4 + c]);
      const own = edge.map((e) => e.sort((m, n) => m - n)[e.length >> 1]), rim = Math.min(W, H) * 0.09, near = (o) => Math.max(0, 1 - Math.max(...[0, 1, 2].map((c) => Math.abs(a[o + c] - own[c]))) / 34);
      // Where the item or a person runs over a side, that side is a clean cut; a picture that is a scene all round fades all round.
      const share = (n, o) => { let k = 0; for (let i = 0; i < n; i += 2) if (near(o(i)) < 0.2) k++; return (2 * k) / n; }, side = { top: share(W, (i) => (2 * W + i) * 4), bottom: share(W, (i) => ((H - 3) * W + i) * 4), left: share(H, (i) => (i * W + 2) * 4), right: share(H, (i) => (i * W + W - 3) * 4) }, scene = Object.values(side).filter((s) => s > 0.5).length > 1;
      if (!scene) cut.push(...Object.keys(side).filter((k) => side[k] > 0.03));
      for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const o = (y * W + i) * 4, g = near(o), r = Math.min(1, Math.min(i, W - 1 - i, y, H - 1 - y) / rim), out = (1 - r * r * (3 - 2 * r)) * (scene ? 1 : g); for (let c = 0; c < 3; c++) { const v = a[o + c] + (to[c] - own[c]) * g; a[o + c] = v + (to[c] - v) * out; } } x.putImageData(d, 0, 0);
    }
    return { url: c.toDataURL("image/webp", 0.88), W, H, cut };
  }, { src: "data:image/png;base64," + readFileSync(at(p)).toString("base64"), ground: p.ground });
  writeFileSync(join(done, `${p.name}.webp`), Buffer.from(made.url.split(",")[1], "base64")); console.log(`${join(done, p.name + ".webp")} ${made.W}×${made.H}${made.cut.length ? `, runs over the ${made.cut.join(" and ")}: put that side on the edge of its section` : ""}`);
}
await browser.close(); process.exit(left.length ? 1 : 0);
