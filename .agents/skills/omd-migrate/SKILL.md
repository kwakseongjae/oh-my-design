---
name: omd:migrate
description: "For requests to migrate a catalog reference to the current format. That migration is finished: every reference is DESIGN.md v3, so the request is an update through omd:add-reference."
argument-hint: "<brand-id>"
user-invocable: true
---

# omd:migrate — the catalog migration is finished

Every catalog reference is DESIGN.md v3 (`spec/design-md-v3.md`), converted on 2026-10-14. Nothing is
left to migrate. **Catalog writes are open**: to refresh a reference, use the UPDATE path of
`omd:add-reference`.

A project's own `DESIGN.md` is a different case: `omd design-md migrate` stages a Core v2 candidate for
it and never replaces the input (`MIGRATION.md`).

## Still refused

`LEGACY_CATALOG_FORMAT_BLOCKED`

- Turning a catalog reference back into OmD 0.1 or Core v2. Both are read only.
- `migrate-frontmatters`, the OmD 0.1 migration tool, on a v3 file. It stops on one.
