# A3a/b — equipment identity and six-family playtest foundation

**Isolated development candidate; no production deployment.** Realm I's 1000-floor data and original route are unchanged. The new candidate extends the verified A2e/f runtime, retaining its original three weapon families, mechanics and player-account compatibility. All higher-tier and unrecovered content is separately classified; trial balance is not design approval.

## Registry
- Tier I: existing v0.4.4a atlas, 75 nodes (39 in implemented grades 0–4, 36 planned grades 5–8). Atlas descriptions and proposed names remain design, not recovered original conversational text. Stable IDs derive from family, permanent identity and rarity; no stored name changes. Missing identity is not guessed from saved text; an eligible unresolved original weapon gets an explicit pause-required, one-time choice.
- Tiers II–IV: 27 Common roots and 648 named evolution nodes, 675 total, normalized from the recovered summaries. One Common root summary; 26 missing original root descriptions, all 648 original evolution descriptions missing. No invented replacements. Distinct generation/rarity/lineage metadata; no actual higher-tier or higher-grade effects or acquisition. Three provisional name collision groups retained for subsequent audit, not renamed.
- Six family definitions: Sword, Hammer, Bracelet retain original three identities; Lance Smash/Beast, Scythe Smash/Exorcism, Bow Beast/Exorcism each have two leaning and one balanced variant. Tier I hybrid lore roots/individual descriptions not recovered. All canonical definitions are separate from test-only config.

## Explicitly authorized quick trial
Temporary test Lance, Scythe and Bow are playable only in this candidate: optional clearly labeled starter choice or 100g temporary shop weapon, nine trial variants and current five rarity grades, shared existing synthesis, refinement, mastery, equipment, combat, Weapon EXP and donor rules. Trial labels are generic, NOT new lore names. Original families keep exact existing formulas, names, costs and mechanics. No new acquisition matrix, gear system, currencies, approved higher-tier stats or art. Hybrid damage/weights and thresholds are provisional; see BALANCE.md and trial-balance.json. User authorized quick playtesting, not final tuning.

Interface says Tier and Weapon EXP; technical generation and historical internal ABS stat key remain separate. Existing names, identity, refinement, mastery, traits, skills, inventory and world state preserved. Save version 30005 separate key; only trial items use explicit hybridTrial tag and generation:1. No backward conversion of trial progress to older/production runtime.

## Rebuild and checks
From repository root with Node.js:
```sh
node alpha/equipment-foundation/build_registry.cjs --check
node alpha/equipment-foundation/build.cjs --check
node alpha/equipment-foundation/test_equipment.cjs
node alpha/equipment-foundation/test_boot.cjs
node alpha/equipment-foundation/simulate_quick.cjs
node alpha/equipment-foundation/simulate_fresh.cjs
node alpha/equipment-foundation/simulate_stress.cjs
```
Serve only on a test origin (localhost), open /alpha/equipment-foundation/index.html. Use an explicit backup export and retain previous candidate saves. Actual mobile browser remains unverified; don't release. No final Tier II weapon acquisition or nine-grade expansion until verified and approved numerical definitions.
