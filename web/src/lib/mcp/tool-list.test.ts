import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { describe, expect, it, vi } from "vitest";
import { inputs, outputs, SCREEN_USE, type ToolName } from "./contracts";
import { createMcpServer } from "./server";
import { TOOL_LIST } from "./tool-list";

vi.mock("next/server", () => ({ after: () => {} }));

async function connected(server: McpServer) {
  const [ours, theirs] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "tool-list-test", version: "1" });
  await Promise.all([server.connect(ours), client.connect(theirs)]);
  return client;
}

describe("tools/list", () => {
  it("is what the server sends, and stays within 8,500 characters (77,275 with the output contracts in it)", async () => {
    const sent = await (await connected(createMcpServer())).listTools();
    expect(sent).toEqual(TOOL_LIST);
    expect(sent.tools.map((t) => t.name)).toEqual(Object.keys(inputs));
    expect(JSON.stringify(sent).length).toBeLessThanOrEqual(8_500);
  });

  it("asks for exactly what the SDK would list from the same contracts, but for the dialect line", async () => {
    const plain = new McpServer({ name: "plain", version: "1" });
    for (const name of Object.keys(inputs) as ToolName[]) plain.registerTool(name, { inputSchema: inputs[name] }, () => ({ content: [] }));
    const { tools } = await (await connected(plain)).listTools();
    for (const [i, { inputSchema }] of tools.entries()) {
      const { $schema, ...rules } = inputSchema;
      expect($schema).toBeDefined();
      expect(TOOL_LIST.tools[i].inputSchema).toEqual(rules);
    }
  });

  it("declares an output for every tool and says whose the screens are", () => {
    for (const { name, outputSchema, description, annotations } of TOOL_LIST.tools) {
      expect(outputSchema).toEqual({ type: "object" });
      expect(outputs[name as ToolName]).toBeDefined();
      expect(description!.length).toBeGreaterThan(40);
      expect(annotations!.title).toBeTruthy();
      if (name === "get_logo") expect(description).toMatch(/Not a licence.*may be empty/);
      if (name === "get_screen_context") expect(description).toContain("a smaller limit");
      if (/screen/.test(name)) expect(description).toContain(SCREEN_USE);
    }
  });

  it("lets the official client read an error answer, which the listed output contract refused", async () => {
    const client = await connected(createMcpServer());
    await client.listTools();
    const answer = await client.callTool({ name: "get_reference", arguments: { id: "toss-bank" } });
    expect(answer.isError).toBe(true);
    expect(answer.structuredContent).toMatchObject({ error: { code: "unknown_reference" } });
    expect((await client.callTool({ name: "get_tokens", arguments: { id: "toss" } })).isError).toBeUndefined();
  });
});
