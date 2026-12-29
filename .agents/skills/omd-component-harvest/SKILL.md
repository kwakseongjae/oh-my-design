---
name: omd-component-harvest
description: "Add or correct component and state values on an existing catalog reference. Writes are open and go through the DESIGN.md v3 writer; only measured values are added."
---

# omd:component-harvest — component values of an existing reference

**Catalog writes are open** in DESIGN.md v3. Component and state values go in by the UPDATE path of
`omd:add-reference`: `readReferenceSource`, then `writeReference`, with the evidence that measured them.

## Still refused

`LEGACY_CATALOG_FORMAT_BLOCKED`

- Text patches on a v3 file. `apply-state-values` and `apply-primary-tasks` still read OmD 0.1 text and
  stop on one.
- A state nobody measured. "Not measured" is not "no change", and the value stays absent.
- Edits to the `design-md/` mirror or to a quality tier. The tier is computed from the evidence.
