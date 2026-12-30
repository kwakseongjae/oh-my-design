import { describe, expect, it } from "vitest";
import { colourLabel } from "./colour-words";

const both = (key: string, hex = "#767676", canvas?: string) => (["en", "ko"] as const).map((l) => colourLabel(l, key, hex, canvas)?.replaceAll("\u00ad", "") ?? null);

describe("a colour key in plain words", () => {
  it("says every word of the key, the thing last and its state after it", () => {
    expect(both("primary")).toEqual(["Primary", "대표"]);
    expect(both("primary-hover")).toEqual(["Primary hover", "대표 올림"]);
    expect(both("brand-tint")).toEqual(["Pale brand", "옅은 브랜드색"]);
    expect(both("text-muted")).toEqual(["Muted text", "흐린 글자"]);
    expect(both("foreground-strong")).toEqual(["Strong text", "진한 글자"]);
    expect(both("surface-subtle")).toEqual(["Subtle surface", "은은한 면"]);
    expect(both("android-primary")).toEqual(["Android primary", "안드로이드 대표"]);
    expect(both("action-blue")).toEqual(["Action blue", "동작 파랑"]);
    expect(both("grey500")).toEqual(["Gray 500", "회색 500"]);
    expect(both("on-primary", "#ffffff")).toEqual(["On primary", "대표 위 글자"]);
    expect(both("textMuted")).toEqual(both("text-muted"));
    expect(both("text-body")).toEqual(both("body"));
  });

  it("does not turn a manner into a role: muted is a muted colour, not muted text", () => {
    expect(both("muted")).toEqual(["Muted color", "흐린 색"]);
  });

  it("names nothing it would have to guess: an unknown word, two hues, or text nobody could read", () => {
    expect(both("sandstone")).toEqual([null, null]);
    expect(both("kintone-yellow")).toEqual([null, null]);
    expect(both("slate-blue")).toEqual([null, null]);
    // "body" is text in one file and the page itself in another.
    expect(both("body", "#ffffff", "#ffffff")).toEqual([null, null]);
    expect(both("text-inverse", "#ffffff", "#ffffff")).toEqual(["Inverse text", "반전 글자"]);
  });
});
