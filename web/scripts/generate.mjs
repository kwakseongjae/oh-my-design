#!/usr/bin/env node
/**
 * Everything generated from web/references, in dependency order and side by side where nothing depends on
 * anything. `npm run dev`, `npm run build` and both reference-pipeline checks run it, so the order is written once.
 *
 *   node scripts/generate.mjs            write everything, llms-full.txt included (dev, build)
 *   node scripts/generate.mjs --check    the gate: committed files must equal what the references produce
 *   node scripts/generate.mjs --reverify write the quality tiers, then check the AST (after a re-verification)
 */
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const WEB_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mode = process.argv[2] ?? "--write";
if (!["--write", "--check", "--reverify"].includes(mode)) throw new Error(`unknown mode: ${mode}`);

function run(command, ...args) {
  return new Promise((done, fail) => {
    spawn(command, args, { cwd: WEB_ROOT, stdio: "inherit" })
      .once("error", fail)
      .once("exit", (code) => (code === 0 ? done() : fail(new Error(`${args.join(" ")} exited ${code}`))));
  });
}
const script = (...args) => run(process.execPath, "--no-warnings", "--experimental-strip-types", ...args);
/** All of them finish before the first failure is reported, so one run names every stale file. */
async function together(...steps) {
  const failed = (await Promise.allSettled(steps)).filter((step) => step.status === "rejected");
  if (failed.length) throw new Error(failed.map((step) => step.reason.message).join("\n"));
}

const ast = (...args) => script("scripts/build-reference-ast.ts", ...args);
const mcpCatalog = () => script("src/lib/mcp/build-catalog.ts");
const quality = (...args) => script("scripts/build-reference-quality.mjs", ...args);
const partIcons = (...args) => script("scripts/build-part-icons.mjs", ...args);

try {
  await script("scripts/build-registry.mjs"); // the AST and the MCP catalog import what it writes
  if (mode === "--check") {
    await together(quality("--check"), script("scripts/build-evidence-ledger.mjs", "--check"), partIcons("--check"), ast(), mcpCatalog());
    await together(
      ast("--check"),
      run("git", "diff", "--exit-code", "--", "src/data/registry.generated.ts", "src/data/catalog-meta.generated.ts",
        "src/data/version.generated.ts", "src/lib/mcp/catalog.generated.json"),
    );
  } else {
    await quality(); // the AST imports it too
    await together(ast(), mcpCatalog(), partIcons(), ...(mode === "--write" ? [script("../scripts/gen-llms-full.cjs")] : []));
    if (mode === "--reverify") await ast("--check");
  }
} catch (error) {
  console.error(`[generate] ${error.message}`);
  process.exit(1);
}
