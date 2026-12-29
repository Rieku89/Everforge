# v0.4.1 balance formulas
## Refinement
Let r be the rank being purchased, starting at 1. Factor = (1+(r−1)/5)^1.5. Gold = ceil(60×factor), matching materials = ceil(6×factor). Buying multiple ranks sums the exact individual rounded prices. Refinement +3 effective points per rank on every allowed weapon/armor/ring attribute. Combat, forecast, armor HP/defense/offline Endurance and accessory bonuses use effective stat = base + 3r. Ordinary base caps remain 30/60/110/180/280, evolution checks and donor yield use base only. If normal synthesis would exceed cap, final material grants remaining points.
Rank | Materials | Gold
1 | 6 | 60
5 | 15 | 145
10 | 29 | 282
20 | 64 | 631
50 | 213 | 2130
Donor refinement material refund = floor(sum individual rounded material prices × .5); no gold refund. Rank technical ceiling 100000. Bulk 1/5/10/100/Max uses exact prefix totals and binary search, no overspend. Base grade after evolution must reach its new cap.
## Relic artifacts
Gilded Crucible: combat gold multiplier 1+.025*L^.8.
Root of Abundance: successful material drop quantity multiplier 1+.02*L^.8 (not drop probability).
Echo of the Forge: combat item EXP multiplier 1+.02*L^.8 after existing 80/20, ring, traits, Wisdom. Fractional reward carry retained. Live and offline share reward().
All ten artifacts use existing discovery/upgrade and shared damage formulas. No changes to existing artifact effects, cap or discovery formula. 
## Floors
F <= 100 all old enemy and reward formulas unchanged. F101–200 regular HP = round(base HP * 1.047^(F−101)); attack = base attack * 1.026^(F−101); EXP = round(base XP * 1.033^(F−101)); gold = round(base gold * 1.036^(F−101)). Bases vary by monster (HP 10000–18400, atk 215–285, XP 480–580, gold 240–310). Encounters = 54+2*floor((F−101)/5), before Lantern.
Boss at F110,120,...,200: HP = round(B*1.047^(F−101)) with B=58000 miniboss or 72500 region boss; attack = round(A*1.026^(F−101)), A=280 or 310; EXP = round(5000*1.033^(F−101)); gold = round(4500*1.036^(F−101)). All explicit affinities, final boss 6,840,053 HP. Reward curve and power steps are provisional. This deliberately becomes a substantial progression challenge, not a simple doubling of floors.
Relics: floor(100*1.08^(min(F,100)−20)*1.065^max(0,F−100)*ChronicleMultiplier), existing eligibility and balance cap. Existing F<=100 exactly unchanged. Advance start unchanged except ceiling 200; requires 5 newly cleared floors. Floor100 clear advances; floor200 terminal farm+pause.
## Simulation
Seeded actual tick, synthetic max-grade dual Sword/Hammer, max base stats, armor and ring, Absorb V/Heal V, defensive traits, fixed artifact and refinement ranks; individual floor tests start fully healed; not continuous player progression. At rank-25 artifacts/no refinement: floor100 ~300s, 101 ~357s, 120 ~737s, 140 ~1965s; 160 not cleared in 60min, 180/200 defeat. Rank-100 artifacts/refine20: 160 ~1228s, 180 ~3210s, 200 not cleared in 60min. Rank-300 artifacts/refine60: 180 ~810s, 200 ~2007s. See balance_sim_results.txt for complete results. Real player builds and progression time vary; tune from actual playtest, particularly late damage/sustain and material costs. 
