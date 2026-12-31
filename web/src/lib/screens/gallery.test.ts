import { describe, expect, it } from "vitest";
import {
  cardPicks,
  defaultFilter,
  filterFor,
  filterQuery,
  kindsOn,
  orderServices,
  parseFilter,
  screensPageHref,
  similarServices,
  smallSrc,
  stillOn,
  tilesOf,
  type GalleryModel,
  type GalleryService,
  type GalleryShot,
} from "./gallery";

/** The /screens gallery's and the screens pages' rules: the kinds, their address and tiles, a card's stills, the
 *  links to a service's screens page, similar services. */

const still = (width: number, key: string, thumb = true) => ({ width, still: `/s/${width}-${key}.jpg`, thumb: thumb ? `/s/${width}-${key}.thumb.jpg` : null, full: null });
const shot = (slug: string, key: string, type: string, extra: Partial<GalleryShot> = {}): GalleryShot => ({
  slug,
  key,
  type,
  title: `${type} 화면`,
  state: null,
  stills: [still(1440, key), still(390, key)],
  ...extra,
});
const service = (slug: string, extra: Partial<GalleryService> = {}): GalleryService => ({
  slug,
  name: slug.toUpperCase(),
  href: `/design-systems/${slug}`,
  screensHref: `/screens/${slug}`,
  country: "KR",
  category: "ecommerce",
  categoryName: "Commerce",
  logo: null,
  count: 0,
  devices: ["mobile", "desktop"],
  ...extra,
});

describe("a card's stills", () => {
  const shots = [
    shot("a", "event", "이벤트"),
    shot("a", "empty", "검색 결과", { state: "빈 상태" }),
    shot("a", "detail", "상세"),
    shot("a", "nf", "오류"),
    shot("a", "home", "홈"),
    shot("a", "list", "목록"),
    shot("a", "list-2", "목록"),
  ];
  it("phone: a home, then a list, then a detail", () => {
    expect(cardPicks(shots, "mobile").map((p) => p.shot.key)).toEqual(["home", "list", "detail"]);
    expect(cardPicks(shots, "mobile").every((p) => p.still.width === 390)).toBe(true);
  });
  it("falls back to the walk's other screens, and to state screens only when nothing else is left", () => {
    expect(cardPicks([shots[0], shots[1], shots[4]], "mobile").map((p) => p.shot.key)).toEqual(["home", "event", "empty"]);
    expect(cardPicks([shots[1], shots[3]], "mobile").map((p) => p.shot.key)).toEqual(["empty", "nf"]);
    expect(cardPicks([], "mobile")).toEqual([]);
  });
  it("desktop: one still, the home or else the first screen", () => {
    expect(cardPicks(shots, "desktop").map((p) => p.shot.key)).toEqual(["home"]);
    expect(cardPicks([shots[0], shots[2]], "desktop").map((p) => p.shot.key)).toEqual(["detail"]);
    expect(cardPicks(shots, "desktop")[0].still.width).toBe(1440);
  });
  it("never borrows a still of the other device", () => {
    const webOnly = shot("a", "x", "홈", { stills: [still(1440, "x")] });
    expect(stillOn(webOnly, "desktop")?.width).toBe(1440);
    expect(stillOn(webOnly, "mobile")).toBeNull();
    expect(cardPicks([webOnly], "mobile")).toEqual([]);
  });
  it("loads the small rendition when there is one, else the still", () => {
    expect(smallSrc(still(390, "x"))).toBe("/s/390-x.thumb.jpg");
    expect(smallSrc(still(390, "x", false))).toBe("/s/390-x.jpg");
  });
});

describe("one kind of screen at a time", () => {
  const model: Pick<GalleryModel, "services" | "shots" | "devices"> = {
    services: [service("kr1"), service("kr2", { category: "education" }), service("jp1", { country: "JP" }), service("nocat", { category: null, categoryName: null })],
    shots: [
      shot("kr1", "list", "목록"),
      shot("kr1", "home", "홈"),
      shot("kr1", "web-only", "상세", { stills: [still(1440, "web-only")] }),
      shot("kr1", "salary", "화면"),
      shot("kr2", "home", "홈", { stills: [still(390, "home")] }),
      shot("kr2", "list", "목록", { stills: [still(390, "list")] }),
      shot("jp1", "home", "홈"),
      shot("nocat", "home", "홈"),
    ],
    devices: ["mobile", "desktop"],
  };
  const seen = (device: "mobile" | "desktop", type: string) => tilesOf(model, { device, type }).map((x) => `${x.service.slug}/${x.shot.key}/${x.still.width}`);

  it("lists the kinds a device has, with counts; the search results stand with the search, a type of no kind under the catch-all", () => {
    const more = { ...model, shots: [...model.shots, shot("kr2", "found", "검색 결과"), shot("kr2", "find", "검색"), shot("kr2", "map", "지도"), shot("kr2", "gone", "오류")] };
    expect(kindsOn(more, "mobile").map((k) => `${k.type} ${k.count}`)).toEqual(["홈 4", "목록 2", "검색 2", "오류 1", "화면 2"]);
    expect(kindsOn(model, "desktop").map((k) => `${k.type} ${k.count}`)).toEqual(["홈 3", "목록 1", "상세 1", "화면 1"]);
    expect(tilesOf(more, { device: "mobile", type: "검색" }).map((t) => t.shot.key)).toEqual(["found", "find"]);
    // every screen is under one kind
    expect(kindsOn(more, "desktop").reduce((n, k) => n + k.count, 0)).toBe(more.shots.filter((s) => stillOn(s, "desktop")).length);
  });
  it("shows one tile per screen of the kind on the device, services in gallery order", () => {
    expect(seen("mobile", "홈")).toEqual(["kr1/home/390", "kr2/home/390", "jp1/home/390", "nocat/home/390"]);
    expect(seen("desktop", "상세")).toEqual(["kr1/web-only/1440"]);
    expect(seen("mobile", "상세")).toEqual([]);
  });
  it("opens on the first kind of the phone screens, and keeps the kind across devices only where there is one", () => {
    expect(defaultFilter(model)).toEqual({ device: "mobile", type: "홈" });
    expect(filterFor(model, "desktop", "목록")).toEqual({ device: "desktop", type: "목록" });
    expect(filterFor(model, "mobile", "상세")).toEqual({ device: "mobile", type: "홈" });
    expect(defaultFilter({ devices: ["desktop"], shots: model.shots })).toEqual({ device: "desktop", type: "홈" });
    expect(defaultFilter({ devices: [], shots: [] })).toEqual({ device: "mobile", type: null });
  });
  it("the bare address is the default view; a kind goes by its slug", () => {
    expect(filterQuery(defaultFilter(model), model)).toBe("");
    expect(filterQuery({ device: "desktop", type: "상세" }, model)).toBe("device=desktop&type=detail");
    expect(filterQuery({ device: "mobile", type: "목록" }, model)).toBe("type=list");
  });
  it("reads a linked view back, and anything unknown as the default", () => {
    expect(parseFilter("?device=desktop&type=detail", model)).toEqual({ device: "desktop", type: "상세" });
    expect(parseFilter("?device=tv&type=landing", model)).toEqual(defaultFilter(model));
    // a type that stands under a kind goes to that kind
    expect(parseFilter("?type=search-results", { ...model, shots: [...model.shots, shot("kr2", "found", "검색 결과")] }).type).toBe("검색");
    // a kind only the other device has, and the filters of the gallery before this one
    expect(parseFilter("?type=detail", model)).toEqual(defaultFilter(model));
    expect(parseFilter("?country=kr&category=education&type=list", model)).toEqual({ device: "mobile", type: "목록" });
  });
  it("a service's screens page: the device in the query only when it is not the one the page opens on; a screen in the hash", () => {
    const both = service("a");
    expect(screensPageHref(both, "mobile")).toBe("/screens/a");
    expect(screensPageHref(both, "desktop")).toBe("/screens/a?device=desktop");
    expect(screensPageHref(both, "desktop", "home")).toBe("/screens/a?device=desktop#home");
    expect(screensPageHref(service("b", { devices: ["desktop"] }), "desktop", "home")).toBe("/screens/b#home");
  });
  it("similar services: the same category first, then the rest, in gallery order, never itself", () => {
    expect(similarServices(model, "kr1").map((s) => s.slug)).toEqual(["jp1", "kr2", "nocat"]);
    expect(similarServices(model, "nocat").map((s) => s.slug)).toEqual(["kr1", "kr2", "jp1"]);
  });
  it("services with an app as well as the web come first, then by name in the page's language", () => {
    const list = [
      { name: "원티드", platform: "web" },
      { name: "컬리", platform: "both" },
      { name: "29CM", platform: "both" },
      { name: "당근", platform: "both" },
      { name: "인프런", platform: null },
    ];
    expect(orderServices(list, "ko").map((s) => s.name)).toEqual(["29CM", "당근", "컬리", "원티드", "인프런"]);
  });
});
