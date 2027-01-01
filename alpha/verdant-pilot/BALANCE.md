# A2 — provisional encounter balance

All values are test tuning, not approvals or final acquisition/economy decisions. Original v0.4.3 damage, weapon stats, affinity effects, refinement/mastery, merchant and XP mechanics unchanged. First 20 regular tables keep baseline pools, counts, stats and material rewards. Three recovered provisional creatures adopt existing stat archetypes (Mossback Scarab = Crawler; Gravecap = Spirit; Hollow Stag = Wolf), with recovered affinities, magic/physical classification and material. Source and provenance in bestiary-source.json.

Let f be the expanded floor. Pressure p = f − 1 for f ≤ 20, otherwise p = 19 + (f − 20)/4. Regular enemy HP = round(base HP × 1.065^p); attack = base attack × 1.045^p; XP and gold = round(base reward × 1.02^max(0,p−19)). Counts use baseline 1–20 values, then 26 + 2 × floor((f−20)/20). Encounter pools rotate at 20-floor intervals. This avoids applying the old exponential floor multiplier over a much longer biome.

Milestone enemy values use the highest respective normal stat in the current pool multiplied by these provisional factors, rounded:

| Rank | HP | Attack | XP | Gold |
|---|---:|---:|---:|---:|
| Miniboss | 3.3 | 1.2 | 3 | 3 |
| Elite | 4.2 | 1.35 | 4 | 4 |
| Major boss | 5.5 | 1.5 | 6 | 6 |
| Biome guardian | 6.5 | 1.65 | 8 | 8 |

Each milestone retains the baseline first-clear core reward; no repeated clear-core grant on farm. Normal enemy material rewards use existing baseline items. Temporary production shop, early Copper Ring unlock, grade gates and other equipment/economy settings remain temporary proxies; equipment acquisition matrix, regional crafting and boss-exclusive higher tier equipment intentionally deferred. Check floors.json for exact computed records.

## Pacing evidence
| Family | Fresh 60-minute frontier | Level | Grade | Defeats |
|---|---:|---:|---:|---:|
| Sword | 26 | 7 | 1 | 3 |
| Hammer | 21 | 6 | 1 | 4 |
| Bracelet | 22 | 6 | 1 | 5 |

Fresh samples use deterministic scripted existing gameplay actions; they are not optimal strategies, randomized cohort averages or real player behavior. All three acquired resources and progressed. A deliberately overpowered synthetic stress build completed 200 floors in 5.787 simulated hours and 6506 kills: evidence of route functionality only, NOT expected player time. Full attainable progression, family parity, offline pacing, economy and future milestones remain unresolved.

