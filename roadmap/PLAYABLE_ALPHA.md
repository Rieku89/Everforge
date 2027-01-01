# Playable alpha roadmap — 2026-12-31

Status: incremental work, no deployment. Gameplay-first supersedes the earlier order of art-only milestones, not their archived design or production history.

## Verified starting point
- Main commit 5659d1e6fe6496a4dbccefe3425cd09ce185687c.
- Production v0.4.3, both permanent aliases, Vercel deployment dpl_HLVLuNBZTTg9DpvbgG9gMRK2WQyS READY. Deployed index UID 717e8cc56defd3ad48459e9bde9d4234dc1c0781 matches release checkpoint and independently retrieved index SHA-1. Git blob 91e3e25909c2760597fab563370988ea9dc6015b; SHA-256 9605de43c00965cfb7c965898d8ed390e9d4bd6105f3ac66afcab60755d6e0bc.
- v0.4.4 Weapon Atelier is a nonpromoted art candidate; preserve it for later. v0.4.5 bestiary is a design-only branch of work, not deployed.
- v0.4.3 has 200 floors, combat/farming, three weapon families, refinement, mastery, synthesis, abilities, prestige/artifacts and efficiency telemetry. Do not discard existing mechanics or saves. Current economy remains unchanged pending player data.
- Baseline original test suite rerun: 168/168 passes. Real device Safari and long-term progression remain untested.

## Gameplay-first sequence
| Stage | Scope | State |
|---|---|---|
| A0 | Verify exact current source and production; reconcile concepts and classify gaps; rerun baseline tests | Done for available source materials; art binaries and missing original descriptions tracked |
| A1 | World topology + stable IDs; migration adapter, floor/boss schedule and first-clears, durable portal state | Isolated foundation implemented and tested; production integration, real browser checks and final policy review remain release gates |
| A2 | Tier I world content implementation and a complete bounded playable Realm I slice: combat encounter tables, progression tests, farm/travel, save/load/offline | Verdant Hollow pilot 1–200 implemented and tested in isolation; actual browser, canonical account, legacy route migration and additional biome content remain |
| A3 | Equipment foundation: six families, original identity triangle/hybrid disciplines, actual rarity/branch rules; tier acquisition/fragment restoration; distinct equipment trees | Pending; reconcile Tier I atlas and proposed Tier II–IV trees |
| A4 | Natural growth, spectrumization, inheritance/reserve, legacy ability slots, refinement/mastery interaction; adjustable allocation and safe donor automation | Pending; exact math and compatibility audit first |
| A5 | Armor/accessories, slots/unlocks, regional materials, guardian rewards, companions and horizontal growth; equipment acquisition matrix | Pending; stats, drops and recipe decisions intentionally unresolved |
| A6 | Remaining realms and biome content; progression/economy simulations, optional prestige, offline accounting, collection/bestiary/archive | Pending; no mandatory reset or loss of progress |
| A7 | Alpha release gate: stable save migration, mobile controls, real combat/loop, long simulation, UI/browser/Safari checks, rollback archive and documented known gaps | Pending |
| A8 | Sprites, equipment avatar, monster redesign, environments, animations and audio; art candidate reviewed only after gameplay stabilizes | Deferred per user |

## First playable target
One continuous Realm I vertical slice, with the core progression loop playable from a new account and a migrated legacy save: combat, farming, equipment development, guarded milestones and return travel. Full four-realm content and advanced systems can be staged afterward. This ordering is a development recommendation, not an unapproved new mechanic or a release scope commitment.

## Immediate next work
A2 follow-up: Verdant Hollow isolated candidate (floors 1–200, actual v0.4.3 combat and equipment, A1 progression, atomic floor-clear rewards, offline persistence) is implemented; see alpha/verdant-pilot/README.md and TESTS.md. Before broader rollout, resolve cross-tab save locking and run real browser/mobile tests, integrate canonical shared account with legacy adapter without duplicating or losing rewards, exercise sustained new-account and migrated-build progression, then extend into Ironroot Mines with portal/farm validation. Review provisional grandfathered portal policy and legacy reward equivalence before enabling live migration. Retain baseline cap, balance and save key in production until a full tested release exists. Do not promote v0.4.4 merely to advance version numbers. Real browser/iPhone testing remains outstanding.

## Stop conditions
No mass rename or missing-description reconstruction in this import. No automatic item or floor loss, hidden stat rebalancing, altered relic costs, new mandatory currency, guessed drop matrix, or production deployment. No release until verified source, save migration, gameplay tests, mobile review, current and fallback source/archive and changelog are complete.

Follow-up: read-only legacy preflight finished; no destination mapping selected and no real save touched. The additional weapon recovery archive contains no verbatim designs. See history/concepts/2026-12-31-followup.md.

A1 foundation checkpoint: history/concepts/2026-12-31-a1-world-migration.md; all 4000 planned floor transitions and replay guards tested. New alpha storage key isolated; no live save change. Real Chromium blocked before launch due missing binary.

A2 Verdant checkpoint: history/concepts/2026-12-31-a2-verdant-pilot.md; actual 200-floor combat route executed with deliberately overpowered synthetic equipment, 10 pilot suites passed. Fresh accounts tested for 60 simulated minutes with existing development actions. Numeric tuning and the three recovered candidate creatures are provisional. No production deployment or live migration.

