import { z } from "zod";
import metadata from "./catalog.generated.json";
import { PKG_VERSION } from "@/data/version.generated";
import { BRIEF_PURPOSES } from "@/lib/brief/brief";
import { LOGO_FORMATS, LOGO_KINDS, TERMS } from "@/lib/logo-index.server";
import { REFERENCE_CATEGORIES } from "@/lib/reference-categories";

export const NOTICE = "Descriptions of public product surfaces for design reference. Not affiliated with or endorsed by the companies named.";
export const CATALOG = { ...metadata, version: PKG_VERSION };
export const TOKEN_GROUPS = ["colors", "typography", "rounded", "spacing", "shadow", "motion"] as const;
export const ASPECTS = ["colors", "typography", "radius", "components", "motion"] as const;
export const SECTIONS = ["Overview", "Colors", "Typography", "Layout", "Elevation & Depth", "Motion & Easing", "Components", "Do's and Don'ts", "Voice & Tone", "Agent Prompt Guide", "Governance", "CJK Typesetting"] as const;
export const STATES = ["hover", "pressed", "focus"] as const;
export const DEVICES = ["mobile", "desktop"] as const;
export const CONTEXT_GROUPS = ["typography", "rounded", "spacing", "components"] as const;
/** The one sentence every screen tool's description and response carries. */
export const SCREEN_USE = "Study layout and patterns; do not copy a company's branding, text or images verbatim.";
export const SEEN_ON_SCREEN = "seen on this screen" as const;
export const FROM_DESIGN_MD = "from this service's DESIGN.md, not claimed to be on this screen" as const;
export const FROM_CAPTURE = "counted from the captured page's element boxes, not checked by eye" as const;

export const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;
/** What a person sees in a client's tool list. */
export const titles = {
  search_references: "Search design references",
  get_design_brief: "Get a short design brief",
  get_reference: "Get a reference's summary",
  get_design_md: "Read a DESIGN.md",
  get_tokens: "Get design tokens with evidence",
  get_component_states: "Get component values and states",
  compare_references: "Compare references side by side",
  search_logos: "Find logos and icons",
  get_logo: "Get one company's logo",
  list_screen_types: "List screen types",
  search_screens: "Search product screens",
  get_service_screens: "List a service's screens",
  get_screen_context: "Get one screen with its design values",
} as const;
/** What an agent reads to choose a tool. How the tools work together is in the server's instructions (server.ts). */
export const descriptions = {
  search_references: "Find design references by company, product type, mood or colour, in English, Korean, Japanese or Chinese. Gives the id the other tools take.",
  get_design_brief: "Start here: one reference in 1,000 characters, each value copied from its file.",
  get_reference: "One reference's status, sections, counts and sources.",
  get_design_md: "The whole DESIGN.md, or only the sections named.",
  get_tokens: "Tokens and faces. No groups: every value, short, source id if known. Named groups: in full.",
  get_component_states: "Components' measured hover, pressed, focus; parts of a screen by name.",
  compare_references: "The same values of 2 to 4 references side by side.",
  search_logos: "Several companies' logos and icons in one call, by name or by country and category.",
  get_logo: "One company's logo files by id, with their terms. Not a licence, and the list may be empty.",
  list_screen_types: `Types of real product screens, with counts. ${SCREEN_USE}`,
  search_screens: `Find real product screens by type, service or words. ${SCREEN_USE}`,
  get_service_screens: `One service's screens by type. ${SCREEN_USE}`,
  get_screen_context: `One screen with its design values. image adds the picture, under a smaller limit. ${SCREEN_USE}`,
} as const satisfies Record<keyof typeof titles, string>;
const id = z.string().min(1).max(80);
/**
 * What each tool takes. Every client downloads this list on every connection (lib/mcp/tool-list.ts), so a field is
 * described only when its name and its choices do not say it.
 */
export const inputs = {
  search_references: z.object({
    query: z.string().max(500).optional(),
    country: z.array(z.string().min(1).max(40)).max(30).optional(),
    category: z.array(z.string().min(1).max(80)).max(30).optional(),
    status: z.enum(["verified", "any"]).optional(),
    limit: z.number().int().min(1).max(20).optional(),
  }).strict(),
  get_design_brief: z.object({
    id,
    for: z.enum(BRIEF_PURPOSES).optional().describe("What you are making; the values are the same."),
    lang: z.enum(["en", "ko"]).optional(),
  }).strict(),
  get_reference: z.object({ id }).strict(),
  get_design_md: z.object({ id, sections: z.array(z.enum(SECTIONS)).min(1).max(SECTIONS.length).optional() }).strict(),
  get_tokens: z.object({ id, groups: z.array(z.enum(TOKEN_GROUPS)).min(1).max(TOKEN_GROUPS.length).optional() }).strict(),
  get_component_states: z.object({ id, component: z.string().min(1).max(160).optional(), evidence: z.boolean().optional().describe("Add each value's source, method and date.") }).strict(),
  compare_references: z.object({ ids: z.array(id).min(2).max(4).refine((ids) => new Set(ids).size === ids.length, "Use distinct reference ids."), aspects: z.array(z.enum(ASPECTS)).min(1).max(ASPECTS.length).optional() }).strict(),
  search_logos: z.object({
    names: z.array(z.string().max(80)).max(20).optional().describe("In any language."),
    country: z.array(z.string()).optional(),
    category: z.array(z.enum(REFERENCE_CATEGORIES)).optional(),
    kind: z.enum(LOGO_KINDS).optional(),
    format: z.enum(LOGO_FORMATS).optional(),
    limit: z.number().int().min(1).max(20).optional(),
  }).strict(),
  get_logo: z.object({ id }).strict(),
  list_screen_types: z.object({}).strict(),
  search_screens: z.object({
    query: z.string().max(200).optional(),
    type: z.string().min(1).max(40).optional().describe("From list_screen_types."),
    service: id.optional(),
    country: z.array(z.string().min(1).max(40)).max(30).optional(),
    category: z.array(z.string().min(1).max(80)).max(30).optional(),
    device: z.enum(DEVICES).optional(),
    limit: z.number().int().min(1).max(30).optional(),
  }).strict(),
  get_service_screens: z.object({ id, device: z.enum(DEVICES).optional() }).strict(),
  get_screen_context: z.object({
    id,
    key: z.string().min(1).max(64).describe("From search_screens."),
    include: z.array(z.enum(CONTEXT_GROUPS)).min(1).max(CONTEXT_GROUPS.length).optional(),
    image: z.enum(DEVICES).optional(),
    evidence: z.boolean().optional().describe("Add each value's source, method and date."),
  }).strict(),
};
export type ToolName = keyof typeof inputs;
/**
 * The tools that hand out companies' marks or pictures of their screens. A second address that serves values only would
 * leave out exactly these.
 */
export const MARK_AND_SCREEN_TOOLS = ["search_logos", "get_logo", "list_screen_types", "search_screens", "get_service_screens", "get_screen_context"] as const satisfies readonly ToolName[];
export type ToolInput<T extends ToolName> = z.infer<(typeof inputs)[T]>;

const record = z.record(z.string(), z.json());
export const evidenceSchema = z.object({
  status: z.literal("unsourced").optional(),
  method: z.string().optional(),
  surface: record.optional(),
  source: record.optional(),
  captured: z.string().optional(),
}).catchall(z.json());
const trust = { trust: z.literal("unverified").optional(), reason_codes: z.array(z.string()).optional() };
export const urlsSchema = z.object({ page: z.string(), page_ko: z.string().optional(), raw: z.string() });
export const summarySchema = z.object({
  id: z.string(), name: z.string(), display_name_ko: z.string().optional(),
  country: z.string(), category: z.string(), homepage: z.string().optional(),
  status: z.enum(["verified_v2", "partial", "legacy"]),
  verified_at: z.string().optional(), next_reverify_at: z.string().optional(),
  urls: urlsSchema, absent: z.array(z.string()), ...trust,
});
export const substituteSchema = z.object({
  brand_family: z.string(), script: z.string(), family: z.string(),
  label: z.literal("substitute — not the brand face"),
  metrics: record,
}).catchall(z.json());
export const valueSchema = z.object({
  path: z.string(), value: z.json(), evidence: evidenceSchema,
  substitutes: z.array(substituteSchema).optional(), ...trust,
});
export const componentSchema = z.object({
  id: z.string(), type: z.string().optional(), type_evidence: evidenceSchema.optional(),
  description: z.string().optional(), rest: z.array(valueSchema),
  states: z.object({ hover: z.array(valueSchema).optional(), pressed: z.array(valueSchema).optional(), focus: z.array(valueSchema).optional() }),
  not_measured: z.array(z.enum(STATES)), absent: z.array(z.string()), ...trust,
});
/** A stand-in beside a value: family, script and label, and in a named group the brand_family too. Its measurements are once in the same answer, in fonts.substitutes, under the same brand_family, script and family. */
const namedStandIns = z.array(substituteSchema.partial({ brand_family: true, metrics: true })).optional();
/** A value of a token answer: with its evidence when its group was named, else short (lean.ts), with the id of its source. */
const tokenValue = valueSchema.extend({ evidence: evidenceSchema.optional(), source: z.string().optional(), substitutes: namedStandIns });
/** The same without the source of each value, which these answers give only on request (lean.ts). */
const leanValue = valueSchema.extend({ evidence: evidenceSchema.optional(), substitutes: namedStandIns });
const leanComponent = componentSchema.extend({
  rest: z.array(leanValue),
  states: z.object({ hover: z.array(leanValue).optional(), pressed: z.array(leanValue).optional(), focus: z.array(leanValue).optional() }),
});
export const fontsSchema = z.object({
  faces: z.record(z.string(), record).optional(),
  substitutes: z.array(substituteSchema).optional(),
  safe_defaults: z.record(z.string(), z.array(z.object({ family: z.string(), label: z.literal("safe default (not the brand face)") }))).optional(),
  narrative: z.string().optional(),
});
const termsSchema = z.object({
  status: z.enum(Object.values(TERMS) as [string, ...string[]]),
  rule: z.string().optional(), rule_url: z.string().optional(), read: z.string().optional(),
});
const removalSchema = z.object({ how: z.string(), url: z.string() });
const companySchema = z.object({ id: z.string(), name: z.string(), display_name_ko: z.string().optional() });
const common = {
  catalog: z.object({ version: z.string(), reference_ast: z.string(), generated: z.string() }),
  notice: z.literal(NOTICE), absent: z.array(z.string()),
};
const referenceOutputs = {
  search_references: z.object({ ...common, results: z.array(summarySchema.extend({ match: z.array(z.string()), score: z.number() })), search_mode: z.enum(["keyword", "hybrid"]) }),
  get_design_brief: z.object({
    ...common, reference: summarySchema, lang: z.enum(["en", "ko"]), for: z.enum(BRIEF_PURPOSES).optional(),
    brief: z.string(), values: z.array(z.object({ role: z.string(), path: z.string(), value: z.string() })),
    not_in_brief: z.array(z.string()),
  }),
  get_reference: z.object({
    ...common, reference: summarySchema,
    sections: z.array(z.object({ title: z.string(), characters: z.number().int() })),
    counts: z.object({ token_groups: z.record(z.string(), z.number().int()), parts: z.number().int(), components_with_measured_states: z.number().int() }),
    sources: z.array(record), surfaces: z.array(record), conflicts: z.array(z.json()),
  }),
  get_design_md: z.object({ ...common, reference: summarySchema, markdown: z.string() }),
  get_tokens: z.object({ ...common, reference: summarySchema, groups: z.record(z.string(), z.array(tokenValue)), fonts: fontsSchema.optional(), sources: z.array(record).optional(), short_form: z.string().optional(), omitted_for_size: z.array(z.enum(TOKEN_GROUPS)).optional() }),
  get_component_states: z.object({
    ...common, reference: summarySchema, components: z.array(leanComponent),
    parts: z.array(z.object({ name: z.string(), about: z.string(), inside: z.string().optional(), uses: z.array(tokenValue).optional() })).optional(), parts_note: z.string().optional(),
    evidence_left_out: z.string().optional(),
  }),
  compare_references: z.object({
    ...common, references: z.array(summarySchema),
    rows: z.array(z.object({ aspect: z.enum(ASPECTS), path: z.string(), values: z.record(z.string(), valueSchema), absent: z.array(z.string()) })),
  }),
  search_logos: z.object({
    ...common, total: z.number().int(),
    companies: z.array(companySchema.extend({
      asked: z.array(z.string()).optional(), country: z.string(), category: z.string().optional(), page: z.string().optional(),
      files: z.array(z.object({
        url: z.string(), kind: z.enum(LOGO_KINDS), format: z.enum(LOGO_FORMATS), width: z.number(), height: z.number(), for_dark_background: z.boolean().optional(),
        source: z.string(), source_url: z.string().optional(), licence: z.string().optional(), licence_note: z.string().optional(), attribution: z.string().optional(),
        terms: termsSchema,
      })),
    })),
    withheld: z.array(companySchema.extend({ asked: z.array(z.string()).optional(), reason: z.string(), rule_url: z.string() })).optional(),
    no_file: z.array(companySchema.extend({ asked: z.array(z.string()), held_instead: z.array(z.string()).optional() })).optional(),
    not_found: z.array(z.object({ asked: z.string(), similar: z.array(companySchema).optional() })).optional(),
    note: z.string(), ownership: z.string(), removal: removalSchema,
  }),
  get_logo: z.object({
    ...common, reference: z.object({ id: z.string(), name: z.string(), urls: urlsSchema.optional() }),
    logos: z.array(z.object({
      variant: z.string(), url: z.string(), format: z.literal("svg"), width: z.number(), height: z.number(), default: z.boolean(), for_dark_background: z.boolean().optional(),
      source: z.string(), source_url: z.string().optional(), licence: z.string(), licence_note: z.string().optional(), attribution: z.string().optional(),
      terms: termsSchema,
    })),
    icon: z.object({ url: z.string(), format: z.string(), width: z.number(), height: z.number(), source_url: z.string(), page_url: z.string(), captured: z.string(), note: z.string(), terms: termsSchema }).optional(),
    guideline_url: z.string().optional(), withheld: z.string().optional(), ownership: z.string(), removal: removalSchema,
  }),
};

// ---- screens -------------------------------------------------------------------------------------------------------
const deviceCounts = z.object({ any: z.number().int(), mobile: z.number().int(), desktop: z.number().int() });
export const screensBlockSchema = z.object({
  published: z.boolean(),
  generated: z.string().optional(),
  services: z.number().int(),
  screens: z.number().int(),
  use: z.literal(SCREEN_USE),
  takedown: z.object({ en: z.string(), ko: z.string(), url: z.string() }),
  message: z.string().optional(),
});
export const screenTypeSchema = z.object({ slug: z.string(), name_en: z.string(), name_ko: z.string() });
export const screenServiceSchema = z.object({
  id: z.string(), name: z.string(), display_name_ko: z.string().optional(),
  country: z.string(), category: z.string(),
  status: z.enum(["verified_v2", "partial", "legacy"]), ...trust,
  urls: z.object({ design_md_page: z.string(), design_md_raw: z.string(), screens: z.string(), screens_ko: z.string() }),
});
export const provenanceSchema = z.object({
  shot: z.string().optional(), signed_out: z.boolean(), masked: z.boolean(),
  masked_note: z.string().optional(), rights: z.string(), takedown: z.string(),
});
const imageSchema = z.object({ width: z.number().int(), still: z.string(), thumb: z.string().optional(), page: z.string(), page_ko: z.string() });
export const seenColorSchema = z.object({ path: z.string(), token: z.string(), value: z.string(), label: z.literal(SEEN_ON_SCREEN) });
export const screenSchema = z.object({
  key: z.string(), title: z.string(), type: screenTypeSchema, state: z.string().optional(),
  devices: z.array(z.enum(DEVICES)),
  images: z.object({ mobile: imageSchema.optional(), desktop: imageSchema.optional() }),
  provenance: provenanceSchema,
  tokens_seen: z.array(seenColorSchema),
  absent: z.array(z.string()),
});
const outlineWidthSchema = z.object({
  width: z.number().int(), viewport: z.object({ width: z.number().int(), height: z.number().int() }),
  page_height: z.number().int().optional(), elements_capped: z.boolean(),
  first_viewport: z.object({
    counts: z.record(z.string(), z.number().int()),
    controls: z.array(z.object({ role: z.string(), box: z.object({ x: z.number().int(), y: z.number().int(), w: z.number().int(), h: z.number().int() }), radius: z.number().optional(), fill: z.string().optional() })),
  }),
  whole_page: z.object({ counts: z.record(z.string(), z.number().int()) }),
});
export const outlineSchema = z.object({ label: z.literal(FROM_CAPTURE), basis: z.string(), mobile: outlineWidthSchema.optional(), desktop: outlineWidthSchema.optional() });
const nextSchema = z.object({ design_md: z.string(), tools: z.array(z.object({ name: z.string(), arguments: record, gives: z.string() })) });
const screensCommon = { ...common, screens: screensBlockSchema };
const screenOutputs = {
  list_screen_types: z.object({
    ...screensCommon,
    types: z.array(screenTypeSchema.extend({ screens: deviceCounts, services: deviceCounts })),
    services: z.array(screenServiceSchema.extend({ shot: z.string().optional(), signed_out: z.boolean(), screens: deviceCounts })),
  }),
  search_screens: z.object({
    ...screensCommon,
    total: z.number().int(),
    results: z.array(z.object({ service: screenServiceSchema, screen: screenSchema, match: z.array(z.string()).optional(), score: z.number().optional() })),
  }),
  get_service_screens: z.object({
    ...screensCommon,
    reference: summarySchema.optional(),
    urls: z.object({ screens: z.string(), screens_ko: z.string() }).optional(),
    provenance: provenanceSchema.omit({ masked: true, masked_note: true }).optional(),
    counts: deviceCounts.optional(),
    groups: z.array(z.object({ type: screenTypeSchema, screens: z.array(screenSchema) })),
    colors: z.array(z.object({ path: z.string(), token: z.string(), value: z.string(), seen_on: z.array(z.string()) })).optional(),
    next: nextSchema.optional(),
  }),
  get_screen_context: z.object({
    ...screensCommon,
    reference: summarySchema.optional(),
    screen: screenSchema.optional(),
    image: z.object({ returned: z.boolean(), device: z.enum(DEVICES), width: z.number().int().optional(), rendition: z.enum(["still", "small"]).optional(), reason: z.string().optional() }).optional(),
    outline: outlineSchema.optional(),
    seen_on_this_screen: z.object({
      label: z.literal(SEEN_ON_SCREEN), basis: z.string(),
      colors: z.array(seenColorSchema.extend({ design_md: leanValue.optional(), design_md_value_now: z.string().optional() })),
    }).optional(),
    compared_not_seen: z.array(z.object({ path: z.string(), token: z.string(), value: z.string() })).optional(),
    from_design_md: z.object({
      label: z.literal(FROM_DESIGN_MD),
      typography: z.array(leanValue).optional(), fonts: fontsSchema.optional(),
      rounded: z.array(leanValue).optional(), spacing: z.array(leanValue).optional(),
      components: z.array(leanComponent).optional(),
      omitted_for_size: z.array(z.enum(["components", "fonts", "typography", "spacing", "rounded"])).optional(),
    }).optional(),
    not_known_for_this_screen: z.array(z.string()).optional(),
    evidence_left_out: z.string().optional(),
    next: nextSchema.optional(),
  }),
};
export const outputs = { ...referenceOutputs, ...screenOutputs };

export type Summary = z.infer<typeof summarySchema>;
export type Evidence = z.infer<typeof evidenceSchema>;
export type SourcedValue = z.infer<typeof valueSchema>;
export type Component = z.infer<typeof componentSchema>;
export type Fonts = z.infer<typeof fontsSchema>;
export type Substitute = z.infer<typeof substituteSchema>;
export type Json = z.infer<ReturnType<typeof z.json>>;

export function envelope<T extends object>(data: T, absent: readonly string[] = []) {
  return { catalog: CATALOG, notice: NOTICE, absent: [...new Set(absent)], ...data };
}

export class CatalogError extends Error {
  constructor(public readonly code: string, message: string) { super(message); }
}

export function errorEnvelope(code: string, message: string) {
  return envelope({ error: { code, message } });
}
