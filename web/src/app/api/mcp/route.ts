import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { after } from "next/server";
import { clientIp } from "@/lib/client-ip";
import { errorEnvelope } from "@/lib/mcp/contracts";
import { countNonMcpGet, MAX_REQUESTS_DAY, mcpRateLimit, originAllowed } from "@/lib/mcp/operations";
import { MAX_RESPONSE_BYTES, toolResult } from "@/lib/mcp/response";
import { createMcpServer } from "@/lib/mcp/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
/** Said to an agent that can still get its answer another way. */
const DAY_SPENT = `This address has used its ${MAX_REQUESTS_DAY.toLocaleString("en-US")} calls for today; they start again at 00:00 UTC. Every reference stays readable at https://oh-my-design.kr/<id>/design.md`;

function httpError(status: number, message: string, headers?: HeadersInit): Response {
  return Response.json({ jsonrpc: "2.0", id: null, ...errorEnvelope("transport_error", message), error: { code: -32000, message } }, { status, headers });
}

const JSON_TYPES = /(?:^|[\s,])(?:application\/json|application\/\*|\*\/\*)/i;
const STREAM_TYPE = /text\/event-stream/i;

/**
 * The transport answers 406 unless Accept names both JSON and an event stream, which is what an MCP client sends and
 * what a request written by hand does not. So the transport always sees both, and the caller gets what it asked for:
 * JSON, or one event carrying the same message when it takes only a stream. Null: it takes neither (still a 406).
 */
function answerAs(request: Request): "json" | "stream" | null {
  const accept = request.headers.get("accept")?.trim();
  if (!accept || JSON_TYPES.test(accept)) return "json";
  return STREAM_TYPE.test(accept) ? "stream" : null;
}

function withFullAccept(request: Request): Request {
  const headers = new Headers(request.headers);
  headers.set("accept", "application/json, text/event-stream");
  return new Request(request, { headers });
}

/**
 * What a JSON-RPC body asks for: how many messages (an array may hold up to 100) and how many pictures, each of which is
 * a read from the image store. A body that is not JSON counts as one message; the transport answers it.
 */
async function asksFor(request: Request): Promise<{ messages: number; pictures: number }> {
  const body: unknown = await request.json().catch(() => null);
  const messages = Array.isArray(body) ? body : [body];
  const pictures = messages.filter((m) => m?.method === "tools/call" && m.params?.name === "get_screen_context" && m.params.arguments?.image !== undefined).length;
  return { messages: Math.max(1, messages.length), pictures };
}

async function handle(request: Request): Promise<Response> {
  const headers = new Headers({ "cache-control": "no-store", Vary: "Origin" });
  if (!originAllowed(request)) return httpError(403, "Forbidden origin", headers);
  const origin = request.headers.get("origin");
  if (origin) headers.set("access-control-allow-origin", origin);
  const ip = clientIp(request);
  const limited = (retryAfterSec: number, message = "Rate limited") => {
    headers.set("retry-after", String(retryAfterSec));
    return httpError(429, message, headers);
  };
  const rate = await mcpRateLimit(ip);
  if (!rate.ok) return limited(rate.retryAfterSec, rate.day && DAY_SPENT);
  if (request.method === "OPTIONS") {
    headers.set("access-control-allow-methods", "GET, POST, DELETE, OPTIONS");
    headers.set("access-control-allow-headers", "content-type, mcp-protocol-version, mcp-session-id, last-event-id, mcp-method, mcp-name");
    return new Response(null, { status: 204, headers });
  }
  // Streamable HTTP permits 405 for GET when no server-initiated SSE is offered.
  if (request.method !== "POST") {
    if (request.method === "GET" && !request.headers.get("accept")?.includes("text/event-stream")) after(() => countNonMcpGet());
    headers.set("allow", "POST, OPTIONS");
    return httpError(405, "Use Streamable HTTP POST with initialize, tools/list or tools/call.", headers);
  }
  // One message was counted before the body was read; a batch counts each of the others too.
  const { messages, pictures } = await asksFor(request.clone());
  if (messages > 1) {
    const batch = await mcpRateLimit(ip, messages - 1);
    if (!batch.ok) return limited(batch.retryAfterSec, batch.day && DAY_SPENT);
  }
  if (pictures > 1) return httpError(400, "Ask for one picture per request.", headers);
  if (pictures) {
    const shown = await mcpRateLimit(ip, 1, "pictures");
    if (!shown.ok) return limited(shown.retryAfterSec, "Rate limited: too many pictures. Calls without image still work.");
  }
  // Fresh instances per request: no sessions, retained messages or shared client state.
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  const server = createMcpServer();
  try {
    await server.connect(transport);
    const as = answerAs(request);
    const response = await transport.handleRequest(as ? withFullAccept(request) : request);
    let body = await response.text();
    if (body && response.headers.get("content-type")?.includes("application/json")) {
      const message = JSON.parse(body);
      // SDK input validation happens before callbacks. Keep those errors on the same data contract.
      if (message.result?.isError && !message.result.structuredContent) {
        message.result = toolResult(errorEnvelope("invalid_tool_input", "Invalid tool name or arguments. Use tools/list for the supported input schemas."), true);
        body = JSON.stringify(message);
      }
    }
    if (Buffer.byteLength(body, "utf8") > MAX_RESPONSE_BYTES) return httpError(413, "Response exceeds 256 KB. Narrow the request.", headers);
    for (const [key, value] of response.headers) headers.set(key, value);
    if (as === "stream" && response.ok && response.status !== 202) {
      headers.set("content-type", "text/event-stream");
      headers.delete("content-length");
      body = `event: message\ndata: ${body}\n\n`;
    }
    return new Response(response.status === 202 ? null : body, { status: response.status, headers });
  } finally {
    await server.close();
  }
}

export { handle as GET, handle as POST, handle as DELETE, handle as OPTIONS };
