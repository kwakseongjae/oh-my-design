import { describe, expect, it } from "vitest";
import { agentMessage, colourLine, colourRole, shadeOf, sourceLine } from "./words";

describe("colours in words", () => {
  it("names a colour as a person would at a glance", () => {
    expect(["#ffffff", "#f2f3f6", "#868b94", "#414552", "#212124"].map((h) => shadeOf(h).tone)).toEqual(["white", "lightGrey", "grey", "darkGrey", "black"]);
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

  it("translates a role name only when it can be nothing else", () => {
    expect(colourRole("ko", "primary", "#ff6f0f").label).toBe("대표");
    expect(colourRole("ko", "marketing", "#ff6600").label).toBe("marketing");
    // "muted" is text in one file and a ground in another; near-white on white is not text.
    expect(colourRole("ko", "muted", "#868b94").label).toBe("흐린 글자");
    expect(colourRole("ko", "muted", "#f7f7f7").label).toBe("muted");
    expect(colourRole("en", "primary", "#ff6f0f").label).toBe("primary");
  });
});

describe("where the values come from", () => {
  it("names the sites and the day, and says when no screens are collected", () => {
    expect(sourceLine("ko", { hosts: ["line.me"], checked: "2026-09-19", screens: false })).toBe("line.me에서 확인했습니다. 마지막으로 확인한 날은 2026년 9월 19일입니다. 실제 화면은 아직 모으지 않았습니다.");
    expect(sourceLine("en", { hosts: ["a.com", "b.com", "c.com", "d.com"], checked: "2026-09-19", screens: true })).toBe("Checked on a.com, b.com, c.com and 1 more, last on 2026-09-19.");
    expect(sourceLine("en", { hosts: [], checked: null, screens: true })).toBeNull();
  });
});

describe("the text for an agent", () => {
  const value = (role: string, v: string) => ({ role, path: role, value: v });
  const base = { name: "LINE", lead: "#06c755", verified: true, raw: "https://oh-my-design.kr/line/design.md" };
  const button = { place: null, fill: "#06c755", label: "#ffffff", height: "36px", radius: "5px", size: null, weight: null };

  it("carries the values themselves and leaves out what is not recorded", () => {
    const text = agentMessage("ko", { ...base, brief: { values: [value("canvas", "#ffffff"), value("text", "#000000"), value("body_size", "16px")] } as never, buttons: [button] });
    expect(text.split("\n")).toEqual([
      "LINE의 디자인을 이 값으로 기억해 줘.",
      "바탕 #ffffff, 글자 #000000, 강조 #06c755",
      "버튼 #06c755, 글자 #ffffff, 높이 36px, 모서리 5px",
      "본문 16px",
      "여기 없는 값은 확인되지 않은 것이니 지어내지 말고 알려 줘.",
      "더 필요하면 읽기: https://oh-my-design.kr/line/design.md",
    ]);
  });

  it("warns about a reference nobody re-checked, and does not repeat the text colour as the accent", () => {
    const text = agentMessage("en", { ...base, lead: "#000000", verified: false, brief: { values: [value("text", "#000000"), value("face", "System")] } as never, buttons: [] });
    expect(text).toContain("These values have not been re-checked.");
    expect(text).toContain("Text #000000\n");
    expect(text).not.toContain("accent");
    expect(text).toContain("In the device's system font");
  });
});
