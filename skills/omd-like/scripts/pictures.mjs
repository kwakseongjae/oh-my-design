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
// To make one again: delete raw/<name>.png and run.
import { execFile, execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { launch, stop } from "./common.mjs";

const SIZE = { tall: "1024x1536", square: "1024x1024", wide: "1536x1024" }, RATIO = { tall: 2 / 3, square: 1, wide: 3 / 2 };
const file = resolve(process.argv[2] ?? "like/pictures.json"), dir = dirname(file), raw = join(dir, "raw"), done = join(dir, "pictures"), plan = JSON.parse(readFileSync(file, "utf8"));
const names = (plan.pictures ?? []).map((p) => p.name);
if (!names.length || new Set(names).size !== names.length || names.some((n) => typeof n !== "string" || !/^[a-z0-9-]+$/.test(n))) stop("pictures: each needs a name of its own in a-z, 0-9 and -");
for (const p of plan.pictures) { p.shape ??= "tall"; if (!SIZE[p.shape]) stop(`${p.name}: shape is tall, square or wide, not "${p.shape}"`); if (p.ground && !/^#[0-9a-f]{6}$/i.test(p.ground)) stop(`${p.name}: ground is a colour like #f5f5f7`); }
mkdirSync(raw, { recursive: true }); mkdirSync(done, { recursive: true });

const main = plan.pictures.find((p) => p.main) ?? plan.pictures[0], order = [main, ...plan.pictures.filter((p) => p !== main)];
const at = (p) => join(raw, `${p.name}.png`), missing = () => order.filter((p) => !existsSync(at(p))), follows = (p) => p !== main && p.same !== false;
const words = (p) => [p.same === false ? "" : plan.object, p.prompt, plan.light, "No text, no letters, no logo."].filter(Boolean).join(" ");
const codex = (() => { try { execFileSync("codex", ["--version"], { stdio: "ignore" }); return true; } catch { return false; } })();

if (codex) {
  const make = (p) => new Promise((ok) => {
    const home = join(raw, p.name), made = join(home, "picture.png"), t = Date.now(); mkdirSync(home, { recursive: true }); rmSync(made, { force: true });
    if (follows(p)) copyFileSync(at(main), join(home, "reference.png"));
    const ask = `$imagegen Make one image from the request below.${follows(p) ? " Use reference.png in this folder for the object: the very same object, material and proportions." : ""} Give the request to the image tool word for word, add nothing. Size ${SIZE[p.shape]}. Save it as picture.png in this folder.\n\n${words(p)}`;
    execFile("codex", ["exec", "-C", home, "-s", "workspace-write", "--skip-git-repo-check", ask], { timeout: 420000, maxBuffer: 1 << 26 }, () => {
      const good = existsSync(made); if (good) copyFileSync(made, at(p)); console.log(`${p.name}: ${good ? "made" : "NOT made"} in ${Math.round((Date.now() - t) / 1000)} s`); ok();
    }).stdin?.end();
  });
  if (!existsSync(at(main))) await make(main);
  if (!existsSync(at(main))) stop("The main picture was not made; the others wait for it.", 1);
  const queue = missing(); await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) await make(queue.shift()); }));
}

/* for the page: the ground brought to the page's colour, the edges run out into it, WebP */
const broken = [], browser = await launch(), page = await browser.newPage();
for (const p of order.filter((p) => existsSync(at(p)))) {
  const made = await page.evaluate(async ({ src, ground }) => {
    const img = new Image(); img.src = src; try { await img.decode(); } catch { return null; }
    const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = Object.assign(document.createElement("canvas"), { width: Math.round(img.width * k), height: Math.round(img.height * k) }), x = c.getContext("2d"), W = c.width, H = c.height, cut = []; x.drawImage(img, 0, 0, W, H);
    if (ground) {
      const to = [1, 3, 5].map((i) => parseInt(ground.slice(i, i + 2), 16)), d = x.getImageData(0, 0, W, H), a = d.data, edge = [[], [], []], take = (o) => { for (let c = 0; c < 3; c++) edge[c].push(a[o + c]); };
      for (let i = 0; i < W; i += 4) for (const y of [2, H - 3]) take((y * W + i) * 4); for (let y = 0; y < H; y += 4) for (const i of [2, W - 3]) take((y * W + i) * 4);
      const own = edge.map((e) => e.sort((m, n) => m - n)[e.length >> 1]), rim = Math.min(W, H) * 0.09, near = (o) => Math.max(0, 1 - Math.max(...[0, 1, 2].map((c) => Math.abs(a[o + c] - own[c]))) / 34);
      // Where the item or a person runs over a side, that side is a clean cut; a picture that is a scene all round fades all round.
      const share = (n, o) => { let k = 0; for (let i = 0; i < n; i += 2) if (near(o(i)) < 0.2) k++; return (2 * k) / n; };
      const side = { top: share(W, (i) => (2 * W + i) * 4), bottom: share(W, (i) => ((H - 3) * W + i) * 4), left: share(H, (i) => (i * W + 2) * 4), right: share(H, (i) => (i * W + W - 3) * 4) }, scene = Object.values(side).filter((s) => s > 0.5).length > 1;
      if (!scene) cut.push(...Object.keys(side).filter((k) => side[k] > 0.03));
      for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) {
        const o = (y * W + i) * 4, g = near(o), r = Math.min(1, Math.min(i, W - 1 - i, y, H - 1 - y) / rim), out = (1 - r * r * (3 - 2 * r)) * (scene ? 1 : g);
        for (let c = 0; c < 3; c++) { const v = a[o + c] + (to[c] - own[c]) * g; a[o + c] = v + (to[c] - v) * out; }
      }
      x.putImageData(d, 0, 0);
    }
    return { url: c.toDataURL("image/webp", 0.88), W, H, cut };
  }, { src: "data:image/png;base64," + readFileSync(at(p)).toString("base64"), ground: p.ground });
  if (!made) { broken.push(p); console.log(`${at(p)} cannot be read: delete it and make it again`); continue; }
  writeFileSync(join(done, `${p.name}.webp`), Buffer.from(made.url.split(",")[1], "base64"));
  const off = Math.abs(made.W / made.H / RATIO[p.shape] - 1) > 0.15;
  console.log(`${join(done, p.name + ".webp")} ${made.W}×${made.H}${off ? `, not ${p.shape} as planned` : ""}${made.cut.length ? `, runs over the ${made.cut.join(" and ")}: stand that side on the edge of its section` : ""}`);
}
await browser.close();

const left = missing();
if (left.length) {
  const there = existsSync(at(main)), head = there ? `Attach ${join("raw", main.name + ".png")} in the chat first: every picture shows that same thing.` : "Make them in one chat and in this order: the first picture shows the item, the others follow it.";
  writeFileSync(join(dir, "pictures.md"), `# Pictures to make in ChatGPT\n\n${head} Save each under the name given, then run pictures.mjs again.\n\n${left.map((p) => `## ${join("raw", p.name + ".png")} (${p.shape})\n\n${follows(p) ? "The very same object as in the first picture. " : ""}${words(p)}\n`).join("\n")}`);
  console.log(`${left.length} to make by hand: ${join(dir, "pictures.md")}`);
}
process.exit(left.length || broken.length ? 1 : 0);
