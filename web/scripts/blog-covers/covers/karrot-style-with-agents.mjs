/** Cover: the two posters the post is about, as the agents made them, Muse behind and ChatGPT's dots in front. */
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const slug = "karrot-style-with-agents";
export const titles = { ko: "“당근 느낌으로 만들어 줘” AI에게 부탁해 봤습니다" };

/* The sheet is 1440x1000 (scripts/blog/agent-pictures.py); where each poster lies on it. */
const SHEET = { width: 1440, height: 1000, top: 50, tall: 900 };
const POSTERS = [{ name: "muse", left: 47, wide: 591 }, { name: "dots", left: 678, wide: 714 }];
const TALL = 412;
const by = TALL / SHEET.tall;

export const pictureCss = `
.poster{position:absolute;height:${TALL}px;border-radius:18px;background-size:${SHEET.width * by}px ${SHEET.height * by}px;box-shadow:0 1px 2px rgba(20,20,60,.06),0 18px 44px -14px rgba(40,30,120,.26)}
.muse{left:34px;top:28px}
.dots{right:30px;bottom:28px}
`;

export function picture(locale, { webRoot }) {
  const sheet = "data:image/webp;base64," + readFileSync(join(webRoot, "public/blog-assets", slug, "posters.webp")).toString("base64");
  return POSTERS.map((p) => `<div class="poster ${p.name}" style="width:${p.wide * by}px;background-image:url(${sheet});background-position:-${p.left * by}px -${SHEET.top * by}px"></div>`).join("");
}
