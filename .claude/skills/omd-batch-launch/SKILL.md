---
name: omd:batch-launch
description: "Add several references in one batch. Catalog writes are open in DESIGN.md v3; counts and promotion follow only what has landed."
argument-hint: "[category|theme]"
user-invocable: true
---

# omd:batch-launch — several references at once

**Catalog writes are open** in DESIGN.md v3. Each reference is written as `omd:add-reference` says; the
steps of a batch are in `docs/AUTONOMY_LOOP.md` §4 and who runs them in `docs/workers/ROLES.md`.

## Still refused

`LEGACY_CATALOG_FORMAT_BLOCKED`

- A batch in OmD 0.1 or Core v2, or one that mixes formats.
- Counts written by hand. `web/scripts/sync-catalog.mjs` writes them from what is in the catalog.
- A promotion claim about references that have not shipped.
