import { describe, expect, it } from "vitest";
import { parseFrontmatter } from "./frontmatter";

const VALID = `---
title: "v2.0.0 — a system: held"
description: "Why it exists"
date: 2026-08-20
tags: [release, ai]
---

Body starts here.
`;

describe("frontmatter", () => {
  it("reads the four fields and hands back the body", () => {
    const { data, body } = parseFrontmatter(VALID, "test.md");
    // A colon inside the value must survive — only the first one separates.
    expect(data.title).toBe("v2.0.0 — a system: held");
    expect(data.description).toBe("Why it exists");
    expect(data.date).toBe("2026-08-20");
    expect(data.tags).toEqual(["release", "ai"]);
    expect(body).toBe("Body starts here.");
  });

  it("names the file in every failure", () => {
    expect(() => parseFrontmatter("no frontmatter", "post.md")).toThrow(/post\.md.*missing frontmatter/);
    expect(() => parseFrontmatter("---\ntitle: x\n", "post.md")).toThrow(/unterminated/);
  });

  it("rejects a post that would render blank or sort wrong", () => {
    const without = (key: string) =>
      VALID.split("\n").filter((line) => !line.startsWith(`${key}:`)).join("\n");
    expect(() => parseFrontmatter(without("title"), "post.md")).toThrow(/missing required.*title/);
    expect(() => parseFrontmatter(without("date"), "post.md")).toThrow(/missing required.*date/);
    expect(() => parseFrontmatter(VALID.replace("2026-08-20", "Aug 20"), "post.md")).toThrow(/YYYY-MM-DD/);
    expect(() => parseFrontmatter(VALID.replace("[release, ai]", "[]"), "post.md")).toThrow(/tags must not be empty/);
    expect(() => parseFrontmatter(VALID.replace("[release, ai]", "release"), "post.md")).toThrow(/inline list/);
  });

  it("reads an optional correction date, and leaves it out when absent", () => {
    expect(parseFrontmatter(VALID, "post.md").data).not.toHaveProperty("updated");
    const corrected = VALID.replace("date: 2026-08-20\n", "date: 2026-08-20\nupdated: \"2026-10-21\"\n");
    expect(parseFrontmatter(corrected, "post.md").data.updated).toBe("2026-10-21");
    const sameDay = VALID.replace("date: 2026-08-20\n", "date: 2026-08-20\nupdated: 2026-08-20\n");
    expect(parseFrontmatter(sameDay, "post.md").data.updated).toBe("2026-08-20");
  });

  it("rejects a correction date that is malformed or before publication", () => {
    const withUpdated = (value: string) =>
      VALID.replace("date: 2026-08-20\n", `date: 2026-08-20\nupdated: ${value}\n`);
    expect(() => parseFrontmatter(withUpdated("Oct 21"), "post.md")).toThrow(/post\.md.*updated must be YYYY-MM-DD/);
    expect(() => parseFrontmatter(withUpdated("2026-08-19"), "post.md")).toThrow(/earlier than date/);
  });

  it("rejects a typo'd key instead of dropping it", () => {
    expect(() => parseFrontmatter(VALID.replace("tags:", "tag:"), "post.md")).toThrow(/unknown frontmatter key "tag"/);
  });
});

describe("article findings and measurements", () => {
  const answer = "answerValue: 16px\nanswerText: One finding.";
  const record = [
    "measured: 2026-08-19", "dataFolder: docs/research/example/",
    "calculationScript: scripts/blog/count.mjs", "figureScript: figures.py",
  ].join("\n");
  const parse = (extra: string) => parseFrontmatter(VALID.replace("tags:", `${extra}\ntags:`), "example.md");

  it("keeps the two groups independent and optional", () => {
    expect(parse("").data).not.toHaveProperty("answer");
    expect(parse(answer).data).not.toHaveProperty("measurement");
    expect(parse(answer + "\nanswerNote: Extra.").data.answer).toEqual({
      value: "16px", text: "One finding.", note: "Extra.",
    });
    expect(parse(record).data).not.toHaveProperty("answer");
    expect(parse(record).data.measurement).toEqual({
      date: "2026-08-19", folder: "docs/research/example/",
      calculation: "scripts/blog/count.mjs", figures: "figures.py",
    });
  });

  it.each([
    "answerNote: Just a note", "answerValue: 16px", "answerText: 16px",
    answer.replace("16px", '""'), answer.replace("16px", "[16px]"),
    answer + "\nanswerValue: 14px", "measured: 2026-08-19",
    record.replace("08-19", "02-30"), record.replace("08-19", "08/19"),
    record.replace("08-19", "08-21"), record.replace("docs/", "../"),
    record.replace("figures.py", "https://example.org/x"), record.replace("count.mjs", " "),
  ])("rejects incomplete or malformed fields (%s)", (extra) => {
    expect(() => parse(extra)).toThrow(/example\.md/);
  });
});
