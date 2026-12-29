# v0.4.3 rate and economy formulas
Battle tick time (integer milliseconds = round(dt*1000)): push or floor farming sample and run active time. reward() credits observed combat income, quantities, first-time cores, actual coins, kills and per-item XP/SP deltas. Normal XP = postXP - preXP + sum of level thresholds crossed; mastery XP = cumulative mastery cost + rank progress delta; at technical cap unaccepted XP excluded. Hourly rate = quantity * 3,600,000 / tracked active ms. First display >=30s and >=3 kills; recommendation >=300s and >=20 kills, no sampled defeats, positive yield, floor currently cleared. Historical pooled samples are blended across builds/visits; explicit sample reset available.
Prestige hypothetical rate = current existing award / active run hours, when whole run tracked and >=30s. Actual cycle rate = award / active run hours (no wall time); partial legacy run not ranked. Last ten cycles; current run timer (pushing/farming) resets only on successful prestige. 
Refinement costs unchanged. For selected next N ranks: exact existing refineRange; G=max(0,costGold-stockGold), M=max(0,costMat-stockMat). Direct ETA hours = max(G/goldRate,M/materialRate); positive deficit with zero rate is unavailable, zero deficit component 0. Merchant alternative at 12 gold per missing material: max(0,costGold+12*M-stockGold)/goldRate. Uses only qualified safe, accessible samples; no auto buy or mixed-floor optimization. No future progression predicted.
## Economy audit, seed71, 15 simulation minutes each (identical synthetic capped Unique build, ten artifacts level50 capped as appropriate, refine10, starts mastery0)
Floor | gold/h | direct mats/h | primary mastery/h | equivalent mats purchased with gross gold/h
80 | 820916 | 6672 | 987456 | 68409
100 | 1130632 | 5896 | 1378468 | 94219
120 | 2027772 | 3580 | 2371004 | 168981
140 | 2096612 | 1368 | 2277532 | 174717
160 | 1781604 | 652 | 1814136 | 148467
180 | 1344264 | 240 | 1266124 | 112022 (9 kills; not qualified)
200 | 1197352 | 68 | 1083444 | 99779 (4 kills; not qualified)
See efficiency_sim.cjs/results. Gross purchase equivalent is not net after refinement gold costs. Direct total materials are not necessarily desired material. Finding: gold scaling, ring/artifact yield and fixed merchant prices make gold-only purchasing dominant in this synthetic high-stat build. Direct mats favored lower floors, mastery peaked at F120, gold F140. This is not the player's actual data. Do not silently increase prices or devalue player stockpiles; review actual benchmarks, then consider endgame materials/merchant pricing changes. Prior combat, reward, prestige, cost and mastery formulas unchanged.
