/**
 * The answer to tools/list. Every client downloads it on every connection, so it carries what a client or an agent uses
 * and nothing twice:
 *
 * - inputSchema: the rules in contracts.ts, field for field. Without the dialect line: no $schema means JSON Schema
 *   2020-12, and nothing used here differs between it and draft-07.
 * - outputSchema: an object, no more. The specification makes it optional and asks clients to check answers against it.
 *   The full contract stays in contracts.ts: the SDK checks every answer against it before sending, and the tests check
 *   its strict JSON Schema. Listed in full it also made the official client refuse this server's own error answers
 *   ("unknown id"), which have none of a result's fields.
 * - title: in annotations only. Clients look for title, then annotations.title, then name.
 * - execution: left out; the SDK writes its default.
 */
import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { annotations, descriptions, inputs, titles, type ToolName } from "./contracts";

function inputSchema(tool: ToolName): Tool["inputSchema"] {
  const schema: Record<string, unknown> = z.toJSONSchema(inputs[tool], { io: "input" });
  delete schema.$schema;
  return schema as Tool["inputSchema"];
}

export const TOOL_LIST: { tools: Tool[] } = {
  tools: (Object.keys(inputs) as ToolName[]).map((name) => ({
    name, description: descriptions[name], inputSchema: inputSchema(name), outputSchema: { type: "object" }, annotations: { ...annotations, title: titles[name] },
  })),
};
