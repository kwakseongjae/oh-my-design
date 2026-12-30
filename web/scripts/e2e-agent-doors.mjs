/**
 * Calls every MCP tool of a running site with the official client from @modelcontextprotocol/sdk, then opens every
 * address an agent without MCP would. Prints one line per step and exits 1 when any of them fails.
 *   node scripts/e2e-agent-doors.mjs http://localhost:3571
 */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const base = process.argv[2]?.replace(/\/$/, "");
if (!base) { console.error("usage: e2e-agent-doors.mjs <base url>"); process.exit(2); }
let failed = 0;
const report = (ok, name, detail) => { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name.padEnd(24)} ${detail}`); };

const client = new Client({ name: "omd-e2e", version: "1.0.0" });
await client.connect(new StreamableHTTPClientTransport(new URL(`${base}/api/mcp`)));
report(true, "initialize", `${JSON.stringify(client.getServerVersion())}, instructions ${client.getInstructions()?.length ?? 0} characters`);
const { tools } = await client.listTools();
report(tools.every((t) => t.annotations?.title && t.annotations?.readOnlyHint === true && t.annotations?.destructiveHint === false), "tools/list", `${tools.length} tools, all titled, read-only, not destructive; ${JSON.stringify(tools).length} characters`);

const listed = await client.callTool({ name: "get_service_screens", arguments: { id: "karrot", device: "mobile" } });
const key = listed.structuredContent.groups?.[0]?.screens?.[0]?.key;
const calls = [
  ["search_references", { query: "차분한 핀테크" }], ["get_design_brief", { id: "karrot", for: "web", lang: "ko" }], ["get_reference", { id: "karrot" }],
  ["get_design_md", { id: "karrot", sections: ["Colors"] }], ["get_tokens", { id: "toss" }], ["get_component_states", { id: "karrot" }],
  ["compare_references", { ids: ["toss", "karrot"], aspects: ["radius"] }], ["search_logos", { names: ["당근", "토스", "Oracle"] }], ["get_logo", { id: "karrot" }], ["list_screen_types", {}],
  ["search_screens", { type: "sign-in", limit: 3 }], ["get_service_screens", { id: "karrot" }], ["get_screen_context", { id: "karrot", key, image: "mobile" }],
];
for (const [name, args] of calls) {
  // The client checks structuredContent against the tool's output schema and throws when they disagree.
  const result = await client.callTool({ name, arguments: args }).catch((error) => ({ isError: true, content: [{ type: "text", text: String(error) }] }));
  const text = result.content.find((b) => b.type === "text")?.text ?? "";
  const image = result.content.find((b) => b.type === "image");
  report(!result.isError && (!args.image || !!image), name, `${JSON.stringify(args)} -> structured ${JSON.stringify(result.structuredContent ?? null).length}, text ${text.length}${image ? `, ${image.mimeType} ${image.data.length} base64 characters` : ""}${result.isError ? ` ${text.slice(0, 200)}` : ""}`);
}
const missing = tools.map((t) => t.name).filter((name) => !calls.some(([called]) => called === name));
report(!missing.length, "coverage", missing.length ? `not called: ${missing}` : "every listed tool was called");
await client.close();

const pages = [["/agents.md", "find.md?q="], ["/find.md?q=%EB%8B%B9%EA%B7%BC", "/karrot/brief.md?lang=ko"], ["/karrot/brief.md", "do not invent them"], ["/karrot/brief.md?lang=ko", "당근 디자인 요약"], ["/karrot/design.md", "## Colors"], ["/skills/oh-my-design/SKILL.md", "name: oh-my-design"]];
for (const [path, expected] of pages) {
  const response = await fetch(base + path);
  const body = await response.text();
  report(response.status === 200 && response.headers.get("content-type").startsWith("text/markdown") && response.headers.get("x-robots-tag") === "noindex" && body.includes(expected), `GET ${path}`, `${response.status} ${response.headers.get("content-type")}, ${body.length} characters`);
}
process.exit(failed ? 1 : 0);
