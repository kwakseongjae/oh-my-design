import { defineConfig } from 'vitest/config';

const BENCH = 'test/unit/bench/**/*.test.{ts,mjs}';
const PACKAGED = 'test/unit/cli/packaged-*.test.ts';

// `npm test` runs all three. CI picks them with --project, from scripts/ci/plan.mjs.
export default defineConfig({
  test: {
    globals: true,
    // A limit here only catches a hang. Most of these tests start node processes, and vitest's 5 s default
    // failed them on a busy machine with nothing wrong in the code.
    testTimeout: 60_000,
    hookTimeout: 60_000,
    projects: [
      { extends: true, test: { name: 'core', include: ['test/unit/**/*.test.{ts,mjs}'], exclude: [BENCH, PACKAGED] } },
      { extends: true, test: { name: 'package', include: [PACKAGED], globalSetup: 'test/unit/cli/packaged-fixture.ts' } },
      { extends: true, test: { name: 'bench', include: [BENCH] } },
    ],
  },
});
