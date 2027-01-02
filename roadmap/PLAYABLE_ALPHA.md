# Playable alpha roadmap — 2026-12-31

Status: historical roadmap with verified incremental live releases; latest alpha.8, see progression-first roadmap. Gameplay-first supersedes the earlier order of art-only milestones, not their archived design or production history.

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
| A3 | Equipment foundation: six families, original identity triangle/hybrid disciplines, actual rarity/branch rules; tier acquisition/fragment restoration; distinct equipment trees | A3a/b registry and six-family playtest; A3c/d nine-rarity Tier I trial and guardian acquisition/restoration structural preflight implemented; actual higher-tier gear and final acquisition policy deferred |
| A4 | Natural growth, spectrumization, inheritance/reserve, legacy ability slots, refinement/mastery interaction; adjustable allocation and safe donor automation | A4a/b implemented: optional equal-budget growth trial, same-Tier spectrum parity and all-generation compatibility preflight. A4c/d inheritance/reserve/ancestral transfer and legacy dedicated slot fixture model verified; actual effects and higher-Tier activation pending. A4e/f implemented adjustable combat/slot allocation and bounded, secondary-only donor-training trial on cleared farms; advanced automation, real higher-Tier activation and release testing deferred. |
| A5 | Armor/accessories, slots/unlocks, regional materials, guardian rewards, companions and horizontal growth; equipment acquisition matrix | A5a/b implemented 13-slot registry, nine bounded head/hands/feet pilots, separate historical/later armor catalogs; set bonuses inactive. Accessories/guardian/companions/acquisition decisions next. |
| A6 | Remaining realms and biome content; progression/economy simulations, optional prestige, offline accounting, collection/bestiary/archive | Pending; no mandatory reset or loss of progress |
| A7 | Alpha release gate: stable save migration, mobile controls, real combat/loop, long simulation, UI/browser/Safari checks, rollback archive and documented known gaps | Pending |
| A8 | Sprites, equipment avatar, monster redesign, environments, animations and audio; art candidate reviewed only after gameplay stabilizes | Deferred per user |

## First playable target
One continuous Realm I vertical slice, with the core progression loop playable from a new account and a migrated legacy save: combat, farming, equipment development, guarded milestones and return travel. Full four-realm content and advanced systems can be staged afterward. This ordering is a development recommendation, not an unapproved new mechanic or a release scope commitment.

## Immediate next work
A2e/f candidate (alpha/realm-one-complete/) implements 1000 Realm I floors, 50 regular species, 100 milestones including Hollow Monarch final realm guardian. First 800 records/formulas unchanged; explicit 800-floor and older supported export import, shared account, real per-biome clears, route/farming/offline verified in VM. Completion is all five actual prefixes, no forced reset or Realm II access. 15 new suites, 4 mocked boot checks, 168 baseline and prior regressions, 1000-floor clear/replay/farm audit and entire synthetic combat route pass. Ordinary fresh ~48h samples 268–292, all Unique/base Attack 280; natural pacing unverified and requires equipment growth plus encounter-count review. Actual Chromium remains blocked; real Safari, concurrent UI lock and live migration remain release gates.

A3a/b candidate (alpha/equipment-foundation/) implements registry and six-family temporary combat trials, legacy compatibility, stable IDs and clear source status. 11 A3 suites, 4 mocked boot, 168 original checks, preceding A2e/f regressions and full synthetic route pass. Six fresh samples floors 13–14 in one hour. Original grade 0–4 formulas retained for the first three families; final hybrid numbers and all higher grades/generations remain unapproved. Actual browser remains blocked.

A3c/d candidate (alpha/tier-guardian-foundation/) implements all nine Tier I rarities for six weapon families under user-authorized trial balance, without Tier advancement or additional traits. 750-node graph, 20 guardian endpoints, actual Realm I clear status, standalone sandbox for first-choice/repeat/restore transactions. 7 rarity and 7 structural suites, 4 mock boots, 11 prior A3 checks, 90 controlled DPS rows and full synthetic stress. Actual guardian acquisition disabled until final equipment policy; browser and natural pacing open.

A4a/b (alpha/growth-spectrum-foundation/): opt-in temporary growth focus preserves equal point budget and prior default, same-Tier spectrumization parity/rarity retention, weapon crystal provenance and pure generation compatibility/exclusion model. Seven A4 suites, seven rarity regressions, four mock boots and twelve fresh one-hour samples. Actual higher-generation inventory, inheritance and final compatibility rounding still unresolved. No production change.

A4c/d (alpha/inheritance-legacy-foundation/) confirms 65/40 donor math and fixture-only protected inheritance transactions, reserve awakening, ancestry, symbolic legacy slot/active-only preview. 11 fixture suites, three-transfer and all-rarity awakening simulation, prior runtime regressions rerun. User explicitly approved temporary fixtures only, not activation in player weapons. Real Tier II+ gear and actual legacy effects remain disabled; current gameplay HTML and save v30007 unchanged.

A4e/f (alpha/donor-training-foundation/) adjustable role/slot allocation and safe secondary-only donor queue with user-approved trial first-miniboss gate, four objectives, actual cleared-farm restriction, fallback protection, opt-in offline and prior export import. 11 new suites, 7 growth/7 rarity regressions, 4 mock boots and 12 exact prior fresh simulations. Named queue presets, assisted evolution and primary rotation deferred. Latest actual playable candidate 30008, no deployment.

A5a/b (alpha/armor-slot-foundation/) recovered prior consolidated branch 13-slot registry and six helmet/glove trials; added user-authorized F35 boots, membership only, no bonuses. 27 historic catalog sets/135 pieces and separate 24 later proposed sets; 9 active bounded identities. 10 new suites/128 combinations, 25 prior integration suites, four mock boots, 12 exact parity fresh samples, six 4h/four F35 comparative samples. Natural helmets only, no real browser.

A5c complete separately: 54 verified future accessory designs and signatures, existing Ring I validation only, 60 later proposals preserved separately. Next A5d: recover earlier guardian/Tier II acquisition implementation from consolidated branch before any new reward experiments. Preserve distinct prior implementations; changes to realm geometry require explicit compatibility and balancing. Companions and regional crafting follow; final acquisition matrix reserved. No production deployment or sprites.

## Stop conditions
No mass rename or missing-description reconstruction in this import. No automatic item or floor loss, hidden stat rebalancing, altered relic costs, new mandatory currency, guessed drop matrix, or production deployment. No release until verified source, save migration, gameplay tests, mobile review, current and fallback source/archive and changelog are complete.

Follow-up: read-only legacy preflight finished; no destination mapping selected and no real save touched. The additional weapon recovery archive contains no verbatim designs. See history/concepts/2026-12-31-followup.md.

A1 foundation checkpoint: history/concepts/2026-12-31-a1-world-migration.md; all 4000 planned floor transitions and replay guards tested. New alpha storage key isolated; no live save change. Real Chromium blocked before launch due missing binary.

A2 Verdant checkpoint: history/concepts/2026-12-31-a2-verdant-pilot.md; actual 200-floor combat route executed with deliberately overpowered synthetic equipment, 10 pilot suites passed. Fresh accounts tested for 60 simulated minutes with existing development actions. Numeric tuning and the three recovered candidate creatures are provisional. No production deployment or live migration.


A2b integration checkpoint: history/concepts/2026-12-31-a2b-world-integration.md. Per user request, batch two related milestones where safe; test dependencies internally and do not advance through a failed release gate. Production remains v0.4.3. No sprites generated.


A2c/d checkpoint: history/concepts/2026-12-31-a2cd-ashen-frostveil.md. 800/1000 Realm I floors in isolated candidate, not 80% of entire alpha. Recovered 130 master bestiary records and 70 later preview metadata in repository design archive. No new currency or final gear acquisition. Production untouched.

A2e/f checkpoint: history/concepts/2026-12-31-a2ef-realm-one.md. 1000/1000 Realm I floor implementation, synthetic route and data/progression audit complete; balance and real-browser release gates open. Next A3 equipment identity and six-family foundation. Production untouched.

A3a/b checkpoint: history/concepts/2027-01-01-a3ab-equipment-foundation.md. No production changes.

A3c/d checkpoint: history/concepts/2027-01-01-a3cd-rarity-guardian.md. No production changes.

A4a/b checkpoint: history/concepts/2027-01-01-a4ab-growth-spectrum.md. No production changes.

A4c/d checkpoint: history/concepts/2027-01-01-a4cd-inheritance-legacy.md. No production changes.

A4e/f checkpoint: history/concepts/2027-01-01-a4ef-donor-training.md. No production changes.

A5a/b checkpoint: history/concepts/2027-01-01-a5ab-armor-slots.md; older consolidated branch explicitly reconciled for armor only, remaining earlier runtime differences tracked. No production changes.

A5c checkpoint: history/concepts/2027-01-01-a5c-accessories.md. No production changes.

Owner requested playable alpha releases incrementally at original URL. Live 0.5.0-alpha.1 release uses A5c and approved Tier I labels and read-only catalog; stable alpha save key. Future sections should be tested and released without resetting progress. Next A5d; no premature higher-tier activation.

A5d core guardian/Tier II production playtest 0.5.0-alpha.2 live: verified old Phase04F policy against new realm and recovered nine Tier II roots; user approved flexible first signature plus three components, temporary Common–Unique progression and 65%/40% inheritance. New rematch, forge, component inventory UI and all 27 branch transitions verified. Actual F800/1000 gates; temporary post-completion grade gates. Next reconcile the limited guardian-exclusive equipment and companion systems separately, then regional crafting and final equipment acquisition matrix (explicitly reserved). No new sprites.

Alpha.3 interim user-requested usability pass deployed and verified: next-step evolution goals, exact Tier I requirements, compact controls; 180 actual evolution transitions tested plus nine bounded pilots. No new balance or unlock changes. See history/concepts/2027-01-01-alpha-3-usability.md. Resume guardian-exclusive gear and companion reconciliation after playtest feedback; regional crafting/acquisition deferred.


Alpha.4 dedicated Combat tab production: [source](alpha/combat-tab-playtest/README.md), [checkpoint](history/concepts/2027-01-01-alpha-4-combat-tab.md). READY dpl_27gRhvHAmTxcwj31uTxsJh8DjgnZ; source commit c14bbcd709c598c3ef646c90657ddd8327ac0b25; both permanent aliases verified, all seven preview and production file UIDs match. Same 30011 schema and key, no gameplay balance changes. Chrome staged browser tests passed, physical iPhone/Safari remains unverified. Same-schema rollback alpha.3 dpl_Frp3Mq2RSQpnaAqjJerCsBFQ1zW6. Next guardian-exclusive gear and companion reconciliation.


## Owner-directed new order: progression before any balance
See [progression-first fast track](PROGRESSION_FIRST.md). Alpha.5 armor progression production READY dpl_83c4yx2Dp4pVtZYDP6DQP3RUx3RH; source commit 9323cca74552eff5adbbb81b1affd7db63fc70e2, [source](alpha/armor-progression-playtest/README.md), [checkpoint](history/concepts/2027-01-01-alpha-5-armor-progression.md). Both original aliases resolve to alpha.5; seven file UIDs match staged Chrome-tested preview. All 45 Tier I armor base IDs and 180 Common→Unique transitions, ordinary gear development and all five slots enabled. Existing pilots and generic armor retained. Schema 30012 migrates 30011 with raw pre-armor checkpoint; rollback to alpha.4 requires compatible backup and omits subsequent progression. User directs all systems before balance; see [progression-first roadmap](roadmap/PROGRESSION_FIRST.md). Next complete higher rarity armor/set identity structure, then accessories. No new balancing. Physical iPhone and real browser save import not verified.


Alpha.6 production READY dpl_6p5Gv1aAiNCHUgm5ynmEtdh1rXjh; source commit 26fdd37805d61f1571f8da76ab13bc57ee6f1de0, index blob dd7c7e82eed28457c2c8244f9ef9ce042a5eca24. Both existing URLs resolve to alpha.6; all seven deployed file UIDs match Chrome-tested preview dpl_9ErqtH4j6vDYzk9dxQh7i5wc5mcE. All 45 named Tier I pieces, Common–Deity, 405 playable forms and 360 tested transitions; nine cumulative 2/3/5 set effects and 13-slot fixed equipment board. Temporary higher-grade and set values approved for testing, no final balance. Same storage key, schema 30013 migrates 30012; raw pre-set backup export; rollback alpha.5 dpl_83c4yx2Dp4pVtZYDP6DQP3RUx3RH needs compatible pre-upgrade save. Physical iPhone/Safari and browser import of actual old save remain unverified. Next Phase 2: all Tier I accessories and remaining slots. See alpha/armor-set-playtest/README.md and history/concepts/2027-01-01-alpha-6-armor-sets.md.


Alpha.7 production READY dpl_QnmzeDbwRgufyCNUCW2rfRSET9a6; source commit 4d33f55482e0b387a3b94d4dfbc346c1ee70baf1, index blob 8676da932d36dd67b16dc0c3badd9a8f1f14b508. Both permanent URLs resolve to matching production; seven file UIDs match Chrome-tested staged preview dpl_6tkqeAXiJYocwcM5km65EwKSUScm. All 18 named Tier I accessories, Common–Unique, 90 rarity forms, 72 tested transitions; fixed signature functions and original ingredient IDs, 13 independently usable slots with temporary lifetime gates and recipes, strongest ordinary stat and nonstacking duplicate signature. Existing Copper Ring preserved. Schema 30014 migrates 30013 exactly except version, raw pre-accessories checkpoint. Alpha.6 rollback dpl_6p5Gv1aAiNCHUgm5ynmEtdh1rXjh requires compatible pre-upgrade save, omitting new progress. Physical iPhone/Safari, actual user save import, real-browser high-floor craft/equip and integrated offline play remain unverified; VM transaction tests passed. No final balancing. Next Phase 3 regional acquisition and guardian rewards, then companions. See alpha/accessory-progression-playtest/README.md and history/concepts/2027-01-01-alpha-7-accessories.md.


Alpha.8 production READY dpl_CXhVXhKRSEbHFyUFn9cBR6RjfGX3; source commit 55bd66919b68e5d367036b944ee243aa7d819796, index blob 9ee55df43255a70d2ec27a9894c33994cc48cf64. Both original URLs resolve to production, all seven file UIDs match staged Chrome-tested preview dpl_44LAbMbExWWo7M48y1R6NWVdYn1m. All 18 signature ingredients retain original identities and merchant fallback; 13 alternate sources implemented from original source classes with temporary thresholds/recipes. Seven isolated guardian/miniboss challenges, 15 fixed Unique guardian gear choices, two existing core-only encounters, retroactive first-clear reward choice. No changes to Tier II forge or final scaling. Schema 30015 retains same key, migrates 30014 exactly except version and records raw checkpoint; alpha.7 rollback dpl_QnmzeDbwRgufyCNUCW2rfRSET9a6 requires pre-upgrade backup and omits later play. VM acquisitions, rematches, state migration and 72 accessory / 360 armor transitions passed; Chrome fresh UI tested. Real high-floor browser combat/claim, actual user save, physical iPhone/Safari unverified. Prior consumed/removed milestones cannot all be reconstructed. Temporary fixtures only; final material and reward tuning deferred. Next Phase 4 companions and remaining progression mechanics. See alpha/regional-guardian-playtest/README.md and history/concepts/2027-01-01-alpha-8-regional-guardian.md.


Phase 4 alpha.9 companion candidate STAGED, not production. Preview dpl_2CZafU5k2E2Z8xVjd44sFKRUTy7W READY, index blob 134df93f8e12926b8ea9687ab6dc8d826df27294 and all seven exact file UIDs; authorized version endpoint 200 reports 0.5.0-alpha.9 schema 30016. User approved four Realm I concepts with temporary mechanics and Badger rename. Badger F10, Orebeak F210, Bastion Whelp F700, Crownling F1000 actual clear recruitment; one active, no passive collection stacking, levels 1–10 via ordinary kills including offline, temporary role effects. Same save key, exact 30015 migration, raw pre-companion checkpoint. All functional VM tests including actual catchup, 72 accessory and 360 armor transitions, 15 guardian gear paths passed. Protected preview Chrome login gate and missing local Chromium executable prevented actual browser smoke. No production promotion. Alpha.8 remains authoritative live. Complete browser verification before production; then resolve expanded prestige/non-reset relics and legacy ability signatures with High before integrated balance. No final scaling or art. See alpha/companion-playtest/README.md and history/concepts/2027-01-01-alpha-9-companions.md.
