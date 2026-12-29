import { describe, expect, it } from "vitest";
import {
  cardsOn,
  deviceOf,
  devicesOf,
  isBlackOrWhite,
  stillOn,
  type ScreenCard,
} from "./model";

const card = (key: string, type: string, extra: Partial<ScreenCard> = {}): ScreenCard => ({
  key,
  type,
  title: key,
  state: null,
  blocked: false,
  masked: false,
  stills: [
    { width: 1440, still: `/s/1440-${key}.jpg`, thumb: null, full: null },
    { width: 390, still: `/s/390-${key}.jpg`, thumb: null, full: null },
  ],
  ...extra,
});

const cards = [
  card("home", "홈"),
  card("event", "이벤트"),
  card("not-found", "오류"),
  card("search-empty", "검색 결과", { state: "빈 상태" }),
  card("detail", "상세", { blocked: true, stills: [] }),
  card("search", "검색 결과"),
];

describe("black and white", () => {
  it("are recognised in any spelling (the colour counts leave them out)", () => {
    expect(["#000", "#000000", "#FFFFFF", " #fff "].every(isBlackOrWhite)).toBe(true);
    expect(isBlackOrWhite("#111111")).toBe(false);
  });
});

describe("one device at a time", () => {
  it("names a width by its device: under 1024 is mobile", () => {
    expect([deviceOf(390), deviceOf(1023), deviceOf(1024), deviceOf(1440)]).toEqual(["mobile", "mobile", "desktop", "desktop"]);
  });
  it("takes the still of the chosen device and never the other's", () => {
    const c = cards[0];
    expect(stillOn(c, "desktop")?.width).toBe(1440);
    expect(stillOn(c, "mobile")?.width).toBe(390);
    const one = card("x", "홈", { stills: [{ width: 1440, still: "/s/x.jpg", thumb: null, full: null }] });
    expect(stillOn(one, "mobile")).toBeNull();
  });
  it("a device shows the screens with a still on it, and the blocked ones, which say so on either device", () => {
    const one = card("x", "홈", { stills: [{ width: 1440, still: "/s/x.jpg", thumb: null, full: null }] });
    const list = [...cards, one];
    expect(cardsOn(list, "mobile").map((c) => c.key)).toEqual(["home", "event", "not-found", "search-empty", "detail", "search"]);
    expect(cardsOn(list, "desktop").map((c) => c.key)).toContain("x");
    expect(devicesOf(list)).toEqual(["mobile", "desktop"]);
    expect(devicesOf([one])).toEqual(["desktop"]);
  });
});
