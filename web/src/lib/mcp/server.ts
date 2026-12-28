import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { after } from "next/server";
import { briefOf, compareReferences, getComponentStates, getDesignMd, getReference, getTokens, searchReferences } from "./catalog";
import { annotations, CatalogError, envelope, errorEnvelope, inputs, outputs, SCREEN_USE, titles, type ToolName } from "./contracts";
import { getScreenContext, getServiceScreens, listScreenTypes, searchScreens } from "./screens";
import { getLogo } from "./logo";
import { countToolCall } from "./operations";
import { MAX_RESPONSE_BYTES, toolResult } from "./response";
import { screenImage } from "./screen-image";

const INSTRUCTIONS = "Measured designs of real products, for making pages, slides, posters or messages in their style. Usual order: search_references to find an id, get_design_brief for the few values to start from, then get_tokens, get_component_states or get_design_md only for what the brief does not have. For screens: search_screens, then get_screen_context (image returns the picture). A value listed as absent is not known: leave it out and say so, never invent it. Marks and screens belong to their companies.";

/** Everything a tool declares besides its description. The title is repeated in annotations for clients of the older revisions. */
function definition<T extends ToolName>(tool: T) {
  return { title: titles[tool], inputSchema: inputs[tool], outputSchema: outputs[tool], annotations: { ...annotations, title: titles[tool] } };
}

export function createMcpServer(): McpServer {
  const server = new McpServer({ name: "oh-my-design", version: "2.2.0" }, { capabilities: { tools: {} }, instructions: INSTRUCTIONS });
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
  server.registerTool("search_references", {
    description: "Search the public catalog by id, name, Hangul display name, country, category, Overview, and search terms written ahead of time for each reference in English, Korean, Japanese and Chinese (mood, product type, colour families), so vague requests like \"calm blue fintech\" work. No query leaves the server. Verified references rank first. search_mode is hybrid when the term index is present, otherwise keyword.",
    ...definition("search_references"),
  }, (args) => call("search_references", () => searchReferences(args)));
  server.registerTool("get_design_brief", {
    description: "Start here once you have an id: the reference in at most 1,000 characters, ready to work from. Canvas, text and main-button colours, button size, face, body size and up to three rules, each copied from the file with its name there. What the brief leaves out is named in not_in_brief: the full file may still have it under another name.",
    ...definition("get_design_brief"),
  }, ({ id, ...options }) => call("get_design_brief", () => {
    const { text, values, notInBrief, summary } = briefOf(id, options);
    return envelope({ reference: summary, lang: options.lang ?? "en", ...(options.for ? { for: options.for } : {}), brief: text, values, not_in_brief: notInBrief });
  }, [id], (data) => ({ text: String(data.brief) })));
  server.registerTool("get_reference", {
    description: "Get an exact reference's identity, verification status, v3 table of contents, token counts and evidence sources.",
    ...definition("get_reference"),
  }, (args) => call("get_reference", () => getReference(args), [args.id]));
  server.registerTool("get_design_md", {
    description: "Read canonical DESIGN.md bytes or exact v3 sections, in document order. Unknown ids are errors; absent sections are reported.",
    ...definition("get_design_md"),
  }, (args) => call("get_design_md", () => getDesignMd(args), [args.id]));
  server.registerTool("get_tokens", {
    description: "Get only declared token values with claim paths and joined evidence. Missing groups are absent. Font evidence classes and measured substitutes retain their labels. Pass groups to get only what you need.",
    ...definition("get_tokens"),
  }, (args) => call("get_tokens", () => getTokens(args), [args.id]));
  server.registerTool("get_component_states", {
    description: "Read component types, resting values and evidenced hover/pressed/focus values. Unmeasured states appear only in not_measured and absent.",
    ...definition("get_component_states"),
  }, (args) => call("get_component_states", () => getComponentStates(args), [args.id]));
  server.registerTool("compare_references", {
    description: "Lay 2–4 exact references' measured values side by side by claim path. Missing cells are absent. No score, recommendation or generated values.",
    ...definition("compare_references"),
  }, (args) => call("compare_references", () => compareReferences(args), args.ids));
  server.registerTool("get_logo", {
    description: "The company's own logo as SVG and the icon its site declares, when this site holds them, with source, licence note and the company's guideline. The mark belongs to the company: the answer says what that means and how a company asks for removal. Nothing is redrawn; what is not held is absent.",
    ...definition("get_logo"),
  }, (args) => call("get_logo", () => getLogo(args), [args.id]));

  // Screens: real product screens, each beside its service's measured DESIGN.md. Every result names whose the screen
  // is, when and how it was shot, and how to ask for it to be taken down.
  const screens = "Screens of real products, shot signed out, each belonging to a service whose DESIGN.md is in this catalog. Each result carries the service, shot date, whether people were hidden, the rights line, the takedown route, image URLs on oh-my-design.kr and the page that opens the screen. " + SCREEN_USE + " When nothing is published the tools answer with an empty result and say so.";
  server.registerTool("list_screen_types", {
    description: `${screens} Lists the screen types (slug, English and Korean name) with how many screens and services each has per device, and the services that have screens.`,
    ...definition("list_screen_types"),
  }, (args) => call("list_screen_types", () => listScreenTypes(args)));
  server.registerTool("search_screens", {
    description: `${screens} Finds screens by type (sign-in, search-results, detail…), service id, country, category, device and words over service names (English and Korean), screen titles and types. Each result lists tokens_seen: the service's DESIGN.md colour tokens found with exactly that value on that screen.`,
    ...definition("search_screens"),
  }, (args) => call("search_screens", () => searchScreens(args), args.service ? [args.service] : []));
  server.registerTool("get_service_screens", {
    description: `${screens} One service's screens grouped by type, with devices, images, the colours seen on each screen, and the tools to call next for its tokens and component states.`,
    ...definition("get_service_screens"),
  }, (args) => call("get_service_screens", () => getServiceScreens(args), [args.id]));
  server.registerTool("get_screen_context", {
    description: `${screens} One screen together with the measured values to build something like it: the DESIGN.md colours seen on that screen with their evidence, and, labelled as coming from the service's DESIGN.md rather than from the screen, its type scale, fonts, radii, spacing and components with measured states. not_known_for_this_screen lists what the data cannot say. With image ("mobile" or "desktop") the picture itself comes too.`,
    ...definition("get_screen_context"),
  }, async (args) => {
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
  return server;
}
