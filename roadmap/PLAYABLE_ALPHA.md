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
| A2 | Tier I world content implementation and a complete bounded playable Realm I slice: combat encounter tables, progression tests, farm/travel, save/load/offline | All five Realm I biomes (1–1000) implemented in isolated integrated candidate; all previous supported export migrations, VM combat/routes, synthetic full path and 1000-floor progression audit pass. Real browser/Safari, natural end-to-end pacing and live migration remain release gates |
| A3 | Equipment foundation: six families, original identity triangle/hybrid disciplines, actual rarity/branch rules; tier acquisition/fragment restoration; distinct equipment trees | Pending; reconcile Tier I atlas and proposed Tier II–IV trees |
| A4 | Natural growth, spectrumization, inheritance/reserve, legacy ability slots, refinement/mastery interaction; adjustable allocation and safe donor automation | Pending; exact math and compatibility audit first |
| A5 | Armor/accessories, slots/unlocks, regional materials, guardian rewards, companions and horizontal growth; equipment acquisition matrix | Pending; stats, drops and recipe decisions intentionally unresolved |
| A6 | Remaining realms and biome content; progression/economy simulations, optional prestige, offline accounting, collection/bestiary/archive | Pending; no mandatory reset or loss of progress |
| A7 | Alpha release gate: stable save migration, mobile controls, real combat/loop, long simulation, UI/browser/Safari checks, rollback archive and documented known gaps | Pending |
| A8 | Sprites, equipment avatar, monster redesign, environments, animations and audio; art candidate reviewed only after gameplay stabilizes | Deferred per user |

## First playable target
One continuous Realm I vertical slice, with the core progression loop playable from a new account and a migrated legacy save: combat, farming, equipment development, guarded milestones and return travel. Full four-realm content and advanced systems can be staged afterward. This ordering is a development recommendation, not an unapproved new mechanic or a release scope commitment.

## Immediate next work
A2e/f candidate (alpha/realm-one-complete/) implements 1000 Realm I floors, 50 regular species, 100 milestones including Hollow Monarch final realm guardian. First 800 records/formulas unchanged; explicit 800-floor and older supported export import, shared account, real per-biome clears, route/farming/offline verified in VM. Completion is all five actual prefixes, no forced reset or Realm II access. 15 new suites, 4 mocked boot checks, 168 baseline and prior regressions, 1000-floor clear/replay/farm audit and entire synthetic combat route pass. Ordinary fresh ~48h samples 268–292, all Unique/base Attack 280; natural pacing unverified and requires equipment growth plus encounter-count review. Actual Chromium remains blocked; real Safari, concurrent UI lock and live migration remain release gates.

Next doubled batch A3a: equipment identity/registry and migration compatibility, reconcile existing Tier I atlas, legacy identifiers, grade/rarity/evolution rules and higher-tier proposal source status. A3b: original three families preserved, hybrid Lance (Smash/Beast), Scythe (Smash/Exorcism), Bow (Beast/Exorcism) foundation with safe phased gameplay integration, tests for identity, affinities, family-specific combat and progression. Review exact mechanics, branch rules and stats; no invented original missing descriptions, no final acquisition matrix or graphics. A3 system development can continue in isolated candidate while actual browser release gate remains blocked; do not promote to production. Re-test fresh pacing with actual equipment before claiming Realm I balanced or fully playable naturally.

## Stop conditions
No mass rename or missing-description reconstruction in this import. No automatic item or floor loss, hidden stat rebalancing, altered relic costs, new mandatory currency, guessed drop matrix, or production deployment. No release until verified source, save migration, gameplay tests, mobile review, current and fallback source/archive and changelog are complete.

Follow-up: read-only legacy preflight finished; no destination mapping selected and no real save touched. The additional weapon recovery archive contains no verbatim designs. See history/concepts/2026-12-31-followup.md.

A1 foundation checkpoint: history/concepts/2026-12-31-a1-world-migration.md; all 4000 planned floor transitions and replay guards tested. New alpha storage key isolated; no live save change. Real Chromium blocked before launch due missing binary.

A2 Verdant checkpoint: history/concepts/2026-12-31-a2-verdant-pilot.md; actual 200-floor combat route executed with deliberately overpowered synthetic equipment, 10 pilot suites passed. Fresh accounts tested for 60 simulated minutes with existing development actions. Numeric tuning and the three recovered candidate creatures are provisional. No production deployment or live migration.


A2b integration checkpoint: history/concepts/2026-12-31-a2b-world-integration.md. Per user request, batch two related milestones where safe; test dependencies internally and do not advance through a failed release gate. Production remains v0.4.3. No sprites generated.


A2c/d checkpoint: history/concepts/2026-12-31-a2cd-ashen-frostveil.md. 800/1000 Realm I floors in isolated candidate, not 80% of entire alpha. Recovered 130 master bestiary records and 70 later preview metadata in repository design archive. No new currency or final gear acquisition. Production untouched.

A2e/f checkpoint: history/concepts/2026-12-31-a2ef-realm-one.md. 1000/1000 Realm I floor implementation, synthetic route and data/progression audit complete; balance and real-browser release gates open. Next A3 equipment identity and six-family foundation. Production untouched.
