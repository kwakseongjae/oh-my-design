import { describe, expect, it } from "vitest";
import { colourLine, isRound, shadeOf } from "./words";

describe("colours in words", () => {
  it("names a colour as a person would at a glance", () => {
    expect(["#ffffff", "#f2f3f6", "#868b94", "#414552", "#212124"].map((h) => shadeOf(h).tone)).toEqual(["white", "lightGrey", "grey", "darkGrey", "black"]);
    expect(["#faf9f5", "#f5f4ed", "#fafafa", "#f4f5f8", "#fffffe"].map((h) => shadeOf(h).tone)).toEqual(["cream", "cream", "white", "lightGrey", "white"]);
    expect(shadeOf("#ff6f0f")).toEqual({ family: "orange" });
    expect(shadeOf("#533afd")).toEqual({ family: "indigo" });
    expect(shadeOf("#06c755")).toEqual({ family: "green" });
  });

  it("says only the half that is recorded", () => {
    expect(colourLine("ko", { lead: "#ff6f0f", canvas: "#ffffff", text: "#212124" })).toBe("대표색은 주황입니다. 흰 바탕에 검은 글자를 씁니다.");
    expect(colourLine("ko", { lead: "#ff6f0f", canvas: "#ffffff" })).toBe("대표색은 주황입니다.");
    expect(colourLine("en", { lead: "#ff6f0f", canvas: "#ffffff", text: "#212124" })).toBe("The main color is orange, with black text on a white page.");
    expect(colourLine("en", { canvas: "#ffffff", text: "#212124" })).toBe("Black text on a white page.");
    expect(colourLine("en", { canvas: "#ffffff" })).toBeNull();
  });
});

describe("a corner in words", () => {
  it("is round from half the height on, or from 100px when the height is not known", () => {
    expect([isRound("9999px"), isRound("980px"), isRound("50%"), isRound("100px", "36px"), isRound("18px", "36px")]).toEqual([true, true, true, true, true]);
    expect([isRound("24px"), isRound("8px", "40px"), isRound("0px", "40px")]).toEqual([false, false, false]);
  });
});
