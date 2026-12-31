# Phase 06A — Equipment schema and migration foundation
Date: 2026-12-30 · development only · no deployment.

Parent: Phase05B-H01, Git blob cc0a8b30c05852fcccefaab0bbfbb22ef66f6f9b, branch commit 3d8e8153a3e5ea68207d43ef0ed48b2aa78972a8. This sibling is the continuation point for 06B; all old source, design catalog and artwork remain untouched.

## Implemented
- Immutable, versioned 13-position registry, exactly matching the approved Phase05C slot order. Only the established five positions are released (primary, secondary, torso, legs, ring 1); eight reserved positions disabled.
- Additive `equipmentSlotSchema:1` and per-item `slotType`; existing `equipmentSchema:1` stable physical IDs, game save versions 2–4, ordered equipped/preset serialization, crystal IDs, lineage, revisions and storage key are retained. The physical slot snapshot is derived, not another competing mutable map.
- Validates actual gear types (even bag gear), distinct slot assignments and all existing preset references. Invalid or unavailable catalog/slot data fails closed; no invented migrations of unknown types. Existing armor/ring replacement, weapon swaps, legacy armor evolution, shop/boss acquisition, mastery, inheritance, spectrumization, stats, EXP, and content preserved. Invalid weapon role is rejected.
- Exact pre-slot migration and old-client reentry backups, export buttons on Save and recovery screens. Existing account is never reset or silently coerced. Missing metadata from older writers can be inferred using the exact historic rules; no new items granted by the slot migration itself.
- Prior Phase05C catalog and acquisition source hints remain design-only: 27 sets, 135 armor pieces, 54 accessories, 54 ingredients; none of those future 189 pieces/accessories activated. No new balance coefficients, unlock floors, drop rates, recipes or sprites.

## Evidence
[TESTS.md](TESTS.md): 2,196 historical adapted + 38 foundation + 75 Tier II + 59 hybrid + 18 balance + 48 H01 + 95 new = **2,529 passing assertions**, zero final candidate failures (overlapping coverage). Exact old and new source and dedicated slot metadata tests preserved. Real browser executable still absent; no physical iPhone, storage quotas, real concurrent tabs, or fresh endgame progression proven. No release authorization. See [SAVE_SCHEMA.md](SAVE_SCHEMA.md), [BALANCE.md](BALANCE.md), [ACQUISITION.md](ACQUISITION.md), [CHECKPOINT.md](CHECKPOINT.md).

## Next: 06B — staged armor slots
Helmet first; independently define its category/slot type, feature flag, acquisition gate, bounded per-piece budget and equip/unequip UX, then gloves and boots one at a time. Do not simply flip registry flags: existing armor implementation has torso/legs-only helpers and full per-piece effects, and ring economy currently uses the first equipped accessory. Future 06D needs an actual equip/replace and shared-effect/duplicate-signature contract before enabling ring 2 and the other four accessory categories. No production or art work before alpha gates.
