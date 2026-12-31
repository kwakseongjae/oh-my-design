---
name: omd:add-reference
description: "레퍼런스 카탈로그에 새 회사를 넣거나 이미 있는 레퍼런스를 고친다. 쓰기는 열려 있고, DESIGN.md v3를 쓰는 길 하나로만 한다. 옛 형식(OmD 0.1, Core v2)으로 쓰는 것은 막는다."
argument-hint: "<url|id>"
user-invocable: true
---

# omd:add-reference — write the reference catalog

**Catalog writes are open.** Every `web/references/<id>/` is DESIGN.md v3 (`spec/design-md-v3.md`,
owner 2026-10-13; the whole catalog was converted on 2026-10-14): a `DESIGN.md` with Google
frontmatter and a `reference.json` sidecar. New references have been added in that format since. The
lock that used to stand here waited for a Core v2 catalog; v3 took its place, so nothing waits for it.

The working target and the order of countries are in `docs/AUTONOMY_LOOP.md` §3, the steps of a batch
in §4, and who runs each step in `docs/workers/ROLES.md`.

## Still refused

`LEGACY_CATALOG_FORMAT_BLOCKED`

- Writing a catalog file as OmD 0.1 (a `tokens:` block, numbered sections) or as Core v2. v3 is the
  only format written (spec §12.3); the older two are read only.
- Patching a v3 file as text. `apply-state-values`, `apply-measured-palette`, `apply-primary-tasks`,
  `migrate-frontmatters` and `retire-template-motion` were made for OmD 0.1 text and refuse a v3 file
  until they are ported.
- Editing the `design-md/` mirror, generated data or public counts by hand.
- A placeholder, a guessed value or an unlabelled substitute font (`AGENTS.md`, Hard rules).

Deleting a reference and merging to main stay with the owner (`docs/AUTONOMY_LOOP.md` §1).

## CREATE — a new reference

The work order is `docs/workers/REFERENCE_ORDER_TEMPLATE.md`. Its `front.yaml` and `body.md` keep the
older shape because that is what the assembler reads. `web/scripts/assemble-reference.mjs` turns them
into v3 with the sidecar, checks spec §10 with 0 Google lint errors, and writes nothing when a check
fails. `scripts/workers/land-batch.sh` then brings finished references into the catalog and rebuilds
the generated data; it leaves out any that is not `verified_v2`.

## UPDATE — an existing reference

Read `readReferenceSource(dir).markdown` (`web/scripts/lib/reference-source.mjs`, the older shape),
edit that, and hand it to `writeReference(dir, text)` in `scripts/design-md-v3/writer.mjs`. It converts,
runs the same checks, and writes the file, the sidecar and the `design-md/` mirror, or nothing. A
measured value changes only when a new measurement differs. To fill what a page lacks from the
company's own screens, use `omd:fill-reference`: it does all of this from measured rows.

## First, read the site's own index

Guessing `<brand>.design`, searching `site:<domain>` and searching GitHub all look for a name. None
asks whether the host publishes an index of its own documentation, and that gap was measured four
times. Toss publishes an `llms.txt` with 258 links on a **developer** portal no name-guess reaches, and
our reference documented 2 of the 11 components it lists. Pega's `design.pega.com` was cited correctly
from the first pass and its index was never opened: 42 published components, 0 documented. KRDS
publishes 55 and we cited 21. Of ten hosts with an official design-system surface, five publish a
machine-readable index and none had been read.

The rule and its two traps are written up in `docs/SOURCE_INDEX_BLINDNESS_2026-09-17.md`
(2026-09-19 section). The short version, because it is the part that is easy to get wrong:

- **A file that passes a content check is not necessarily an index.** Pega's `llms.txt` is
  real, well-formed, `text/plain`, correctly sized, and Yoast generated it from five SEO
  pages. It lists zero components out of the 66 its own sitemap publishes.
- **A large index is not a component index.** Kakao's sitemap is real and has 316 URLs, all
  of them API documentation.
