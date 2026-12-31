import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { after } from "next/server";
import { briefOf, compareReferences, getComponentStates, getDesignMd, getReference, getTokens, searchReferences } from "./catalog";
import { CatalogError, descriptions, envelope, errorEnvelope, inputs, outputs, type ToolName } from "./contracts";
import { getScreenContext, getServiceScreens, listScreenTypes, searchScreens } from "./screens";
import { getLogo, searchLogos } from "./logo";
import { countToolCall } from "./operations";
import { MAX_RESPONSE_BYTES, toolResult } from "./response";
import { screenImage } from "./screen-image";
import { TOOL_LIST } from "./tool-list";

/** Sent once per connection. What was said in several tool descriptions is said here, once. */
const INSTRUCTIONS = [
  "Measured designs of real products, for making pages, slides, posters or messages in their style.",
  "Usual order: search_references to find an id (ids are exact, a similar name is never substituted), get_design_brief for the few values to start from, then get_tokens, get_component_states or get_design_md only for what the brief does not have. What a brief leaves out is named in not_in_brief; the full file may have it.",
  "Verified references come first in a search; the others say unverified. A value listed under absent, a state under not_measured and a value marked unsourced are what they say: leave out what is not known, never invent it. A face labelled a substitute is not the brand's.",
  "For screens: search_screens, then get_screen_context (image returns the picture). Screens were shot signed out; each names its service, date, rights and how it is taken down, and not_known_for_this_screen says what the data cannot tell. With nothing published these tools answer empty and say so.",
  "For logos: search_logos once with every company's name, in any language, or with a country and category; get_logo is one company by id. A company under withheld, no_file or not_found has no file here: say so, never draw or guess its logo.",
  "Marks and screens belong to their companies; read a file's terms before using it.",
].join(" ");

/** What the SDK checks a call and its answer against. What a client is told is TOOL_LIST. */
function definition<T extends ToolName>(tool: T) {
  return { description: descriptions[tool], inputSchema: inputs[tool], outputSchema: outputs[tool] };
}

export function createMcpServer(): McpServer {
  const server = new McpServer({ name: "oh-my-design", version: "2.5.0" }, { capabilities: { tools: {} }, instructions: INSTRUCTIONS });
  type Data = Record<string, unknown>;
  async function call(tool: ToolName, run: () => Data | Promise<Data>, ids: readonly string[] = [], extra: (data: Data) => Parameters<typeof toolResult>[2] = () => ({})) {
    after(() => countToolCall(tool, ids));
    try { const data = await run(); return toolResult(data, false, extra(data)); }
    catch (error) {
      return toolResult(error instanceof CatalogError
        ? errorEnvelope(error.code, error.message)
        : errorEnvelope("catalog_unavailable", "The catalog could not be read. Please try again later."), true);
    }
  }
  server.registerTool("search_references", definition("search_references"), (args) => call("search_references", () => searchReferences(args)));
  server.registerTool("get_design_brief", definition("get_design_brief"), ({ id, ...options }) => call("get_design_brief", () => {
    const { text, values, notInBrief, summary } = briefOf(id, options);
    return envelope({ reference: summary, lang: options.lang ?? "en", ...(options.for ? { for: options.for } : {}), brief: text, values, not_in_brief: notInBrief });
  }, [id], (data) => ({ text: String(data.brief) })));
  server.registerTool("get_reference", definition("get_reference"), (args) => call("get_reference", () => getReference(args), [args.id]));
  server.registerTool("get_design_md", definition("get_design_md"), (args) => call("get_design_md", () => getDesignMd(args), [args.id]));
  server.registerTool("get_tokens", definition("get_tokens"), (args) => call("get_tokens", () => getTokens(args), [args.id]));
  server.registerTool("get_component_states", definition("get_component_states"), (args) => call("get_component_states", () => getComponentStates(args), [args.id]));
  server.registerTool("compare_references", definition("compare_references"), (args) => call("compare_references", () => compareReferences(args), args.ids));
  server.registerTool("search_logos", definition("search_logos"), (args) => call("search_logos", () => searchLogos(args)));
  server.registerTool("get_logo", definition("get_logo"), (args) => call("get_logo", () => getLogo(args), [args.id]));

  // Screens: real product screens, each beside its service's measured DESIGN.md. Every result names whose the screen
  // is, when and how it was shot, and how to ask for it to be taken down.
  server.registerTool("list_screen_types", definition("list_screen_types"), (args) => call("list_screen_types", () => listScreenTypes(args)));
  server.registerTool("search_screens", definition("search_screens"), (args) => call("search_screens", () => searchScreens(args), args.service ? [args.service] : []));
  server.registerTool("get_service_screens", definition("get_service_screens"), (args) => call("get_service_screens", () => getServiceScreens(args), [args.id]));
  server.registerTool("get_screen_context", definition("get_screen_context"), async (args) => {
    let picture: string | undefined;
    return call("get_screen_context", async () => {
      if (!args.image) return getScreenContext(args);
      getScreenContext(args); // An unknown id or screen is an error before anything is fetched.
      const { data, ...image } = { data: undefined, ...await screenImage({ id: args.id, key: args.key, device: args.image }) };
      picture = data;
      // The values beside the picture get what the picture leaves of the answer's budget.
      const context = getScreenContext(args, undefined, undefined, MAX_RESPONSE_BYTES - (data?.length ?? 0) - 1024);
      return { ...context, image, absent: image.returned ? context.absent : [...context.absent, "image"] };
    }, [args.id], () => ({ image: picture }));
  });
  server.server.setRequestHandler(ListToolsRequestSchema, () => TOOL_LIST);
  return server;
}
