# Temporary hybrid playtest formulas — 2027-01-01

User authorized quick balancing for playtesting, **not final numerical approvals**. Original Sword 12/1.2s, Hammer 20/2s and Bracelet 10/1.5s (+5 in existing hitBase), all original matchup, damage, stat cap, grade/trait/evolution, attack interval, armor, mastery, refinement, ability, economy, Weapon EXP and donor formulas remain exact. Original hit/interval/EXP parity checked across all implemented grades, identities and expanded enemy profiles. All floor rows/formulas remain A2e/f exact.

| Temporary family | Base attack | Base interval | Pair | Variants |
|---|---:|---:|---|---|
| Lance | 16 | 1.6s | Smash / Beast | Smash lean, balanced, Beast lean |
| Scythe | 17 | 1.7s | Smash / Exorcism | Smash lean, balanced, Exorcism lean |
| Bow | 13 | 1.3s | Beast / Exorcism | Beast lean, balanced, Exorcism lean |

Base attack/interval ratios all 10 without other stats/modifiers; 65/35, 50/50, 35/65 weights across the verified pair, default Common 50/50 until the explicit identity choice. Calculate hybrid base matchup as a weighted mean of existing Hammer/Smash, Sword/Beast and Bracelet/Exorcism matchups corresponding to the pair. Never apply two full family multipliers. Existing additive specialization contributions remain; only the identity's per-grade +10% modifier is split by weights (zero identity bonus for third discipline); trait matching checks either of the pair, once, and does not double trigger. Original raw synthesis stats remain available as in all current weapons, including additional elemental or non-identity specialization stats. No final family-specific trait or mechanics redesign. Temporary hybrid traits reuse existing weapon traits and caps; no sixth specialty, damage system or new spell.

Hybrid specialization threshold uses both disciplines: existing threshold T=12/60/100 at Uncommon/Superior/Unique, first requirement round(T × first weight), second remainder. Example Uncommon lean 8+4 or balanced 6+6; no extra combined-stat burden. Original gold/core/level/Attack/trait and lifetime checks retained (Common→Uncommon +5, 250g/1 core; Rare +8, 750g/1 core; Superior +15, 1500g/2 cores and Attack90; Unique +20, 5000g/4 cores, actual lifetime ≥60). Grade caps 30/60/110/180/280, levels 10/15/20/25/30, no new grades. Temporary test-start/shop option only, same test shop price 100g; these are explicit test profile placeholders, not lore roots or a final drop schedule. No guardian acquisition or fragment/restore mechanic. Final inherited stat/legacy systems deferred.

## Quick checks
Controlled equal-stat fixtures (actual runtime hitBase divided by attack interval) against six representative regular & boss profiles, all three original identity variants and nine hybrid variants. Common no developed stats; Rare all combat stats 60; Unique all combat stats 180; no claim of actual attainable budget or time-to-kill. Range of each variant's mean DPS across six targets:
| Grade | Original range | Trial range |
|---|---:|---:|
| Common | 8.04–10.08 | 8.82–9.84 |
| Rare | 132.42–198.70 | 153.17–190.96 |
| Unique | 376.06–585.42 | 442.32–556.09 |

A single deterministic 60 active-minute fresh simulation per family uses ordinary existing purchase/synthesis/evolution actions; no stats/funds injected, no armor optimization, one branch per original and balanced branch per test family. 
| Family | Floors cleared | Kills | Grade | Defeats |
|---|---:|---:|---|---:|
| Sword | 13 | 707 | Uncommon | 11 |
| Hammer | 13 | 543 | Uncommon | 11 |
| Bracelet | 13 | 622 | Uncommon | 12 |
| Lance | 13 | 615 | Uncommon | 12 |
| Scythe | 14 | 601 | Uncommon | 12 |
| Bow | 14 | 651 | Uncommon | 11 |

No evidence of obvious early-run outlier in these samples. Comparable sample ranges are **not** proof of mid/late-game parity, real optimal build performance, or natural Realm I completion. Next longer, diverse seeds, lean variants, boss/dual affinities, armor/ability/refinement/specialized growth and acquisition timing after equipment systems mature. Provisional values in trial-balance.json can be replaced without treating them as canonical, and new trial-only save data cannot go back to production.
