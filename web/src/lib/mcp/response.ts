import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { errorEnvelope } from "./contracts";
import { textOf } from "./text";

export const MAX_RESPONSE_BYTES = 256 * 1024;

/** `text` replaces the usual text; `image` is a base64 JPEG sent beside it. */
interface Extra { text?: string; image?: string }

function resultOf(data: Record<string, unknown>, isError: boolean, extra: Extra = {}): CallToolResult {
  return {
    structuredContent: data,
    content: [
      { type: "text", text: extra.text ?? textOf(data) },
      ...(extra.image ? [{ type: "image" as const, data: extra.image, mimeType: "image/jpeg" }] : []),
    ],
    ...(isError ? { isError: true } : {}),
  };
}
const fits = (result: CallToolResult, budget: number) => Buffer.byteLength(JSON.stringify(result), "utf8") + 512 <= budget;

/** Would this data, sent as a tool result, stay within the budget (structured data, text and the JSON-RPC envelope)? */
export const fitsResponseBudget = (data: object, budget = MAX_RESPONSE_BYTES) => fits(resultOf(data as Record<string, unknown>, false), budget);

/** Budget for the structured data, its text (lib/mcp/text.ts) and the surrounding JSON-RPC envelope. */
export function toolResult(data: Record<string, unknown>, isError = false, extra: Extra = {}): CallToolResult {
  const result = resultOf(data, isError, extra);
  if (!fits(result, MAX_RESPONSE_BYTES)) {
    return toolResult(errorEnvelope("response_too_large", "The response exceeds 256 KB. Request fewer sections, groups, components or comparison aspects."), true);
  }
  return result;
}
