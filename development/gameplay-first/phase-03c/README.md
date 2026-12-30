# Phase 03C — original weapon rarity expansion (development only)
2026-12-30. User approved the Phase 03B proposal by replying “Ok next” to the explicit approval prompt. Read verified branch START_HERE, roadmap, roster registry and Phase 03B proposal. Exact baseline blob d29378655c8332301706ec65d8ea1cbde7471691; approved proposal blob 6860fcbc74608e3b703b7b73b9ce63fac6456e02. Production remains v0.4.3; no merge/deployment or access to actual player save.
## Changelog / implemented
- Activate original weapon rarities Ethereal–Deity, all 75 stable grade/family/identity node IDs (39 prior, 36 newly reachable by 4 sequential promotions across 9 lineages). New grade-specific original concept labels shown as secondary text; saved legacy names remain unchanged. No sprites, no new weapon family, no Tier 2 absorption. Armor and accessories remain capped at Unique.
- Separate native Promote action for grades 4–7, weapon only, paused combat, valid permanent identity, prior traits 2/3/4, valid natural ledger and ability data. Reset level and XP to zero; retain stats, natural ledger, SP, traits, abilities/fusion, active slots, mastery, refinement, lock, equipment/presets and stored identity/name. No new traits or ability ranks from promotion. Grade 8 terminal. Existing evolve action cannot reroll traits or promote from Unique.
- Before first incompatible promotion, save full compatible paused account to local key everforge01-pre-rarity-v1; if backup or primary write fails, promotion does not consume resources or durable progression. Later advanced account writes do not overwrite that compatible backup while advanced records remain. Importing advanced data into a compatible account also backs up current compatible account before replacing it (except recovery). Export compatible backup from Save panel. If advanced data were imported on a new/recovery device without a prior compatible account, backup may be absent; never manufacture progress. Use compatible backup to roll back; earlier runtimes reject grade5+ weapons, but some may accept crystal-only advanced data without recognizing the rules. Retain a current export as well. Root version remains 2; raw advanced item/crystal record validation before migration, malformed records fail closed (including missing natural ledger/invalid identity/traits/ability ranks). Existing compatible save behavior preserved; malformed legacy ability records may need recovery before advanced promotion.
## Balance formulas (approved, active)
| Rarity | Base stat cap | Level cap | XP multiplier | SP/level | Flat hit grade bonus | Identity contribution |
|---|---:|---:|---:|---:|---:|---:|
| Ethereal | 420 | 35 | 6.5 | 8 | 130 | 50% |
| Mythical | 600 | 40 | 9 | 9 | 190 | 60% |
| Legendary | 850 | 45 | 12.5 | 10 | 270 | 70% |
| Deity | 1150 | 50 | 17 | 11 | 375 | 80% |

| Promote to | Minimum outgoing +level | Lifetime floor | Base Attack | Base identity stat | Gold | Cores |
|---|---:|---:|---:|---:|---:|---:|
| Ethereal | 25 | 90 | 200 | 180 | 15000 | 6 |
| Mythical | 30 | 120 | 320 | 280 | 50000 | 10 |
| Legendary | 35 | 150 | 460 | 400 | 150000 | 15 |
| Deity | 40 | 180 | 650 | 600 | 450000 | 20 |

All new grades maintain 1 natural Attack per level, 55% donor retention, rank V and 2 active slots; no invented legacy allowance. Existing XP equation, synthesis, damage, loot table, merchant, armor and accessory rules unchanged. No direct advanced-grade purchases or new currencies. See active weapon-registry.json, previous Phase 03B proposal and source for exact rules.
## Verification
Exact candidate blob f9be825f01ffec9c489a9131375940428f080a25; SHA256 49188e885cfdcde21504c3875f3a028e6b097b4e08ade00ed7ab0b5ebe56366c.
- 774 new assertions: all 75 actual resolver mappings, 36 actual promotion transactions including per-gate denial, exact amounts, preserved fields, ranks/slots, stat and XP caps, versioned backup export and failed write, import/boot recovery/stale state, crystal and automation/offline parity.
- 659 prior integrated engine, transaction, lifecycle, historical, automation and soak checks rerun. 105 grade/migration differential checks and 563 historical roster checks rerun (changed only expected grade availability, grade5-valid import, legacy trait action and exact hash; legacy reference resolver still tests historical 39-form subset). New 95 balance checks run directly on activated candidate instead of injecting hypothetical rows. 90 forecasts, 30 synthetic ten-minute regular-floor samples with zero defeats, 30 isolated boss samples cleared. Boss samples pre-set normal count. Total 2196/2196 overlapping assertions across suites.
- All tests VM/synthetic; neither actual touch/mobile Safari layout/browser storage quota nor true simultaneous tab race tested. Continuous fresh-to-floor-200 progression and real late-grade economy/pacing still require playtesting. Do not release. Existing old-client recovery and backup limitations above. No new graphics or sound. No actual player data processed.
## Reproduce
From repository root, run (substitute exact paths):
```
node development/gameplay-first/phase-03c/advanced_test.cjs development/gameplay-first/phase-03c/index.html development/gameplay-first/phase-03b/index.html development/gameplay-first/phase-03b/grade_proposal.json development/gameplay-first/phase-03a/weapon-registry.json
node development/gameplay-first/phase-03c/grade_regression.cjs development/gameplay-first/phase-02d/index.html development/gameplay-first/phase-03c/index.html
node development/gameplay-first/phase-03c/roster_regression.cjs development/gameplay-first/phase-03c/index.html design/v0.4.4a/weapon_catalog.json development/gameplay-first/phase-03a/presentation-map.json /tmp/everforge-03c-legacy-subset.json
node development/gameplay-first/phase-03c/balance_regression.cjs development/gameplay-first/phase-03c/index.html development/gameplay-first/phase-03b/grade_proposal.json
```
Rerun previous 02D harnesses substituting this candidate, per prior checkpoints. results.txt records summaries, balance samples and new integration assertion log.
## Next 04A — Extra High
Design advanced weapon tiers and transfers separately from rarity. Audit existing donor/spectrumization mechanics and approved conceptual one-time lower-tier absorption, compare provisional numerical designs, define ownership/consumption, eligibility, inheritance caps, legacy/ability transfer, stat progression, save backwards compatibility and balance; get explicit approval before implementation. Do not activate experimental mechanics merely because they were discussed.
