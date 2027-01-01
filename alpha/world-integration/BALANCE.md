# A2b — provisional Ironroot tuning and progression evidence

Verdant floor rows 1–200 are exactly unchanged from alpha/verdant-pilot/floors.json. Original 200-floor legacy combat uses exact baseline encounter arrays and scaling; no reinterpretation. Expanded Ironroot preserves stable original IDs, uses prior approved name aliases Oreclaw Mole (Mine Rat) and Crystal Excavator (Crystal Colossus) only in expanded route, and retains Iron Golem, Crystal Wisp, Cave Bat, Ironroot Sentinel. Four recovered provisional normal species: Stone Crab, Hollow Miner, The Canary’s Bones, Quartzbone Salamander. Copper Centipede is not in the recovered verified Ironroot roster input and is not invented here. See ironroot-source.json.

Let f be expanded floor. Pressure p = f−1 for f≤20; p = 19+(f−20)/4 for 21–200; p = 64+(f−200)/8 for 201–400. Regular HP = round(base HP×1.065^p), ATK = base ATK×1.045^p; XP and gold = round(base reward×1.02^max(0,p−19)). Base templates: legacy 4 regular stats exactly, proposed normals use referenced existing templates (see encounter builder). Ironroot regular count = 44+2×floor((f−201)/20), 20-floor pool rotations. Floor 201 is a modest change in normal encounter pressure from 200, not a fresh exponential jump. Rank multipliers match Verdant (mini: 3.3/1.2/3/3; elite: 4.2/1.35/4/4; major: 5.5/1.5/6/6; guardian: 6.5/1.65/8/8 applied to max respective pool HP/ATK/XP/gold).
 
First clear of every expanded milestone retains one baseline core, including newly fought expanded named bosses distinct from old boss coordinates. Existing legacy first-boss rule and relic award formulas remain; no retroactive rewards or re-award of a previously cleared expanded floor. Final equivalence/tier acquisition decision deferred. Artifact, combat, equipment, economy and temporary merchant formulas remain baseline; no new mandatory currency, item/drop matrix or regional crafting.

| Family | 4-hour fresh cleared | 12-hour enhanced fresh cleared | 12-hour grade | 12-hour push defeats |
|---|---:|---:|---:|---:|
| Sword | 79 | 149 | 3 | 35 |
| Hammer | 64 | 139 | 3 | 28 |
| Bracelet | 69 | 143 | 3 | 42 |

Scripted simulations use deterministic single seeds, actual actions/XP/currency (not injected), with temporary baseline shop. Enhanced 12-hour samples include refinement, Absorb teaching, continued armor evolution. These are pre-balance observations, not recommended grinding, parity claims or real player data. None reached Ironroot naturally in 12 hours; longer fresh progression, farming plans and pacing/gear gate audit are required. The separate overpowered stress fixture completed 400 floors in 19.625 simulated hours, 17126 kills, 40 cores and 0 defeats; this is route integrity evidence only. No final floor pacing targets approved. 

