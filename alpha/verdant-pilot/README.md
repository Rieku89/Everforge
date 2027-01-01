# A2 — Verdant Hollow playable pilot

**Candidate only, NOT released.** Source baseline: v0.4.3, SHA-256 `9605de43c00965cfb7c965898d8ed390e9d4bd6105f3ac66afcab60755d6e0bc`. Pure A1 topology and progression are bundled; the original combat, inventory, equipment/development, merchant, abilities, mastery, refinement, allocation, telemetry and capped offline engine are reused. No art changes. Production v0.4.3 remains untouched.

## Scope
- Realm I, biome 1, floors 1–200: Sunlit Threshold (1–100), Forgotten Grove (101–200).
- Eight legacy normal species, three recovered provisional additions (Mossback Scarab, Gravecap, Hollow Stag), Thornback Behemoth (100), Heartwood Guardian (200). Ranked versions of existing species serve as the intermediate minibosses/elites; no new permanent boss species invented.
- 16 minibosses, 2 elites, 1 major boss, 1 biome guardian. Every tenth floor has one rank, not overlapping bosses. Completion stays at floor 200 in farm mode.
- Real combat, progression, farm/travel to cleared floors, push frontier, gold/material/XP/core rewards and equipment growth. First clears are atomic in local storage.
- Existing production progression, equipment rules and temporary merchant remain unchanged; no new equipment tiers, crafting materials, final drop matrix, permanent economy tuning or visual assets.
- The three recovered additions and all new numeric tuning are provisional. Even the baseline regular encounters retain the old ordering/scaling only on floors 1–20; milestone schedule changes for the new route.

## Run locally
From repo root (Node.js 18+):
```sh
node alpha/verdant-pilot/build.cjs
node alpha/verdant-pilot/build.cjs --check
node alpha/verdant-pilot/test_pilot.cjs
node alpha/verdant-pilot/simulate.cjs
```
Open the generated `alpha/verdant-pilot/index.html` using a local static server on a separate test origin, single tab only. It is a test artifact, not a published website. Pilot saves are incompatible with live saves; do not import real player data. See SAVE_SCHEMA.md.

## Release gates
Actual browser and iPhone UI checks, multiple-tab locking and canonical migrated/shared account integration remain open, as do fresh progression through 200 and balance testing. Ironroot Mines and other biomes not playable in this candidate. Optional prestige disabled for the pilot only; production prestige remains unchanged. No deployment or promotion until required checks complete.

