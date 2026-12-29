// The pool a brand face is compared with (docs/research/2026-12-29-platform/type-100): the Google families of
// candidates.google.json, which build-candidates.mjs reads from google/fonts, and the open-licence faces below that
// Google does not serve. Same shape as candidates.mjs, plus the genres a face is offered in. As there, every licence is
// the one its own source states, and the files are measured, never redistributed.
import fs from "node:fs";
import { CANDIDATES } from "./candidates.mjs";

const google = JSON.parse(fs.readFileSync(new URL("./candidates.google.json", import.meta.url), "utf8")).families;
const NAVER = "https://hangeul.naver.com/font";
const KAKAO = "https://www.kakaocorp.com/page/detail/11571";
const kakaoZip = (id) => "https://t1.kakaocdn.net/kakaocorp/kakaocorp/admin/kakao-story/" + id + ".zip";
const face = (family, genres, scripts, weights, files, licence, licenceSource, extra = {}) =>
  ({ family, provider: "other", kind: "sans", genres, scripts, covers: scripts.filter((s) => s !== "latin"), weights, files, licence, licenceSource, classification: null, ...extra });
const statics = (...list) => ({ variable: false, list });
const existing = (family, genres, covers, extra = {}) => ({ ...CANDIDATES.find((c) => c.family === family), genres, covers, ...extra });
// "LINE Seed is a Geometric typeface with some Gothic influences", seed.line.me/index_en.html
const SEED = { classification: { value: "geometric", source: "https://seed.line.me/index_en.html" } };

const other = [
  existing("Pretendard Variable", ["sans"], ["hangul"]),
  existing("SUIT Variable", ["sans"], ["hangul"]),
  existing("LINE Seed Sans KR", ["sans"], ["hangul"], SEED),
  existing("LINE Seed Sans", ["sans"], [], SEED),
  face("Wanted Sans Variable", ["sans"], ["hangul", "latin"], { variable: true, min: 400, max: 1000 },
    [{ weight: "400 1000", file: "WantedSansVariable.ttf", url: "https://cdn.jsdelivr.net/gh/wanteddev/wanted-sans@v1.0.3/packages/wanted-sans/fonts/variable/WantedSansVariable.ttf" }],
    "OFL-1.1", "https://github.com/wanteddev/wanted-sans/blob/main/OFL.txt",
    { cssUrl: "https://cdn.jsdelivr.net/gh/wanteddev/wanted-sans@v1.0.3/packages/wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.min.css" }),
  face("Spoqa Han Sans Neo", ["sans"], ["hangul", "latin"], statics(400, 500, 700),
    [[400, "Regular"], [500, "Medium"], [700, "Bold"]].map(([weight, name]) => ({ weight, file: "SpoqaHanSansNeo-" + name + ".ttf", url: "https://cdn.jsdelivr.net/gh/spoqa/spoqa-han-sans@latest/Subset/SpoqaHanSansNeo/SpoqaHanSansNeo-" + name + ".ttf" })),
    "OFL-1.1", "https://github.com/spoqa/spoqa-han-sans/blob/master/LICENSE", { cssUrl: "https://spoqa.github.io/spoqa-han-sans/css/SpoqaHanSansNeo.css" }),
  face("NanumSquareNeo", ["sans", "display"], ["hangul", "latin"], statics(300, 400, 700, 800, 900),
    [[300, "aLt"], [400, "bRg"], [700, "cBd"], [800, "dEb"], [900, "eHv"]].map(([weight, name]) => ({ weight, file: "NanumSquareNeoTTF-" + name + ".ttf", url: "https://hangeul.pstatic.net/hangeul_static/webfont/NanumSquareNeo/NanumSquareNeoTTF-" + name + ".ttf" })),
    "OFL-1.1", "https://help.naver.com/service/30016/contents/18088?osType=PC&lang=ko", { cssUrl: "https://hangeul.pstatic.net/hangeul_static/css/nanum-square-neo.css" }),
  face("NanumHuman", ["sans"], ["hangul", "latin"], statics(200, 300, 400, 700, 800, 900),
    [[200, "EL"], [300, "Light"], [400, "Regular"], [700, "Bold"], [800, "EB"], [900, "Heavy"]].map(([weight, name]) => ({ weight, file: "NanumHuman" + name + ".ttf", url: "https://campaign-cdn.pstatic.net/0/hangeul/2022/webfont/NanumHuman/NanumHuman" + name + ".ttf" })),
    "NAVER font licence: free, commercial use and redistribution allowed", NAVER, { cssUrl: "https://hangeul.pstatic.net/hangeul_static/css/NanumHuman.css" }),
  face("MaruBuri", ["serif"], ["hangul", "latin"], statics(200, 300, 400, 600, 700),
    [[200, "ExtraLight"], [300, "Light"], [400, "Regular"], [600, "SemiBold"], [700, "Bold"]].map(([weight, name]) => ({ weight, file: "MaruBuri-" + name + ".ttf", url: "https://hangeul.pstatic.net/hangeul_static/webfont/MaruBuri/MaruBuri-" + name + ".ttf" })),
    "OFL-1.1", "https://help.naver.com/service/30016/contents/18088?osType=PC&lang=ko", { cssUrl: "https://hangeul.pstatic.net/hangeul_static/css/maru-buri.css" }),
  face("Kakao Big Sans", ["sans", "display"], ["hangul", "latin"], statics(400, 700, 800),
    [[400, "Regular"], [700, "Bold"], [800, "ExtraBold"]].map(([weight, name]) => ({ weight, file: "KakaoBigSans-" + name + ".ttf", url: kakaoZip("f1a7c4e0019700001"), zipPath: "*KakaoBigSans-" + name + ".ttf" })),
    "OFL-1.1", KAKAO),
  face("Kakao Small Sans", ["sans"], ["hangul", "latin"], statics(300, 400, 700),
    [[300, "Light"], [400, "Regular"], [700, "Bold"]].map(([weight, name]) => ({ weight, file: "KakaoSmallSans-" + name + ".ttf", url: kakaoZip("f1a8d880019700001"), zipPath: "*KakaoSmallSans-" + name + ".ttf" })),
    "OFL-1.1", KAKAO),
  face("LINE Seed TW", ["sans"], ["han-hant", "latin"], statics(100, 400, 700, 800),
    [[400, "Rg"], [700, "Bd"], [800, "Eb"]].map(([weight, name]) => ({ weight, file: "LINESeedTW_TTF_" + name + ".ttf", url: "https://seed.line.me/src/images/fonts/LINE_Seed_TW.zip", zipPath: "*LINESeedTW_TTF_" + name + ".ttf" })),
    "OFL-1.1", "https://seed.line.me/index_tw.html", SEED),
];

const SCRIPT_OF = { korean: "hangul", japanese: "kana", "chinese-traditional": "han-hant", "chinese-simplified": "han-hans", "chinese-hongkong": "han-hant" };
export const WIDE = [...google.map((c) => ({ ...c, covers: [...new Set(c.covers.map((s) => SCRIPT_OF[s]))] })), ...other];
