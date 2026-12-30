# Instant I17–I24 — implementation readiness and test plan
2026-12-30. Planning only; no tests executed in this batch. Baseline: START_HERE.md, releases/v0.4.3/TESTS.md and SAVE_SCHEMA.md, releases/v0.4.4/CHECKPOINT.md. H00 must reconcile newer designs before coding.
## I17 Weapon integration checklist
- Recover approved families, grades, tiers, lineage IDs and exact hybrid rules; preserve existing IDs and legacy names.
- Define acquisition, evolution prerequisites, stat caps, attack interval, affinities, equipment category and merchant eligibility.
- Validate one-time lower-tier inheritance, donor eligibility, rounding, overflow, locks, equipped-item exclusions, atomic consumption, and retention of mastery/refinement/abilities against approved rules.
- Test old families unchanged with seeded parity; new families usable in both slots, all strategies, offline and evolution. No invented multipliers.
## I18 Bestiary integration
- Reconcile expanded roster with 56 baseline IDs, floor/biome mappings, class/weakness/resistance/materials and boss flags; no art-derived mechanics.
- Verify each encounter reachable, rewards credited once, boss progression, revisit/farm behavior, offline parity, counters and fallback art. Preserve old bestiary records.
## I19 Equipment interactions
- Matrix: weapon/armor/accessory x evolution, refinement, mastery, synthesis, fusion, inheritance, prestige, offline, presets, sale and locks.
- For each specify eligibility, costs, retention, refund, caps, failure atomicity and save fields. Existing mastery and refinement rules retained until approved change; avoid double counting bonuses.
## I20 Acceptance gates
- H00 source parity and approved design traceability; no unresolved blocking decisions.
- Existing regression suite plus targeted new assertions; deterministic baseline parity where unchanged; balance simulations; mobile/desktop browser smoke; save migration and export/import roundtrip; verified rollback and immutable deployment parity.
- No production promotion until required checks pass; document residual nonblocking gaps and update source/design/balance/changelog/tests/checkpoint.
## I21 Save test matrix
- Preserve localStorage everforge01, root version 2 unless explicit migration; retain old backups. Existing efficiency schema 1, bounded counters, floor keys 1–200 and history <=10.
- Synthetic fresh, legacy v1/v2, pre-4.1/4.2/4.3, advanced prestige/mastery, locked/equipped gear, crystals and ability progress; compare before/after inventory, stats, resources, IDs, floors and records.
- Import malformed/truncated/unknown data; verify failure leaves current save intact; migration idempotence; reload and export/import file roundtrip; storage failure and rollback with compatible backup. Never use actual player data without explicit consent.
## I22 Mobile test matrix
- Prior tested viewports 390x844, 844x390, 320x640, 1310x790. Repeat plus physical iPhone Safari and installed home-screen mode when available.
- Check no horizontal overflow, safe areas, readable stats, tap targets, scrolling, combat/pause, inventory, evolution, synthesis, confirmation dialogs, save export/import, background/resume and offline once-only rewards.
- Verify update/version endpoint and permanent aliases; test isolated preview before production.
## I23 Tutorial/help outline (draft)
- Choose weapon, equip primary/secondary, push frontier vs farm cleared, inspect weaknesses, spend SP/materials, evolve, learn/fuse abilities, refine/master gear, offline and prestige, export save.
- Explain donor consumption, locks, caps, and rollback warnings before destructive action. Future tiers/hybrids only after implementation; no tutorial claims for unreleased features.
## I24 Known gaps and risk register
- BLOCKER H00: December 30 designs and source reconciliation incomplete.
- BLOCKER for v0.4.4 promotion: real authenticated mobile/desktop smoke pending; 226 assertions, 39 alpha checks and 45 served hashes previously passed.
- OPEN: physical iPhone/Safari, actual browser export/import roundtrip, extended progression and actual player economy samples untested.
- BALANCE RISK: synthetic merchant purchase dominance; do not rebalance without evidence.
- DESIGN OPEN: hybrid weights, tier/inheritance and donor interactions, expanded bestiary/slots, legacy abilities; reconcile exact approvals.
- No new runtime defects established by this planning batch. Prior v0.4.3 tests recorded 168/168 and no known blocking defects.
Next I25–I30 asset inventory and requirements only; no new art.