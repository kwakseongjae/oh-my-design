/**
 * GET /agents.md — one short page that tells any agent what is here and exactly which addresses to open, in plain words:
 * the page to hand to an agent that has no MCP client and no installer. Static, noindex, allowed by robots.txt.
 */
export const dynamic = "force-static";

const SITE = "https://oh-my-design.kr";

const PAGE = `# oh-my-design, for agents

The designs of real companies, measured on their public screens: colours, buttons, type, spacing, and the rules they follow. Use them when someone asks for a page, a slide, a poster or a message "in the style of" a company, or wants a good example to start from. Free, no sign-in, read only.

## If you can only open addresses

1. Find one: ${SITE}/find.md?q=calm+blue+fintech (a company, a kind of product, a mood or a colour; English, Korean, Japanese or Chinese)
2. Read its brief, at most 1,000 characters: ${SITE}/toss/brief.md (Korean labels: ${SITE}/toss/brief.md?lang=ko)
3. Need more? The full file: ${SITE}/toss/design.md

Put another id in place of "toss". Ids come from the search.

## If you can connect an MCP server

Address: ${SITE}/api/mcp (streamable HTTP, no authentication, read only)
Start with search_references, then get_design_brief. Other tools give tokens with their evidence, component states, a comparison, logos, and real product screens as pictures.

If you can run commands but have no MCP client, one plain request works too:

    curl -s ${SITE}/api/mcp -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_design_brief","arguments":{"id":"toss"}}}'

## If you can learn a skill

${SITE}/skills/oh-my-design/SKILL.md (Agent Skills format). It teaches the steps above and the check at the end.

## Rules

- Use only the values listed. A value that is not there is unknown: do not invent it. If you have to choose something yourself, say which part was your choice.
- "UNVERIFIED" in a brief means nobody has re-checked those values. Tell the person.
- If the company's typeface cannot be installed, say so. Do not call another typeface by its name.
- Names, logos and screens belong to their companies. Learn from the design; do not pass your work off as the company's.
- If you keep notes or memories, save the brief and its address together, so you can read it again later.
`;

export function GET() {
  return new Response(PAGE, { headers: { "Content-Type": "text/markdown; charset=utf-8", "X-Robots-Tag": "noindex" } });
}
