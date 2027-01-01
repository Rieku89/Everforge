# Source reconciliation and alpha development checkpoint

Date: 2026-12-31. Baseline Git main 5659d1e6fe6496a4dbccefe3425cd09ce185687c, 314 tree entries, complete recursive tree. No prior path collisions with imported files. Production unchanged.

## Imported content and provenance
- design/concepts/2026-12-31 and its roadmap/history: exact 15-entry concept ZIP, both supplied copies byte-identical; internal checksum manifest verified.
- design/recovery/2026-12-31: exact checkpoint ZIP's eight source docs and manifest (checksums verified), combined Markdown, recovered 20-record bestiary data (all original fields except embedded image bytes, replaced with byte counts and hashes).
- Visual manifest: all 27 original reference image hashes verified against the original ZIP; internal Library IDs removed because the repository is public. Artwork itself remains in the source ZIP, not copied into production or Git in this pass. Embedded bestiary art likewise stays in its HTML archive.
- history/recovered-v0.2.1: historical text/code snapshot and standalone source/archive instructions, explicit obsolete/reconstructed status. Icon binary retained in original ZIP; historical runtime is never a production baseline.
- original project source filenames, checksums and byte counts are recorded in 2026-12-31-source-inventory.json.
- alpha/world: standalone topology registry, lookup module and tests; no runtime connection.

## Reconciliation gaps and decisions
- v0.4.3 verified source, current aliases and original test file hash. Existing v0.4.4 art candidate remains staged; v0.4.5 concept roster has 56 IDs; recovered 20 entries are a separate proposed supplement, not a replacement. Preserve existing IDs, names and saved equipment. New names must be audited for collisions and grounded naming later.
- 675 proposed Tier II–IV names/forms are archived; 648 individual evolution descriptions are marked missing in the supplied registry. Root summaries not equivalent to full original text; no fabricated reconstruction. Additional old conversations may contain originals. Prior proposed Tier II designs superseded, not live source.
- 4000-floor structure clashes with old 200-floor topology. No automatic reinterpretation; existing prestige/mastery continue until validated compatibility plan. Tier unlocks, guardian progression, permanent portals, regional materials, drop matrix, hybrid weights, rarity budget and exact progression formulas not implemented.
- Archived visual style and armor/accessory plans stay design-only. Regional materials and crafting were deferred to a later coordinated high-reasoning audit. Guardian gear and recurring challenges are limited experimental scope; no new recipes, effects, or price balance set here.
- New standalone alpha topology code uses stable rNN-bNN IDs and the recovered working region names. No release number assigned. No changes to player saves, release files or production URL. Actual device/browser smoke not run in this task.
