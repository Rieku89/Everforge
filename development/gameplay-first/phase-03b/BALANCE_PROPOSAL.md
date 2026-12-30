# Proposed higher-rarity weapon progression — approval required
This is a proposal and benchmark configuration, not a live change. All grade0–4 values remain unchanged; additional rarities apply only to Sword, Hammer, Bracelet. Existing maximum 200 floors. Original future node and concept names from Phase 03A remain reserved.
## Suggested grade curves
| Rarity | Max level | Base stat cap | XP multiplier | SP per normal level | Flat hit grade bonus | Matching specialization contribution bonus |
|---|---:|---:|---:|---:|---:|---:|
| Unique (current) | 30 | 280 | 4.6 | 7 | 85 | 40% |
| Ethereal | 35 | 420 | 6.5 | 8 | 130 | 50% |
| Mythical | 40 | 600 | 9 | 9 | 190 | 60% |
| Legendary | 45 | 850 | 12.5 | 10 | 270 | 70% |
| Deity | 50 | 1150 | 17 | 11 | 375 | 80% |

Weapon normal XP = round(100 × grade XP multiplier × (level+1)^1.35). Natural Attack increases by +1 per gained normal level subject to base cap; keep the correct natural ledger, not guessed bonus from new rarity. Identity contribution is not a multiplier to total damage; family matchups unchanged. Mastery starts at new cap and persists on advancement; no mastery SP. No new ability ranks or slots (V, two) or new traits; keep previously selected Rare/Superior/Unique traits. Proposed donor retention holds at 55% (the existing Unique value); larger base caps already increase possible absolute yields, do not increase the percentage or implement provisional Tier 2 transfer formulas. No new shop weapon rarity purchases or core sources. 
## Suggested promotion gates (all prerequisites are conjunctive)
| Advance from | To | Lifetime cleared floor | Required level of old weapon | Base Attack | Base matching specialty | Gold | Cores |
|---|---|---:|---:|---:|---:|---:|---:|
| Unique | Ethereal | 90 | +25 | 200 | 180 | 15,000 | 6 |
| Ethereal | Mythical | 120 | +30 | 320 | 280 | 50,000 | 10 |
| Mythical | Legendary | 150 | +35 | 460 | 400 | 150,000 | 15 |
| Legendary | Deity | 180 | +40 | 650 | 600 | 450,000 | 20 |

Pause combat; valid permanent identity and prior Rare/Superior/Unique traits required. Refined points cannot qualify base requirements; single next grade only. Preserve base stats, natural ledger, remaining SP, mastery, refinement, traits, abilities/active slots/fusion and identity/name. Reset normal level/XP as existing evolution. No new trait pick for grade5–8 in first implementation. Grade milestones apply to lifetime cleared, not current run, same kind of gating as Unique. Deity has max +50, no further rarity. Keep actual saved name (stable node ID derived from family/identity/grade); original names can be secondary text labels (no sprites required). This rarity ladder does not authorize separate Tier 2 absorption or future weapon-family changes.
## Evidence: proposed parameter probe
Actual 02D-compatible 03B engine, hypothetical rows loaded into isolated VM only. Profile Moderate: artifacts rank25 (respect cap), refinement10, mastery10, max Attack and identity, half other weapon base caps; profile Developed: artifacts rank100 (respect cap), refinement20, mastery25, all base weapon caps. Both synthetic armor/accessory Unique at base caps, defensive armor abilities, weapon Absorb V/Heal V; no actual inventory provided. Regular farm samples 600 simulated seconds, isolated boss pre-set normal count and start with full HP (no full floor test). 3 families (illustrative Sword/Smash, Hammer/Beast, Bracelet/Exorcism) x 5 grades x 2 profiles; 90 forecasts over all 9 pairings; 30 farm and 30 actual isolated boss samples, seed71.
| Grade at threshold | Floor | Moderate farm kills / 10min (range) | Developed farm kills / 10min (range) | Moderate boss seconds (range) | Developed boss seconds (range) |
|---|---:|---:|---:|---:|---:|
| Unique | 90 | 92–128 | 150–177 | 8.8–16.4 | 1.2–2.8 |
| Ethereal | 120 | 41–58 | 116–137 | 35.6–72.8 | 5.4–9.0 |
| Mythical | 150 | 15–23 | 63–88 | 67.8–113.2 | 8.6–12.6 |
| Legendary | 180 | 5–8 | 26–40 | 247.6–458.2 | 28.0–51.8 |
| Deity | 200 | 2–4 | 13–23 | 438.4–825.2 | 51.6–91.2 |

30/30 isolated bosses cleared; no regular-farm defeats in these samples. Low kills/10min do not meet automation's 20-kill qualification, so many moderate late-floor trials would fail to qualify and need lower farming/gear development. This is a limitation of existing conservative automation policy, not justification to silently lower thresholds. Floor advancement over all normal encounters, diverse seeded builds and future armor/equipment balance remain untested. High artifacts and mastery compound; lower-equipped builds may be slower or fail; these are not promises of player progression time.
## Minimum evolution resource ledger (one weapon)
The arithmetic ledger assumes direct combat XP grants to required levels, earned SP retained across evolutions, Attack gains and only mandatory synthesis, no donors needed for these gates. This is not an optimized build or full combat path. From Common through Deity: ~6,351,395 normal XP to required levels, 672,500 gold evolution fees, 59 cores, 236 Ore and 200 matching specialty materials; estimated extra 5,232g if buying those materials at current 12g and 8,850g if buying every core at 150g; 936 remaining SP before Deity leveling and other synthesis/refinement. Future portion Unique→Deity: 6,116,043 XP, 665,000g fees, 51 cores. Existing first-time boss cores and merchant continue; cash fees may be modest for developed economy fixtures, especially with artifact stacking. Do not change core/material prices or devalue existing stockpiles here. Full capped multi-stat builds are more demanding than these minimum gate costs; donor farming and other stat development remain optional build strategies.
## Approval and release boundary
We recommend these numbers as a starting playable-alpha curve, not final economy/endgame balance. User approval needed before activation. Next implementation must extend grade/UI/evolution and validate save rows category-specifically, preserve grade0–4 exact behavior and protect future saves with pre-expansion backup; older clients reject grade5+ data. Validate full paths, real combat, two equipped weapons, all nine original lineages and offline/recovery; no immediate production deployment without all release gates. Future tiers/transfer redesign not included.
