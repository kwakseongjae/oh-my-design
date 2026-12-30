---
name: omd-token-backfill
description: "Add or correct token values on an existing catalog reference. Writes are open and go through the DESIGN.md v3 writer; only measured or published values are added."
---

# omd:token-backfill — token values of an existing reference

**Catalog writes are open** in DESIGN.md v3. Tokens live in the Google frontmatter of `DESIGN.md`
(`colors`, `typography`, `rounded`, `spacing`, `components`) and their evidence in `reference.json`.
Both are written by the UPDATE path of `omd:add-reference`: `readReferenceSource`, then `writeReference`.

## Still refused

`LEGACY_CATALOG_FORMAT_BLOCKED`

- A `tokens:` block in a catalog `DESIGN.md`. That is the OmD 0.1 shape, which is read only.
- Text patches on a v3 file. `apply-measured-palette` still reads OmD 0.1 text and stops on one.
- A value without a measurement or a published source. It stays absent.
