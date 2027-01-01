# A2e/f provisional balance

Floors 1–800 exact record and formula parity. For floor f, pressure p=f−1 through 20, 19+(f−20)/4 through 200, 64+(f−200)/8 through 400, 89+(f−400)/25 through 800, then 105+(f−800)/30 through 1000. Regular HP round(base HP×1.065^p), ATK base ATK×1.045^p, XP and gold round(base reward×1.02^max(0,p−19)). Original route uses unmodified pinned baseline formulas.

Citadel registered archetypes normalized per component to HP/ATK/XP/gold anchors 150/13/60/36; attack rounded to one decimal, other components integers. Recovered design creatures use mapped normalized archetypes and later preview combat fields; legacy registered records use verified original combat profiles (including Hollow Toll alias). See encounters.cjs and bestiary-source.json. Regular count 84+2×floor((f−801)/40), 20-floor pools. Same existing rank multipliers: mini 3.3/1.2/3/3, elite 4.2/1.35/4/4, major 5.5/1.5/6/6, biome guardian 6.5/1.65/8/8. Realm guardian uses provisional 8/1.8/10/10 (HP/ATK/XP/gold) applied to max regular pool stats at its floor. Obsidian Warden at 900; Hollow Monarch at 1000. Floor 800→801 max regular HP 99,727→111,870, ATK 1,220.09→1,181.15. Floor 1000 maximum regular HP 169,876, guardian HP 1,359,008. All these numeric choices and pool/milestone placements are provisional, not final tuning. No acquisition matrix, new mandatory currency, material additions or gear rebalancing.

## Whole-Realm-I route load
WORLD_AUDIT.json gives minimum encounter counts for a clean first clear of each floor, absent lantern modifier, defeats, repeated farming or travel. Milestone floors require regular encounters before the boss.
| Biome | Normal species | Minimum kills | Endpoint boss HP |
|---|---:|---:|---:|
| Verdant Hollow | 11 | 6506 | 34756 |
| Ironroot Mines | 8 | 10620 | 194279 |
| Ashen Barrens | 10 | 13620 | 350760 |
| Frostveil Ruins | 10 | 15620 | 648226 |
| Hollow Citadel | 11 | 17620 | 1359008 |
| Total | 50 | 63986 | — |

This is encounter-count math, not a player-time promise. Even the overpowered synthetic fixture took 1,023,765 ticks / 3412.55 simulated minutes (56.88 h), primarily reflecting combat intervals and encounter counts; no actual time estimate for normal players.

## Fresh ordinary-action progression
| Family | ~24 h prior clears | ~48 h current clears | Current grade | Base Attack | Defeats |
|---|---:|---:|---:|---:|---:|
| Sword | 201 | 292 | 4 | 280 | 66 |
| Hammer | 201 | 268 | 4 | 280 | 72 |
| Bracelet | 205 | 286 | 4 | 280 | 72 |

Current Sword and Hammer ran 2880 active minutes; Bracelet 2873.43. Single deterministic scripted sample each, real existing purchase/synthesis/evolution/refinement/teaching actions every five minutes, no injected stats/funds. No optimization or cross-family parity conclusion. All hit Unique grade and base attack cap but effective attack can grow with refinement/mastery. No Tier II system, no new hybrid weapon runtime, no final drops. Results support prioritizing equipment growth and encounter-count pacing review rather than buffing placeholder items or guessing a gear matrix. Natural progression to later biomes/guardian not established, even in 48h. Re-run after A3/A4, and review beginner and intermediate progression, time-to-upgrade, armor survivability, permissible donor/gear progression and reward timing based on actual builds and targets. Final stats and acquisition matrix deferred.
