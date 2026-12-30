import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ComponentSample } from "@/lib/brand-page/recorded";
import { Sample } from "./sample";

const CSS = readFileSync(resolve(process.cwd(), "src/components/brand-page/sample.css"), "utf8");

const base = (extra: Partial<ComponentSample> = {}): ComponentSample => ({
  type: "button",
  name: "cta",
  fill: "#0066ff",
  text: "#ffffff",
  radius: "8px",
  height: "44px",
  states: [{ key: "hover", paint: { fill: "#0052cc", transform: "translateY(-2px)" } }],
  ...extra,
});

describe("Sample state attributes and CSS cascade", () => {
  it("marks each press case in data-press and never injects a fallback focus outline on the sample", () => {
    const readHtml = renderToStaticMarkup(
      <Sample
        sample={base({
          press: "read",
          states: [
            { key: "hover", paint: { fill: "#0052cc", border: "1px solid #ffffff" } },
            { key: "pressed", paint: { fill: "#003d99" } },
            { key: "focus", paint: { fill: "#f7f9fa", shadow: "0 0 0 3px #ddf3ff" } },
          ],
        })}
        word="Action"
      />,
    );
    expect(readHtml).toContain('data-press="read"');
    expect(readHtml).toContain("--a-bg:#003d99");
    expect(readHtml).toContain("--f-bg:#f7f9fa");
    expect(readHtml).not.toContain("--f-ol:");

    const unreadHtml = renderToStaticMarkup(<Sample sample={base({ press: "unread" })} word="Action" />);
    expect(unreadHtml).toContain('data-press="unread"');
    expect(unreadHtml).not.toContain("--a-bg:");

    const unrecordedHtml = renderToStaticMarkup(<Sample sample={base({ press: "unrecorded" })} word="Action" />);
    expect(unrecordedHtml).toContain('data-press="unrecorded"');
  });

  it("puts the site keyboard ring on the plate, keeps sample focus offset at 0, isolates press from hover, and lets press win over focus", () => {
    // Points 3, 10, 11: keyboard ring on the plate around the sample; sample focus has no fallback ring or 3px gap.
    expect(CSS).toContain(".kit .bp-plate:has(button.bp-pt:focus-visible){outline:2px solid var(--sq-focus);outline-offset:-3px}");
    const focusRule = CSS.match(/\.kit button\.bp-pt:focus-visible\{([^}]+)\}/)?.[1] ?? "";
    expect(focusRule).toContain("outline:var(--f-ol,none)");
    expect(focusRule).toContain("outline-offset:var(--f-oo,0)");
    expect(focusRule).not.toContain("var(--sq-focus)");

    // Points 1 & 2: read and unread press fall back to rest (never hover); unrecorded press is not overridden by :active.
    const activeRule = CSS.match(/\.kit button\.bp-pt\[data-press="read"\]:active,\.kit button\.bp-pt\[data-press="unread"\]:active\{([^}]+)\}/)?.[1] ?? "";
    expect(activeRule).toContain("background:var(--a-bg,var(--bg,transparent))");
    expect(activeRule).toContain("transform:var(--a-tf,none)");
    expect(activeRule).not.toContain("--h-");
    expect(CSS).not.toContain('[data-press="unrecorded"]:active');

    // Point 9: focused + pressed lets press win each property while focus keeps what press does not name.
    const bothRule = CSS.match(/\.kit button\.bp-pt\[data-press="read"\]:focus-visible:active,\.kit button\.bp-pt\[data-press="unread"\]:focus-visible:active\{([^}]+)\}/)?.[1] ?? "";
    expect(bothRule).toContain("background:var(--a-bg,var(--f-bg,var(--bg,transparent)))");
    expect(bothRule).toContain("outline:var(--a-ol,var(--f-ol,none))");
    expect(bothRule).toContain("transform:var(--a-tf,var(--f-tf,none))");

    // Reduced motion disables transform on every interactive selector.
    const reduced = CSS.slice(CSS.indexOf("@media (prefers-reduced-motion:reduce)"));
    expect(reduced).toContain(":hover");
    expect(reduced).toContain(":focus-visible");
    expect(reduced).toContain('[data-press="read"]:focus-visible:active');
    expect(reduced).toContain("{transform:none}");
  });
});
