/**
 * What the site's own stylesheet calls the values of a control: which custom property its fill, ink, corner and size come
 * from, by the rule that sets them. Two names can hold one value (five of Naver's hold #03a94d), so a name says something
 * about a button only when the button's rule uses it. Read through the browser's own rule matching (CSS.getMatchedStylesForNode),
 * which also sees stylesheets of another origin. One load for a screen; nothing is pressed. `now` is false where the rule names a value
 * the control does not have at the moment: a button that is switched off still carries the rule of the one that is on.
 */
import { launchBrowser, phoneAgent, refusal } from "../../web/scripts/lib/open-browser.mjs";

const FIELDS = { "background-color": "fill", background: "fill", color: "ink", "border-radius": "corner", height: "height", "min-height": "height", "font-size": "size", "font-weight": "weight" };

/** @param {{ url: string, locale: string, viewport?: string }} screen @param {Map<string, { path: string, label: string, raw: any }>} controls */
export async function bindingsOf({ url, locale, viewport = "phone" }, controls) {
  const browser = await launchBrowser(), out = {};
  try {
    const phone = viewport === "phone";
    const context = await browser.newContext({ locale, viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 1000 }, ...(phone ? { deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: phoneAgent(browser) } : {}) });
    const page = await context.newPage(), answer = await page.goto(url, { waitUntil: "load", timeout: 45000 });
    if (refusal({ status: answer?.status(), headers: answer?.headers(), title: await page.title() })) return out;
    await page.waitForTimeout(4000);
    const session = await context.newCDPSession(page);
    await session.send("DOM.enable"); await session.send("CSS.enable");
    const { root } = await session.send("DOM.getDocument", { depth: 0 });
    for (const [key, { path, label, raw }] of controls) {
      // The path is the probe's: tag, id and two classes a level. The words tell which of several it is.
      const selector = path.split(" > ").map((step) => step.replace(/(?<=[.#])[^.#]+/g, (name) => name.replace(/[^\w-]/g, (c) => `\\${c}`))).join(" > ");
      const marked = await page.evaluate(([selector, words, inner, key]) => {
        const norm = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
        let all; try { all = [...document.querySelectorAll(selector)]; } catch { return []; }
        const element = all.find((e) => [e.textContent, e.getAttribute("aria-label"), e.getAttribute("placeholder")].some((t) => norm(t).startsWith(words))) ?? (all.length === 1 && !words ? all[0] : null);
        if (!element) return [];
        element.setAttribute("data-fill", key);
        const text = inner && [...element.querySelectorAll("*")].find((e) => norm(e.textContent) === inner && !e.children.length);
        if (text) text.setAttribute("data-fill-label", key);
        return text ? ["data-fill", "data-fill-label"] : ["data-fill"];
      }, [selector, label, /\[(.*)\]$/.exec(raw.rest?.label?.k ?? "")?.[1] ?? "", key]);
      for (const mark of marked) {
        const { nodeId } = await session.send("DOM.querySelector", { nodeId: root.nodeId, selector: `[${mark}="${key}"]` });
        if (!nodeId) continue;
        const { matchedCSSRules } = await session.send("CSS.getMatchedStylesForNode", { nodeId }), last = {};
        // In the order of the cascade: the last one that sets a property is the one that counts.
        for (const { rule } of matchedCSSRules) for (const { name, value, text, important = false } of rule.style.cssProperties) {
          if (text && FIELDS[name] && (important || !last[FIELDS[name]]?.important)) last[FIELDS[name]] = { value, important, rule: rule.selectorList.text.slice(0, 80), property: name };
        }
        for (const [field, { value, rule, property }] of Object.entries(last)) {
          const name = /^var\((--[\w-]+)/.exec(value.trim())?.[1], label = mark === "data-fill-label";
          if (!name || (label && !["ink", "size", "weight"].includes(field))) continue;
          const now = await page.evaluate(([mark, key, property, name]) => {
            const element = document.querySelector(`[${mark}="${key}"]`), long = property === "background" ? "background-color" : property === "border-radius" ? "border-top-left-radius" : property;
            const probe = element.parentElement.appendChild(document.createElement("i"));
            probe.style.cssText = `position:absolute;visibility:hidden;transition:none;${long}:var(${name})`;
            const same = getComputedStyle(probe).getPropertyValue(long) === getComputedStyle(element).getPropertyValue(long);
            probe.remove();
            return same;
          }, [mark, key, property, name]);
          (out[key] ??= {})[field] = { name, css: `${rule} { ${property}: ${value.trim()} }`, now };
        }
      }
    }
    return out;
  } finally { await browser.close(); }
}
