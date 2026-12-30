import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { AgentChooser } from "@/components/connect/controls";
import { COPY_SAID } from "@/components/kit/copy-said";
import * as pick from "@/components/kit/use-pick";
import { AGENTS, handoverOf } from "@/data/agents";
import { listAddress } from "./list-view";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("S5: a search or a field drops the older filters from the address, and an old sort goes", () => {
  const at = (path: string, field = false) => listAddress("https://example.org/design-systems" + path, field).href.slice("https://example.org/design-systems".length);
  expect(at("?region=JP&q=toss")).toBe("?q=toss");
  expect(at("?region=JP&domain=fintech&utm_source=x", true)).toBe("?utm_source=x");
  expect(at("?region=JP&collection=cjk&sort=views")).toBe("?region=JP&collection=cjk");
  expect(at("?q=toss#finance", true)).toBe("?q=toss#finance");
});

it("S6: broken fragments on arrival and hashchange mean no selection, and the next valid one works", () => {
  const win = Object.assign(new EventTarget(), { location: new URL("https://example.org/logos#%") });
  vi.stubGlobal("window", win);
  const read = vi.fn();
  const stop = pick.watchHash(read);
  for (const hash of ["#%E0%A4", "#%74oss"]) {
    win.location.hash = hash;
    win.dispatchEvent(new Event("hashchange"));
  }
  stop();
  win.dispatchEvent(new Event("hashchange"));
  expect(read.mock.calls).toEqual([[""], [""], ["toss"]]);
});

it("L2: arrow selection replaces only the fragment and navigation reads it again", () => {
  const location = new URL("https://example.org/connect?from=home#codex");
  const replaceState = vi.fn((_, __, url) => { location.href = new URL(url, location).href; });
  const win = Object.assign(new EventTarget(), { location, history: { replaceState } });
  vi.stubGlobal("window", win);
  const hook = vi.spyOn(pick, "usePick");
  const choices = AGENTS.map((a) => ({ give: handoverOf(a, "en"), name: a.id, way: "", picture: null, tile: null, how: null }));
  renderToStaticMarkup(<AgentChooser choices={choices} start={0} label="Agent" said={COPY_SAID.en} />);
  const read = vi.fn();
  const stop = pick.watchHash(read);
  const index = choices.findIndex((c) => c.give.agent === "muse");
  hook.mock.calls[0][2]!(index, "arrow");
  expect(replaceState).toHaveBeenCalledTimes(1);
  expect(location.href).toBe("https://example.org/connect?from=home#muse");
  for (const hash of ["#codex", "#muse"]) {
    location.hash = hash;
    win.dispatchEvent(new Event("popstate"));
  }
  expect(read.mock.calls).toEqual([["codex"], ["codex"], ["muse"]]);
  stop();
});
