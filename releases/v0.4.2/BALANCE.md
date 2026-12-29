# v0.4.2 mastery formulas
Let r be current mastery rank, n the rank being earned (1-based).
Mastery cost for next rank n = ceil(B*((n+7)/8)^2), B=10000 weapons; 4000 armor and ring. Category-based (not grade-based) so unfinished progress remains valid across evolution. Apply combat equipment EXP after all existing shares/ring/traits/ability/artifact multipliers; then multiply by mastery XP gain. No powder or noncombat XP. Exact partial progress, multi-rank overflow, no SP/natural stats from mastery. Prefix sums + binary search with rank 10000 ceiling. Rank 0 effects are exactly neutral.
| Rank earned | Weapon XP needed | Armor/ring XP needed |
|---:|---:|---:|
| 1 | 10000 | 4000 |
| 10 | 45157 | 18063 |
| 50 | 507657 | 203063 |
| 100 | 1788907 | 715563 |
## Diminishing bonus rates (decimal fractions)
- Weapon hitBase damage multiplier: 1+.035*r^.65; affects actual attacks, expected DPS, survival forecast/pick. Speed multiplier = 1+min(.30,.01*sqrt(r)), dividing attack interval.
- Armor contribution to max HP and defense (including grade/identity/traits/special) multiplied by 1+.02*r^.65. Active ability defense separately receives its potency modifier.
- Ring's own synthesized, refined, identity and trait stat bonuses multiplied by 1+.015*r^.55. Gold, materials, ABS, armor XP and accessory XP. Ring mastery does not multiply the entire account reward or shift 80/20 base allocation.
- All item categories active ability granted amount multiplied by 1+min(.35,.01*sqrt(r)); rank cap and ability slots unchanged. Combat equipment XP multiplier = 1+min(.50,.015*sqrt(r)). Refined attribute yield = 3R + floor(3R*min(.30,.02*sqrt(r))) for refinement rank R, added to base stat. Extra yield is not included in base caps/evolution or donor transfers. Refinement prices and refund still use the 4.1 cost curve, not mastery levels.
- Reward calculation snapshots pre-kill mastery/ring modifiers for gold, material quantity/chance and XP; same engine offline; heal/HP use current equipment.
- Existing 4.1 formulas (floors, refinement costs, artifacts, boss rewards, economy, donor base transfers) unchanged; see releases/v0.4.1/BALANCE.md. No new currencies.
## Simulation
Seeded actual 60-minute farming samples, synthetic two max-grade weapons, two armor pieces and ring, capped base stats, prior appropriate artifacts/refinement, mastery starts 0. Not player-specific. See mastery_sim_results.txt. Main/standby mastery at F100 with artifacts25/refine0 ≈18/9 after 60m, armor+ring ≈20; sword DPS ~1.28×. F120 artifacts50/refine10 ≈29/15, armor+ring ≈32; sword ~1.40×. F160 artifacts100/refine20 ≈41/23, armor+ring ≈44; sword ~1.51×. F200 artifacts300/refine60 ≈92/54, armor+ring ≈99; sword ~1.95×. No SP gained from mastery. High-end builds accelerate initial mastery substantially; later rank cost rises quadratically and bonus growth sublinearly. These are provisional values to tune after actual play, not guaranteed progression.
