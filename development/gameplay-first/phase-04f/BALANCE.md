# Tier II temporary development playtest parameters (2026-12-30)
**Not approved as final balance; user authorized temporary development-only values for the batch.** Old Phase04A numerical proposal and Phase04A-R contract remain archived, not silently replaced as final decisions. No production deployment.

## Acquisition
- Opt-in paused at lifetime F80. Real normal kills only; each family independently rolls one corresponding structural component in bands F81–85, F86–89 and F91–99 (bosses excluded). All three bands accessible using Tier I. This deliberately allows all three families to earn parallel structural stock; revisit as necessary. First-copy 3% per eligible kill, guaranteed at 40; repeat 0.8%, guaranteed at 150. Counter persists across floor/target/stock changes and resets on actual award. No merchant fragment or whole Tier II drop.
- First lifetime F100 normal victory grants one flexible signature entitlement, or retroactively at explicit opt-in from validated lifetime >=100. Not a full weapon or extra core. Reconstruction uses 1 each of 3 distinct structural parts, 1 chosen signature (owned or entitlement), 12,000 gold. No compulsory donor/auto-equip.
- Repeat guardian: exact F100 boss combat, full isolated HP, normal equipped build/strategy; manual online, max 600 simulated seconds, no ordinary rewards. First signature per family 25% per resolved win, guaranteed on third win; repeat 12%, guaranteed on sixth. Entitlement redemption counts as signature discovery; repeat thereafter. Any interrupted fight has no protection tick. Live challenge exists only in this page's memory, not in save.
## Grade rules (ordinary stats per attribute)
| Grade | Cap | Level cap | XP multiplier | SP/level | Flat family hit bonus | Matched discipline contribution extra |
|---|---:|---:|---:|---:|---:|---:|
| Common | 260 | 20 | 2.8 | 6 | 140 | 0% |
| Uncommon | 440 | 25 | 4 | 7 | 230 | 20% |
| Rare | 680 | 30 | 5.5 | 8 | 350 | 35% |
| Superior | 970 | 35 | 7 | 9 | 500 | 50% |
| Unique | 1300 | 40 | 9 | 10 | 700 | 65% |
XP per level remains round(100 * multiplier * (level+1)^1.35); +1 natural Attack per level, legacy rank/slot caps and existing rarity traits; extraction retention .35/.40/.45/.50/.55. Tier I 0–8, armor/accessories 0–4 unchanged. No Tier II beyond Unique. Higher caps and flat hit were selected to avoid old late Tier II parity issue, but may be too steep against equivalent rarity Tier I.
| Transition | Lifetime floor | Min level | Ordinary Attack | Ordinary discipline | Gold | Cores |
|---|---:|---:|---:|---:|---:|---:|
| Common→Uncommon | 120 | 15 | 100 | 60 | 10,000 | 4 |
| Uncommon→Rare | 140 | 20 | 200 | 120 | 30,000 | 6 |
| Rare→Superior | 170 | 25 | 350 | 220 | 90,000 | 10 |
| Superior→Unique | 200 | 30 | 550 | 350 | 250,000 | 16 |
Core costs repeatably payable via existing temporary test merchant (150g each); remove/reprice only with economy balancing, or the gate may become unsustainable. Same weapon's grade increases, natural level/XP reset, prior stats/SP/abilities/mastery/refinement retained.
## Ordinary crystals (04D+)
For eligible raw integer amount R, adjacent up usable=floor(3R/5); raw debit=ceil(5q/3) for q effective, bounded by remaining raw, ordinary cap, SP and existing recipient credit. Same/down 1:1. Unknown provenance blocks upward stats; existing ability rules no tier penalty. SP=ceil(max(0,q-credit)/8), per-recipient credit retained 0–7. No extra raw credit or recursive reserve extraction.
## Ancestry (04D+)
Actual adjacent lower-generation Tier I +5, no locked/equipped/preset donor; one recipient instance. Reserve floor(65*ordinary donor stat/100), excludes refinement/mastery, no transfer of identity or installed effects. Awake high-water = max(previous, floor(C*(2L+3l)/(10L))), C current cap, L current level cap, l level. Combat contribution per stat min(reserve, high); entirely outside ordinary gates, cap and crystals. One-time flag and reserve remain after evolution and prestige. Ability-only essence and existing half material refund. 40% prior ancestral reserve formula remains deferred because no Tier III recipient exists.
## Resonance (04E+)
Actual active fighter normal kills counted, capped 500; minimum 50; charge floor(kills/25), max 20. Ordinary spectrum or existing ability fusion can yield separate charge in same removal (no installed resonance, ancestry, purchased powder, refinement/mastery source). Tier II Uncommon+ recipient track 0–50, charge 1:1. Rare Resonant Dust 1% per eligible normal F101–200 kill, +2 track per dust, no merchant; dust requires two remaining points, odd final point via charge. Matched discipline extra contribution adds 0.5*track/50 (max +50 percentage points to matching class contribution multiplier), not flat attack or global DPS; actual fighting weapon only in combat.
## Preliminary evidence, not final curve
See 04F results.txt. Late synthetic F99 fixture with artificially maxed Deity main and Unique armor; real 1,324 kills and ~4,601 simulated seconds to collect structural bands, clear F100, forge, train secondary +15 and synthesize. Final ordinary SP 20, gold 310,829. These are seeded fixtures, not earned fresh-player setup or an expected grind estimate. Full-cap, no ancestry/resonance comparison across 3 families predicts Tier II Common ~22% of Tier I Deity, Uncommon ~40–41%, Rare ~62%, Superior ~85–86%, Unique ~116–117% at respective boss floors. Same-rarity cap-vs-cap ratios ~4.94–8.97x; not equal-time/investment comparison and potentially too steep. At +0 or moderate investment the generational crossover remains unverified. Actual continuous fresh-to-F200, equal-resource across all families, merchant/core/ABS economy and long-term donor timing remain release blockers.
