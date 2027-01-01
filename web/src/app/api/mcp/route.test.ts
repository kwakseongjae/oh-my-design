import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { AjvJsonSchemaValidator } from "@modelcontextprotocol/sdk/validation/ajv";
import type { JsonSchemaType } from "@modelcontextprotocol/sdk/validation/types.js";
import { z } from "zod";
import { inputs, outputs, annotations, titles, CATALOG, MARK_AND_SCREEN_TOOLS, NOTICE, SCREEN_USE, type ToolName } from "@/lib/mcp/contracts";
import { LOGO_FORMATS, LOGO_INDEX, LOGO_KINDS } from "@/lib/logo-index.server";
import { MAX_RESPONSE_BYTES } from "@/lib/mcp/response";
import { TEXT_JSON_LIMIT } from "@/lib/mcp/text";
import { getComponentStates } from "@/lib/mcp/catalog";
import { getLogo, searchLogos } from "@/lib/mcp/logo";
import { ALLOWED_ORIGINS, MAX_PICTURES, MAX_REQUESTS, MAX_REQUESTS_DAY, mcpRateLimit } from "@/lib/mcp/operations";
import { MAX_IMAGE_CHARS } from "@/lib/mcp/screen-image";
import { COMMITTED_MANIFEST, getScreenContext, servicesOf } from "@/lib/mcp/screens";
import { typeParam } from "@/lib/screens/screen-types";
import { REGISTRY } from "@/data/registry.generated";
import { REFERENCE_QUALITY } from "@/data/reference-quality.generated";

const mocks = vi.hoisted(() => ({
  scheduled: [] as (() => unknown)[],
  counters: [] as unknown[][],
  windows: new Map<string, number>(),
  failRedis: false,
  // The catalog builds its term index at import, so the fixture is set here, before any import runs.
  descriptors: { model: "test", prompt_version: 1, entries: { toss: { hash: "t", terms: { en: ["calm", "blue", "fintech app"], ko: ["차분한"], ja: ["落ち着いた"], zh: ["沉穩"] } } } },
}));
vi.mock("@/data/search-descriptors.generated.json", () => ({ default: mocks.descriptors }));
vi.mock("next/server", () => ({ after: (fn: () => unknown) => mocks.scheduled.push(fn) }));
vi.mock("@/lib/kv", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/kv")>(),
  getRedis: () => ({
    hincrby: async (...args: unknown[]) => { mocks.counters.push(["hincrby", ...args]); if (mocks.failRedis) throw new Error("unavailable"); return 1; },
    expire: async (...args: unknown[]) => { mocks.counters.push(["expire", ...args]); if (mocks.failRedis) throw new Error("unavailable"); return 1; },
    eval: async (script: string, keys: string[], args: unknown[]) => {
      expect(script).toContain("'INCRBY', KEYS[1], ARGV[2]");
      if (mocks.failRedis) throw new Error("unavailable");
      mocks.counters.push(["eval", ...keys, ...args]);
      for (const key of keys) mocks.windows.set(key, (mocks.windows.get(key) ?? 0) + Number(args[1]));
      return [mocks.windows.get(keys[0]), 60, mocks.windows.get(keys[1])];
    },
  }),
}));
const { GET, POST, DELETE, OPTIONS } = await import("./route");

beforeEach(() => {
  mocks.scheduled.length = 0;
  mocks.counters.length = 0;
  mocks.windows.clear();
  mocks.failRedis = false;
  vi.stubEnv("OMD_KV_REST_API_TOKEN", "contract-test-secret");
  vi.stubGlobal("fetch", vi.fn(() => { throw new Error("MCP tools must not make external requests"); }));
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

async function rpc(method: string, params?: object, headers?: HeadersInit) {
  const request = new Request("http://localhost:3517/api/mcp", {
    method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", ...headers },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, ...(params ? { params } : {}) }),
  });
  const response = await POST(request);
  const text = await response.text();
  expect(Buffer.byteLength(text)).toBeLessThanOrEqual(MAX_RESPONSE_BYTES);
  return { response, body: JSON.parse(text) };
}
const validators = new Map<ToolName, ReturnType<AjvJsonSchemaValidator["getValidator"]>>();
function contract(name: ToolName) {
  if (!validators.has(name)) validators.set(name, new AjvJsonSchemaValidator().getValidator(z.toJSONSchema(outputs[name], { target: "draft-7" }) as JsonSchemaType));
  return validators.get(name)!;
}
async function tool(name: ToolName, args: object) {
  const { response, body } = await rpc("tools/call", { name, arguments: args });
  expect(response.status).toBe(200);
  const result = body.result as CallToolResult;
  // tools/list only says "an object"; every answer is held here to the whole contract, with no field it does not name.
  if (!result.isError) expect(contract(name)(result.structuredContent)).toMatchObject({ valid: true });
  if (name === "get_design_brief" && !result.isError) {
    // The brief is already the short form: its text part is the brief itself.
    expect((result.content[0] as { text: string }).text).toBe((result.structuredContent as { brief: string }).brief);
    return result;
  }
  expect(result).toBeDefined();
  expect(result.structuredContent).toMatchObject({ catalog: CATALOG, notice: NOTICE });
  expect(result.content[0].type).toBe("text");
  // A small result is repeated as JSON text; a large one is sent once, with a short text that says so.
  const { text } = result.content[0] as { text: string };
  if (Buffer.byteLength(JSON.stringify(result.structuredContent)) <= TEXT_JSON_LIMIT) expect(JSON.parse(text)).toEqual(result.structuredContent);
  else expect(text.length).toBeLessThan(JSON.stringify(result.structuredContent).length);
  return result;
}
function noNulls(value: unknown): void {
  expect(value).not.toBeNull();
  if (Array.isArray(value)) value.forEach(noNulls);
  else if (value && typeof value === "object") Object.values(value).forEach(noNulls);
}
type ReferenceTool = "search_references" | "get_reference" | "get_design_md" | "get_tokens" | "get_component_states" | "compare_references";
async function flushCounters() { await Promise.all(mocks.scheduled.splice(0).map((callback) => callback())); }

it("initializes statelessly and lists exactly the thirteen read-only tools with input and output schemas", async () => {
  const init = await rpc("initialize", { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "contract-test", version: "1" } });
  expect(init.response.status).toBe(200);
  expect(init.response.headers.has("mcp-session-id")).toBe(false);
  expect(init.body.result.serverInfo).toEqual({ name: "oh-my-design", version: "2.5.0" });
  expect(init.body.result.instructions).toContain("get_design_brief");
  const { body } = await rpc("tools/list");
  expect(body.result.tools.map((item: { name: string }) => item.name)).toEqual(Object.keys(inputs));
  expect(body.result.tools).toHaveLength(13);
  for (const item of body.result.tools) {
    expect(item.annotations).toEqual({ ...annotations, title: titles[item.name as ToolName] });
    expect(item.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false });
    expect(item.inputSchema.type).toBe("object");
    expect(item.outputSchema.type).toBe("object");
  }
});

describe("get_design_brief", () => {
  it("answers the text of /<id>/brief.md with the path of every value, within 1,000 characters", async () => {
    const result = await tool("get_design_brief", { id: "toss" });
    const data = outputs.get_design_brief.parse(result.structuredContent);
    noNulls(data);
    expect(data.brief.length).toBeLessThanOrEqual(1000);
    expect(data.values).toContainEqual({ role: "button_fill", path: "components.tds-button.backgroundColor", value: "#3182f6" });
    expect(data.reference.status).toBe("verified_v2");
    const { GET: page } = await import("@/app/b/[lang]/[id]/route");
    expect(await (await page(new Request("https://oh-my-design.kr/toss/brief.md"), { params: Promise.resolve({ lang: "en", id: "toss" }) })).text()).toBe(data.brief);
  });

  it("takes a purpose and a language, names what it leaves out and refuses an unknown id", async () => {
    const slides = outputs.get_design_brief.parse((await tool("get_design_brief", { id: "airbnb", for: "slides", lang: "ko" })).structuredContent);
    expect(slides).toMatchObject({ for: "slides", lang: "ko", not_in_brief: expect.arrayContaining(["main_button"]) });
    expect(slides.brief).toContain("슬라이드");
    const unknown = await tool("get_design_brief", { id: "toss-bank" });
    expect(unknown.structuredContent).toMatchObject({ error: { code: "unknown_reference" } });
    expect((await rpc("tools/call", { name: "get_design_brief", arguments: { id: "toss", for: "tattoo" } })).body.result.isError).toBe(true);
  });
});

describe("get_logo", () => {
  const logo = async (id: string) => outputs.get_logo.parse((await tool("get_logo", { id })).structuredContent);

  it("gives the held SVGs with source, licence, whose they are and how to ask for removal", async () => {
    const data = await logo("karrot");
    noNulls(data);
    expect(data.logos.find((l) => l.default)).toMatchObject({ variant: "symbol", url: "https://oh-my-design.kr/brand-svg/karrot/symbol.svg", source_url: "https://www.daangn.com" });
    for (const l of data.logos) expect(existsSync(join(process.cwd(), "public", new URL(l.url).pathname))).toBe(true);
    expect(data.ownership).toContain("belongs to Karrot");
    expect(data.removal.url).toContain("brand-owner.yml");
    expect(data).not.toHaveProperty("guideline_url"); // only the home page is recorded
    expect(data.absent).toContain("guideline_url");
    expect((await logo("11st")).guideline_url).toBe("https://www.11stcorp.com/brand");
  });

  it.each([["line", "https://line.me/ja/logo", "company's own, no licence found"], ["cybozu", "https://cybozu.co.jp/logotypes/", "company asks for permission first"], ["loglass", "https://www.loglass.co.jp/press-kit", "company asks for permission first"]])("gives %s's file with its rule", async (id, guideline, status) => {
    const data = await logo(id);
    expect(data).not.toHaveProperty("withheld");
    expect(data.guideline_url).toBe(guideline);
    expect(data.logos).toMatchObject([{ variant: "combined", default: true, url: `https://oh-my-design.kr/brand-svg/${id}/combined.svg`, terms: { status, rule: expect.any(String), rule_url: expect.stringMatching(/^https:/) } }]);
  });

  it.each([["kintone", "https://cybozu.co.jp/logotypes/"], ["google", "https://about.google/brand-resource-center/guidance/"]])("gives %s's guideline and no file, as the pages do", async (id, guideline) => {
    const data = await logo(id);
    expect(data.logos).toEqual([]);
    expect(data).not.toHaveProperty("icon");
    expect(data.guideline_url).toBe(guideline);
    expect(data.withheld).toContain("permission");
    expect(JSON.stringify(data)).not.toMatch(/brand-svg|logos\/icons/);
  });

  it("answers every reference on the contract, and says absent when nothing is held", () => {
    let none = 0;
    for (const { id } of REGISTRY) {
      const data = outputs.get_logo.parse(getLogo({ id }));
      noNulls(data);
      if (!data.logos.length) expect(data.absent).toContain("logos");
      if (!data.logos.length && !data.icon) none++;
      for (const l of data.logos) expect(l.url).toMatch(/^https:\/\/oh-my-design\.kr\/brand-svg\/.+\.svg$/);
    }
    expect(none).toBeGreaterThan(0);
  });

  it("carries each file's size and terms, and knows the companies the collection holds without a reference", async () => {
    const notion = await logo("notion");
    expect(notion.icon!.terms).toMatchObject({ status: "company asks for permission first", rule_url: expect.stringContaining("Notion-Trademark-Usage-Guidelines") });
    expect(notion.guideline_url).toBe(notion.icon!.terms.rule_url);
    const asus = await logo("asus");
    expect(asus.logos[0]).toMatchObject({ width: 400, height: 84, terms: { status: "company's own, no licence found" } });
    expect(asus.reference).toEqual({ id: "asus", name: "ASUS" });
    expect((await tool("get_logo", { id: "oracle" })).structuredContent).toMatchObject({ error: { code: "unknown_reference", message: expect.stringContaining("search_logos") } });
  });
});

describe("search_logos", () => {
  const search = async (args: object) => outputs.search_logos.parse((await tool("search_logos", args)).structuredContent);
  const ids = (companies: { id: string }[]) => companies.map((c) => c.id);

  it("gives several companies at once, by their names in any language, each file with address, format, source and terms", async () => {
    const data = await search({ names: ["당근", "Toss", "トヨタ", "kakao bank", "ohouse", "ASUS", "수파베이스", "Notion"] });
    noNulls(data);
    expect(ids(data.companies)).toEqual(["karrot", "toss", "toyota", "kakaobank", "ohouse", "asus", "supabase", "notion"]);
    expect(data.total).toBe(8);
    expect(data.companies[3].asked).toEqual(["kakao bank"]);
    expect((await search({ names: ["토스", "Toss"] })).companies.map((c) => [c.id, c.asked])).toEqual([["toss", ["토스", "Toss"]]]);
    for (const file of data.companies.flatMap((c) => c.files)) {
      expect(file.url.endsWith(`.${file.format}`)).toBe(true);
      expect(file.source && file.terms.status).toBeTruthy();
    }
    expect(data.removal.url).toContain("brand-owner.yml");
    expect(data).not.toHaveProperty("not_found");
  });

  it("gives every name its own outcome: withheld, known without a file, or not found", async () => {
    const data = await search({ names: ["구글", "하나은행", "Oracle", "토스증", "Notion"], format: "svg" });
    expect(data.companies).toEqual([]);
    expect(data.withheld).toMatchObject([{ asked: ["구글"], id: "google", rule_url: "https://about.google/brand-resource-center/guidance/" }]);
    expect(data.no_file).toMatchObject([{ asked: ["하나은행"], id: "hana" }, { asked: ["Notion"], id: "notion", held_instead: ["app_icon png"] }]);
    expect(data.not_found![0]).toEqual({ asked: "Oracle" });
    expect(ids(data.not_found![1].similar!)).toContain("toss-securities");
  });

  it("narrows by country, category, kind and format, drawn logos first, and counts what the limit left out", async () => {
    const data = await search({ country: ["Korea"], category: ["fintech"], limit: 8 });
    expect(data.companies).toHaveLength(8);
    expect(data.total).toBeGreaterThan(8);
    for (const c of data.companies) expect(c).toMatchObject({ country: "KR", category: "fintech" });
    const drawn = data.companies.map((c) => c.files.some((f) => f.kind !== "app_icon"));
    expect(drawn).toEqual([...drawn].sort((a, b) => Number(b) - Number(a)));
    expect((await search({ country: ["kr"], category: ["fintech"], limit: 8 })).companies).toEqual(data.companies);
    for (const c of (await search({ kind: "symbol", format: "svg", limit: 20 })).companies) for (const f of c.files) expect(f).toMatchObject({ kind: "symbol", format: "svg" });
    expect((await tool("search_logos", { country: ["Atlantis"] })).structuredContent).toMatchObject({ error: { code: "unknown_country", message: expect.stringContaining("KR") } });
  });

  it("never gives a file of a withheld company, whatever is asked", () => {
    const withheld = LOGO_INDEX.filter((e) => e.withheld);
    const answers = [
      searchLogos({ names: withheld.flatMap((e) => [e.id, e.name]) }),
      ...withheld.flatMap((e) => LOGO_KINDS.flatMap((kind) => LOGO_FORMATS.map((format) => searchLogos({ country: [e.country], kind, format, limit: 20 })))),
      ...withheld.map((e) => getLogo({ id: e.id })),
    ];
    for (const { id } of withheld) expect(JSON.stringify(answers)).not.toMatch(new RegExp(`(brand-svg|logos/icons)/${id}[/.]`));
    expect(ids(searchLogos({ country: ["JP"] }).withheld!)).toEqual(["kintone"]);
  });

  it("stays small enough for its text to be the whole answer when nothing is narrowed", () => {
    for (const country of new Set(LOGO_INDEX.map((e) => e.country))) expect(Buffer.byteLength(JSON.stringify(searchLogos({ country: [country] })))).toBeLessThanOrEqual(TEXT_JSON_LIMIT);
  });
});

it("names in one list every tool that hands out marks or screens", () => {
  expect([...MARK_AND_SCREEN_TOOLS]).toEqual(Object.keys(inputs).filter((name) => /logo|screen/.test(name)));
});

describe("Accept", () => {
  const raw = (accept?: string) => POST(new Request("http://localhost:3517/api/mcp", {
    method: "POST", headers: { "content-type": "application/json", ...(accept === undefined ? {} : { accept }) },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_tokens", arguments: { id: "toss", groups: ["rounded"] } } }),
  }));

  it.each([undefined, "*/*", "application/json", "application/*", "text/html, */*;q=0.8", "application/json, text/event-stream"])("answers plain JSON for %s", async (accept) => {
    const response = await raw(accept);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(JSON.stringify(await response.json())).toContain("4px");
  });

  it("answers one event for a client that takes only a stream", async () => {
    const response = await raw("text/event-stream");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/event-stream");
    const body = await response.text();
    expect(body).toMatch(/^event: message\ndata: \{.*\}\n\n$/);
    expect(JSON.parse(body.slice(body.indexOf("data: ") + 6)).result.structuredContent.reference.id).toBe("toss");
  });

  it("still refuses a client that takes neither", async () => {
    expect((await raw("text/html")).status).toBe(406);
  });
});

// Re-verification moves references from partial to verified (skyscanner did on 2026-11-02), so the
// partial example comes from the quality data instead of a fixed name.
const PARTIAL = REFERENCE_QUALITY.find((entry) => entry.status === "partial")!.id;
const LEGACY = REFERENCE_QUALITY.find((entry) => entry.status === "legacy_snapshot")!.id;

describe.each([
  ["toss", "verified_v2"], ["sixt", "verified_v2"], [PARTIAL, "partial"], [LEGACY, "legacy"],
] as const)("real %s (%s)", (id, status) => {
  it("satisfies every tool's output contract and preserves trust", async () => {
    const calls: [ReferenceTool, object][] = [
      ["search_references", { query: id }], ["get_reference", { id }], ["get_design_md", { id }],
      ["get_tokens", { id, groups: ["colors", "rounded"] }], ["get_component_states", { id }],
      ["compare_references", { ids: [id, id === "sixt" ? "toss" : "sixt"], aspects: ["colors", "radius"] }],
    ];
    for (const [name, args] of calls) {
      const result = await tool(name, args);
      expect(result.isError, `${name} returned ${JSON.stringify(result.structuredContent).slice(0, 400)}`).not.toBe(true);
      const data = outputs[name].parse(result.structuredContent);
      noNulls(data);
      const summaries = "reference" in data ? [data.reference] : "references" in data ? data.references : data.results;
      const summary = summaries.find((item) => item.id === id);
      expect(summary?.status).toBe(status);
      expect(summary?.urls.page).toBe(`https://oh-my-design.kr/design-systems/${id}`);
      if (status !== "verified_v2") expect(summary).toMatchObject({ trust: "unverified", reason_codes: expect.arrayContaining(["verification_v2_missing"]) });
      if (name === "get_tokens" && status !== "verified_v2") {
        const values = outputs.get_tokens.parse(data).groups;
        for (const value of Object.values(values).flat()) expect(value).toMatchObject({ trust: "unverified", reason_codes: expect.any(Array), evidence: { status: "unsourced" } });
      }
      if (name === "get_component_states" && status !== "verified_v2") {
        for (const component of outputs.get_component_states.parse(data).components) expect(component).toMatchObject({ trust: "unverified", reason_codes: expect.any(Array) });
      }
    }
  });
});

it.each(["토스", "toss", "calm blue fintech"])("finds toss through search: %s", async (query) => {
  const result = await tool("search_references", { query });
  const data = outputs.search_references.parse(result.structuredContent);
  expect(data.search_mode).toBe("hybrid");
  expect(data.results.map((item) => item.id)).toContain("toss");
  const toss = data.results.find((item) => item.id === "toss")!;
  expect(toss.display_name_ko).toBe("토스");
  expect(toss.match).not.toHaveLength(0);
  expect(fetch).not.toHaveBeenCalled();
});

it("ranks verified references ahead of all unverified matches and filters with country/category/status", async () => {
  const result = await tool("search_references", { query: "fintech", limit: 20 });
  const { results } = outputs.search_references.parse(result.structuredContent);
  const firstUnverified = results.findIndex((item) => item.status !== "verified_v2");
  if (firstUnverified >= 0) expect(results.slice(firstUnverified).every((item) => item.status !== "verified_v2")).toBe(true);
  expect(results[0].status).toBe("verified_v2");
  const filtered = outputs.search_references.parse((await tool("search_references", { query: "toss", country: ["kr"], category: ["fintech"], status: "verified" })).structuredContent);
  expect(filtered.results.map((item) => item.id)).toContain("toss");
  for (const reference of filtered.results) expect(reference).toMatchObject({ country: "KR", category: "fintech", status: "verified_v2" });
});

it("serves hybrid results through MCP, calls no outside service and keeps query text out of KV counters", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("search must not call out"); }));
  const query = "private-person@example.test calm blue fintech";
  const result = outputs.search_references.parse((await tool("search_references", { query })).structuredContent);
  expect(result.search_mode).toBe("hybrid");
  expect(result.results[0].id).toBe("toss");
  expect(result.results[0].match).toContain("descriptors");
  expect(fetch).not.toHaveBeenCalled();
  await flushCounters();
  const telemetry = JSON.stringify(mocks.counters);
  expect(telemetry).not.toContain(query);
  expect(telemetry).not.toContain("private-person");
  expect(telemetry).not.toContain("example.test");
  expect(telemetry).not.toContain("calm");
  const increments = mocks.counters.filter(([method]) => method === "hincrby");
  expect(increments).toEqual([["hincrby", expect.stringMatching(/^omd:mcp:v2:tools:/), "search_references", 1]]);
});

it("reports absent groups and states without substituting or promoting prose states", async () => {
  const data = outputs.get_tokens.parse((await tool("get_tokens", { id: "sixt", groups: ["spacing", "shadow", "motion", "typography"] })).structuredContent);
  expect(data.absent).toEqual(expect.arrayContaining(["spacing", "shadow", "motion", "fonts.faces", "display_name_ko"]));
  expect(data.groups).not.toHaveProperty("spacing");
  expect(data.reference).not.toHaveProperty("display_name_ko");
  // A partial reference's component whose states exist only in prose: none may be promoted to a measured state.
  let prose: { id: string; component: string } | undefined;
  for (const entry of REFERENCE_QUALITY.filter((item) => item.status === "partial")) {
    const all = outputs.get_component_states.parse((await tool("get_component_states", { id: entry.id })).structuredContent);
    const component = all.components.find((item) => item.not_measured.length === 3);
    if (component) { prose = { id: entry.id, component: component.id }; break; }
  }
  expect(prose).toBeDefined();
  const states = outputs.get_component_states.parse((await tool("get_component_states", { id: prose!.id, component: prose!.component })).structuredContent);
  expect(states.components[0].states).toEqual({});
  expect(states.components[0].not_measured).toEqual(["hover", "pressed", "focus"]);
  expect(states.absent).toContain(`components.${prose!.component}.hover`);
  const missing = outputs.get_component_states.parse((await tool("get_component_states", { id: "toss", component: "zz-nonexistent" })).structuredContent);
  expect(missing.components).toEqual([]);
  expect(missing.absent).toContain("components.zz-nonexistent");
});

it("passes font evidence classes through and attaches measured, per-script substitute labels", async () => {
  const result = await tool("get_tokens", { id: "toss", groups: ["typography"] });
  expect(result.isError).not.toBe(true);
  const data = outputs.get_tokens.parse(result.structuredContent);
  expect(data.fonts?.faces?.["Toss Product Sans"].evidence).toEqual(["official-product-use", "live-surface-use"]);
  expect(data.fonts?.faces?.Tossface.evidence).toEqual(["live-surface-use", "official-distributed-asset"]);
  expect(data.fonts?.substitutes?.map((item) => item.script)).toEqual(["latin", "hangul"]);
  for (const substitute of data.fonts?.substitutes ?? []) {
    expect(substitute.label).toBe("substitute — not the brand face");
    expect(substitute.metrics).toMatchObject({ xHeightRatio: expect.any(Number), avgAdvance: expect.any(Number), classification: expect.any(String), weightRange: expect.any(String) });
  }
  expect(data.fonts?.safe_defaults?.hangul[0].label).toBe("safe default (not the brand face)");
  const family = data.groups.typography.find((value) => value.path === "typography.h1.fontFamily")!;
  expect(family.substitutes).toHaveLength(2);
  // Karrot's site is set in Pretendard, which also stands in for another of its faces: named alone it is no substitute.
  const karrot = outputs.get_tokens.parse((await tool("get_tokens", { id: "karrot", groups: ["typography"] })).structuredContent);
  const web = karrot.groups.typography.find((value) => value.path === "fonts.roles.web")!;
  expect(web.value).toBe("Pretendard Variable");
  expect(web).not.toHaveProperty("substitutes");
});

it("answers the default toss token request whole, in a short form, and a named group in full", async () => {
  const result = await tool("get_tokens", { id: "toss" });
  expect(result.isError).not.toBe(true);
  const data = outputs.get_tokens.parse(result.structuredContent);
  expect(data.groups.colors.length).toBeGreaterThan(0);
  // Every step is there; in a file this large the values of one step stand together.
  expect(new Set(data.groups.typography.map((value) => value.path.split(".").slice(0, 2).join("."))).size).toBeGreaterThanOrEqual(49);
  expect(data).not.toHaveProperty("omitted_for_size");
  // Each value names its source, which the answer lists once; a stand-in's measurements are once too, beside the faces.
  const primary = data.groups.colors.find((value) => value.path === "colors.primary")!;
  expect(primary).not.toHaveProperty("evidence");
  expect(data.sources!.map((source) => source.id)).toContain(primary.source);
  expect(data.groups.typography.find((value) => value.path === "typography.h1.fontFamily")!.substitutes).toEqual([
    { family: "IBM Plex Sans", script: "latin", label: "substitute — not the brand face" },
    { family: "Pretendard Variable", script: "hangul", label: "substitute — not the brand face" },
  ]);
  expect(data.fonts?.substitutes?.every((item) => typeof item.metrics.xHeightRatio === "number")).toBe(true);
  expect(data.absent).toEqual(expect.arrayContaining(["shadow", "motion"]));
  expect(Buffer.byteLength(JSON.stringify(result))).toBeLessThan(64 * 1024);
  const typography = outputs.get_tokens.parse((await tool("get_tokens", { id: "toss", groups: ["typography"] })).structuredContent);
  expect(typography.groups.typography.every((value) => value.evidence?.method && value.evidence.captured)).toBe(true);
  expect(typography).not.toHaveProperty("short_form");
});

describe("a client that reads only the text", () => {
  const textOnly = async (name: ToolName, args: object) => ((await tool(name, args)).content[0] as { text: string }).text;

  it("gets every token value of a large result, with its path and labels", async () => {
    const result = await tool("get_tokens", { id: "toss", groups: ["colors", "typography"] });
    const text = (result.content[0] as { text: string }).text;
    const data = outputs.get_tokens.parse(result.structuredContent);
    expect(text).toContain("Shortened text");
    expect(text).toContain("structuredContent");
    for (const value of Object.values(data.groups).flat()) expect(text).toContain(`${value.path}: ${value.value}`);
    expect(text).toContain("substitute — not the brand face");
    expect(text).toContain("orange800: #ed6700");
  });

  it("gets the section list for a whole DESIGN.md, and a section it asks for in full", async () => {
    const whole = await textOnly("get_design_md", { id: "toss" });
    expect(whole).toContain("https://oh-my-design.kr/toss/design.md");
    expect(whole).toMatch(/Components: \d+ characters/);
    expect(whole.length).toBeLessThan(3000);
    const long = outputs.get_design_md.parse((await tool("get_design_md", { id: "krds", sections: ["Colors", "Typography", "Components"] })).structuredContent);
    expect(Buffer.byteLength(long.markdown)).toBeGreaterThan(TEXT_JSON_LIMIT);
    expect(await textOnly("get_design_md", { id: "krds", sections: ["Colors", "Typography", "Components"] })).toContain(long.markdown);
  });

  it("gets aligned values and named gaps from a comparison", async () => {
    expect(await textOnly("get_tokens", { id: "toss" })).toContain("the source id of each sourced value and long prose are in structuredContent");
    const text = await textOnly("compare_references", { ids: ["toss", "sixt"], aspects: ["colors"] });
    expect(text).toMatch(/colors\.primary: toss=#3182f6 \| absent in sixt/);
    expect(text).toMatch(/colors\.brand-orange: sixt=#ff5000 \| absent in toss/);
  });

  it("is told when values are unverified", async () => {
    const id = REFERENCE_QUALITY.filter((entry) => entry.status !== "verified_v2").map((entry) => entry.id)
      .find((candidate) => Buffer.byteLength(JSON.stringify(getComponentStates({ id: candidate }))) > TEXT_JSON_LIMIT)!;
    const text = await textOnly("get_component_states", { id });
    expect(text).toContain("trust: unverified");
    expect(text).toContain("(unsourced)");
  });
});

it("returns an actionable tool error instead of truncating a real oversized comparison", async () => {
  const result = await tool("compare_references", { ids: ["toss", "sixt", PARTIAL, LEGACY] });
  expect(result.isError).toBe(true);
  expect(result.structuredContent).toMatchObject({ error: { code: "response_too_large", message: expect.stringContaining("fewer") } });
});

it.each(["toss", "sixt", PARTIAL, LEGACY])("returns canonical UTF-8 bytes for %s, without the raw route footer", async (id) => {
  const data = outputs.get_design_md.parse((await tool("get_design_md", { id })).structuredContent);
  const canonical = readFileSync(join(process.cwd(), "references", id, "DESIGN.md"));
  expect(Buffer.from(data.markdown, "utf8").equals(canonical)).toBe(true);
  const { GET: rawGet } = await import("@/app/r/[id]/route");
  const raw = await (await rawGet(new Request(`https://oh-my-design.kr/${id}/design.md`), { params: Promise.resolve({ id }) })).text();
  expect(raw.startsWith(data.markdown)).toBe(true);
  expect(raw.slice(data.markdown.length)).toMatch(/^\n\n---\nSource:/);
  const colors = outputs.get_design_md.parse((await tool("get_design_md", { id, sections: ["Colors"] })).structuredContent);
  const start = data.markdown.indexOf("## Colors\n");
  expect(colors.markdown).toBe(data.markdown.slice(start, data.markdown.indexOf("## Typography\n", start)));
});

it("rejects unknown ids consistently without guessing a similar brand", async () => {
  for (const name of ["get_reference", "get_design_md", "get_tokens", "get_component_states", "compare_references"] as const) {
    const result = await tool(name, name === "compare_references" ? { ids: ["toss", "toss-bank"] } : { id: "toss-bank" });
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toMatchObject({ error: { code: "unknown_reference", message: expect.stringContaining("search_references") } });
  }
  await flushCounters();
  expect(JSON.stringify(mocks.counters)).not.toContain("toss-bank");
});

it("never writes catalog files, invokes a provider, or records input text/person data; only aggregate counters change", async () => {
  const digest = () => createHash("sha256").update(REGISTRY.map(({ id }) => ["reference.json", "DESIGN.md"].map((name) => readFileSync(join(process.cwd(), "references", id, name))).map((buffer) => buffer.toString("utf8")).join("")).join("")).digest("hex");
  const before = digest();
  const query = "private-person@example.test calm blue fintech";
  await tool("search_references", { query });
  await tool("get_reference", { id: "toss" });
  await tool("get_tokens", { id: PARTIAL });
  await tool("get_design_md", { id: LEGACY });
  await tool("get_component_states", { id: "sixt" });
  await tool("compare_references", { ids: ["toss", "sixt"], aspects: ["radius"] });
  await flushCounters();
  expect(digest()).toBe(before);
  expect(fetch).not.toHaveBeenCalled();
  const telemetry = JSON.stringify(mocks.counters);
  expect(telemetry).not.toContain(query);
  expect(telemetry).not.toContain("private-person");
  for (const [method, key, field] of mocks.counters) {
    expect(["hincrby", "expire", "eval"]).toContain(method);
    expect(key).toMatch(/^omd:mcp:v2:/);
    if (method === "hincrby") expect([...Object.keys(inputs), "toss", "sixt", PARTIAL, LEGACY]).toContain(field);
  }
  expect(mocks.counters.filter(([method, key]) => method === "hincrby" && String(key).includes(":tools:"))).toHaveLength(6);
});

it("rejects the first request past the limit, never stores the IP and fails open when Redis fails", async () => {
  expect(MAX_REQUESTS).toBe(600);
  for (let i = 0; i < MAX_REQUESTS; i++) expect((await mcpRateLimit("203.0.113.7")).ok).toBe(true);
  const response = await rpc("tools/list", undefined, { "x-forwarded-for": "203.0.113.7, 10.0.0.1" });
  expect(response.response.status).toBe(429);
  expect(response.response.headers.get("retry-after")).toBe("60");
  expect(JSON.stringify(mocks.counters)).not.toContain("203.0.113.7");
  mocks.failRedis = true;
  expect((await rpc("tools/list")).response.status).toBe(200);
});

it("stops an address for the rest of the UTC day once it has spent the day's calls, and leaves the next address alone", async () => {
  vi.useFakeTimers({ now: new Date("2026-12-29T23:00:00Z"), toFake: ["Date"] });
  try {
    expect((await mcpRateLimit("203.0.113.10")).ok).toBe(true);
    const [day] = [...mocks.windows.keys()].filter((key) => key.includes(":day:"));
    mocks.windows.set(day, MAX_REQUESTS_DAY - 1);
    expect((await mcpRateLimit("203.0.113.10")).ok).toBe(true);
    expect(await mcpRateLimit("203.0.113.10")).toEqual({ ok: false, retryAfterSec: 3600, day: true });
    const over = await rpc("tools/list", undefined, { "x-forwarded-for": "203.0.113.10" });
    expect(over.response.status).toBe(429);
    expect(MAX_REQUESTS_DAY).toBe(1000);
    expect((await mcpRateLimit("203.0.113.11")).ok).toBe(true);
    vi.setSystemTime(new Date("2026-12-30T00:00:01Z"));
    expect((await mcpRateLimit("203.0.113.10")).ok).toBe(true);
  } finally {
    vi.useRealTimers();
  }
});

describe("a batch", () => {
  const post = (messages: object[]) => POST(new Request("http://localhost:3517/api/mcp", {
    method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "x-forwarded-for": "203.0.113.8" },
    body: JSON.stringify(messages.map((message, id) => ({ jsonrpc: "2.0", id, ...message }))),
  }));
  const call = (name: string, args: object) => ({ method: "tools/call", params: { name, arguments: args } });
  const spent = () => [...mocks.windows].filter(([key]) => !key.includes(":day:")).map(([, count]) => count);

  it("spends one call of the limit for each message in it", async () => {
    const response = await post(Array.from({ length: 20 }, () => call("get_design_brief", { id: "toss" })));
    expect(response.status).toBe(200);
    expect(await response.json()).toHaveLength(20);
    expect(spent()).toEqual([20]);
    expect((await mcpRateLimit("203.0.113.8", MAX_REQUESTS - 20)).ok).toBe(true);
    const over = await post([call("get_design_brief", { id: "toss" })]);
    expect(over.status).toBe(429);
    expect(over.headers.get("retry-after")).toBe("60");
  });

  it("over the limit runs nothing", async () => {
    await mcpRateLimit("203.0.113.8", MAX_REQUESTS - 60);
    expect((await post(Array.from({ length: 61 }, () => call("get_design_brief", { id: "toss" })))).status).toBe(429);
    expect(mocks.scheduled).toHaveLength(0);
  });

  it("may ask for one picture, and with two reads none", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(Buffer.alloc(1000, 7))));
    const picture = call("get_screen_context", { id: FIRST!.id, key: FIRST!.key, image: "mobile" });
    const two = await post([picture, call("get_design_brief", { id: "toss" }), picture]);
    expect(two.status).toBe(400);
    expect((await two.json()).error.message).toContain("one picture");
    expect(fetch).not.toHaveBeenCalled();
    expect((await post([picture, call("get_screen_context", { id: FIRST!.id, key: FIRST!.key })])).status).toBe(200);
  });

  it("has a smaller limit for pictures, which leaves every other call open", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(Buffer.alloc(1000, 7))));
    const picture = call("get_screen_context", { id: FIRST!.id, key: FIRST!.key, image: "mobile" });
    expect(MAX_PICTURES).toBe(60);
    for (let i = 0; i < MAX_PICTURES; i++) expect((await post([picture])).status).toBe(200);
    vi.mocked(fetch).mockClear();
    const over = await post([picture]);
    expect(over.status).toBe(429);
    expect(over.headers.get("retry-after")).toBe("60");
    expect((await over.json()).error.message).toContain("pictures");
    expect(fetch).not.toHaveBeenCalled();
    expect((await post([call("get_design_brief", { id: "toss" })])).status).toBe(200);
  });
});

it("counts each address on its own, and lets fifty people behind one of them each do a ten-request task", async () => {
  for (let i = 0; i < 50 * 10; i++) expect((await mcpRateLimit("203.0.113.8")).ok).toBe(true);
  for (let i = 0; i < 101; i++) await mcpRateLimit("203.0.113.8");
  expect((await mcpRateLimit("203.0.113.8")).ok).toBe(false);
  expect((await mcpRateLimit("203.0.113.9")).ok).toBe(true);
});

it.each(["https://evil.test", "null", "https://claude.ai.evil.test", "https://claude.ai/path", "https://muse.ai.evil.test", "http://chatgpt.com", "https://google.com"])("rejects a foreign or malformed origin: %s", async (origin) => {
  expect((await rpc("tools/list", undefined, { origin })).response.status).toBe(403);
  expect(mocks.counters).toHaveLength(0);
});

it("permits the listed web apps, answers preflight and keeps the Phase 0 non-MCP GET demand signal", async () => {
  expect([...ALLOWED_ORIGINS]).toEqual(["https://oh-my-design.kr", "https://claude.ai", "https://claude.com", "https://chatgpt.com", "https://muse.ai", "https://grok.com", "https://gemini.google.com"]);
  for (const origin of ALLOWED_ORIGINS) {
    const { response } = await rpc("tools/list", undefined, { origin });
    expect(response.status).toBe(200);
    expect(response.headers.get("access-control-allow-origin")).toBe(origin);
  }
  const preflight = await OPTIONS(new Request("https://oh-my-design.kr/api/mcp", { method: "OPTIONS", headers: { origin: "https://claude.ai" } }));
  expect(preflight.status).toBe(204);
  expect(preflight.headers.get("access-control-allow-origin")).toBe("https://claude.ai");
  // Browser clients of the 2026-07-28 revision ask to send these two as well.
  const newer = await OPTIONS(new Request("https://oh-my-design.kr/api/mcp", { method: "OPTIONS", headers: { origin: "https://chatgpt.com", "access-control-request-headers": "content-type, mcp-method, mcp-name" } }));
  expect(newer.status).toBe(204);
  expect(newer.headers.get("access-control-allow-origin")).toBe("https://chatgpt.com");
  expect(newer.headers.get("access-control-allow-headers")).toContain("mcp-method, mcp-name");
  expect((await GET(new Request("https://oh-my-design.kr/api/mcp"))).status).toBe(405);
  expect((await GET(new Request("https://oh-my-design.kr/api/mcp", { headers: { accept: "text/event-stream" } }))).status).toBe(405);
  expect((await DELETE(new Request("https://oh-my-design.kr/api/mcp", { method: "DELETE" }))).status).toBe(405);
  await flushCounters();
  expect(mocks.counters.filter(([method, key]) => method === "hincrby" && String(key).includes(":non-mcp-get:"))).toHaveLength(1);
});

it("rejects invalid inputs and accepts notifications without retaining sessions", async () => {
  for (const [name, args] of [["search_references", { limit: 21 }], ["compare_references", { ids: ["toss"] }], ["get_tokens", { id: "toss", groups: ["invented"] }]] as const) {
    const { body } = await rpc("tools/call", { name, arguments: args });
    expect(body.result.isError).toBe(true);
    expect(body.result.structuredContent).toMatchObject({ catalog: CATALOG, notice: NOTICE, error: { code: "invalid_tool_input" } });
  }
  const response = await POST(new Request("http://localhost:3517/api/mcp", {
    method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
  }));
  expect(response.status).toBe(202);
  expect(await response.text()).toBe("");
});

// The committed manifest changes with every publish and takedown: the screen tools' behaviour is tested on a synthetic
// manifest in lib/mcp/screens.test.ts; here only the route's contract, with whatever screen is published first.
const PUBLISHED = servicesOf(COMMITTED_MANIFEST)[0];
const FIRST = PUBLISHED ? { id: PUBLISHED.summary.id, key: PUBLISHED.cards[0].key, type: typeParam(PUBLISHED.cards[0].type) } : null;

describe("screen tools", () => {
  it("carry the use sentence in every description", async () => {
    const { body } = await rpc("tools/list");
    for (const name of ["list_screen_types", "search_screens", "get_service_screens", "get_screen_context"]) {
      const item = body.result.tools.find((t: { name: string }) => t.name === name);
      expect(item.description).toContain(SCREEN_USE);
    }
  });

  it.skipIf(!FIRST)("answer through MCP on the same contract, never naming the image store", async () => {
    const calls: [ToolName, object][] = [
      ["list_screen_types", {}], ["search_screens", { type: FIRST!.type }],
      ["get_service_screens", { id: FIRST!.id }], ["get_screen_context", { id: FIRST!.id, key: FIRST!.key }],
    ];
    for (const [name, args] of calls) {
      const result = await tool(name, args);
      expect(result.isError, `${name} returned ${JSON.stringify(result.structuredContent).slice(0, 400)}`).not.toBe(true);
      const data = outputs[name].parse(result.structuredContent) as { screens: { published: boolean; use: string } };
      noNulls(data);
      expect(data.screens).toMatchObject({ published: true, use: SCREEN_USE });
      expect(JSON.stringify(data)).not.toContain(new URL(COMMITTED_MANIFEST!.base).host);
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  const picture = async (bytes: number | "down", device = "mobile") => {
    const asked: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      asked.push(url);
      if (bytes === "down") throw new Error("unreachable");
      return new Response(Buffer.alloc(url.includes(".thumb.") ? 1000 : bytes, 7));
    }));
    const target = servicesOf(COMMITTED_MANIFEST).flatMap((s) => s.cards.map((card) => ({ id: s.summary.id, key: card.key, widths: card.stills.map((still) => still.width) }))).find((c) => c.widths.some((w) => w < 800) && c.widths.some((w) => w >= 800))!;
    const result = await tool("get_screen_context", { id: target.id, key: target.key, image: device });
    return { asked, result, data: outputs.get_screen_context.parse(result.structuredContent), image: result.content.find((block) => block.type === "image") as { data: string; mimeType: string } | undefined };
  };

  it.skipIf(!FIRST)("return the picture itself on request, beside the values, inside the 256 KB answer", async () => {
    const { asked, result, data, image } = await picture(100_000);
    expect(asked).toHaveLength(1);
    expect(image).toMatchObject({ mimeType: "image/jpeg", data: Buffer.alloc(100_000, 7).toString("base64") });
    expect(data.image).toMatchObject({ returned: true, device: "mobile", rendition: "still" });
    expect(data.seen_on_this_screen).toBeDefined();
    expect(result.content[0].type).toBe("text");
    // The store is read, never named.
    expect(JSON.stringify(result.structuredContent)).not.toContain(new URL(COMMITTED_MANIFEST!.base).host);
    expect((result.content[0] as { text: string }).text).not.toContain(new URL(COMMITTED_MANIFEST!.base).host);
  });

  it.skipIf(!FIRST)("send the small rendition when the picture is too large, and say so when none can be read", async () => {
    const large = await picture(400_000, "desktop");
    expect(large.data.image).toMatchObject({ returned: true, device: "desktop", rendition: "small" });
    expect(Buffer.from(large.image!.data, "base64")).toHaveLength(1000);
    const down = await picture("down");
    expect(down.image).toBeUndefined();
    expect(down.data.image).toMatchObject({ returned: false, reason: expect.stringContaining("address") });
    expect(down.data.absent).toContain("image");
    expect(down.data.screen?.images.mobile?.still).toMatch(/^https:\/\/oh-my-design\.kr\/screens-img\//);
  });

  it.skipIf(!FIRST)("keep the largest picture and the longest list of values together inside the answer", async () => {
    // Every published screen of the service whose values take the most room, with a picture at the cap.
    const size = (id: string, key: string) => JSON.stringify(getScreenContext({ id, key, evidence: true })).length;
    const heaviest = servicesOf(COMMITTED_MANIFEST).flatMap((s) => s.cards.filter((card) => card.stills.length).slice(0, 1).map((card) => ({ id: s.summary.id, key: card.key, width: card.stills[0].width, size: size(s.summary.id, card.key) }))).sort((a, b) => b.size - a.size)[0];
    vi.stubGlobal("fetch", vi.fn(async () => new Response(Buffer.alloc(MAX_IMAGE_CHARS * 3 / 4, 7))));
    const result = await tool("get_screen_context", { id: heaviest.id, key: heaviest.key, evidence: true, image: heaviest.width < 800 ? "mobile" : "desktop" });
    expect(result.isError).not.toBe(true);
    expect((result.content.find((block) => block.type === "image") as { data: string }).data).toHaveLength(MAX_IMAGE_CHARS);
    const without = JSON.stringify((await tool("get_screen_context", { id: heaviest.id, key: heaviest.key, evidence: true })).structuredContent).length;
    // The picture took room from the values, which say so, instead of the whole answer being refused.
    expect(JSON.stringify(result.structuredContent).length).toBeLessThan(without);
  });

  it.skipIf(!FIRST)("fetch nothing for an unknown screen or when no picture is asked for", async () => {
    expect((await tool("get_screen_context", { id: FIRST!.id, key: "zz-none", image: "mobile" })).structuredContent).toMatchObject({ error: { code: "unknown_screen" } });
    expect((await tool("get_screen_context", { id: FIRST!.id, key: FIRST!.key })).content.map((block) => block.type)).toEqual(["text"]);
    expect(fetch).not.toHaveBeenCalled();
  });

  it.skipIf(!FIRST)("count the service id only, never the query text, and keep unknown ids out of the counters", async () => {
    const query = "private-person@example.test 당근 로그인";
    await tool("search_screens", { query, service: FIRST!.id });
    await tool("get_screen_context", { id: FIRST!.id, key: FIRST!.key });
    const unknown = await tool("get_service_screens", { id: "toss-bank" });
    expect(unknown.isError).toBe(true);
    expect(unknown.structuredContent).toMatchObject({ error: { code: "unknown_reference" } });
    await flushCounters();
    const telemetry = JSON.stringify(mocks.counters);
    expect(telemetry).not.toContain("private-person");
    expect(telemetry).not.toContain("로그인");
    expect(telemetry).not.toContain("toss-bank");
    expect(telemetry).not.toContain(`"${FIRST!.key}"`);
    const fields = mocks.counters.filter(([method]) => method === "hincrby").map(([, , field]) => field);
    expect(fields).toEqual(["search_screens", FIRST!.id, "get_screen_context", FIRST!.id, "get_service_screens"]);
  });

  it("reject invalid screen inputs on the same error contract", async () => {
    for (const [name, args] of [["search_screens", { limit: 31 }], ["search_screens", { device: "tablet" }], ["get_screen_context", { id: "toss" }], ["get_screen_context", { id: "toss", key: "home", include: ["colors"] }]] as const) {
      const { body } = await rpc("tools/call", { name, arguments: args });
      expect(body.result.isError).toBe(true);
      expect(body.result.structuredContent).toMatchObject({ catalog: CATALOG, notice: NOTICE, error: { code: "invalid_tool_input" } });
    }
  });
});
