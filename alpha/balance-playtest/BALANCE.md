# Realm I progression and Tier II handoff — alpha.12
All numerical changes here are temporary balance fixtures chosen to meet the owner's target, not independently approved exact numbers.

## Combat progression
Same 1,000 floors, five 200-floor biomes, ten/50/100/200/1000 milestone precedence; all 100 boss records retained. Use piecewise-linear interpolation between anchors and round only where stated.

|Floor|Pressure|Ordinary encounters per floor|EXP multiplier|
|---:|---:|---:|---:|
|1|0|8|1|
|10|interpolated|16|interpolated|
|20|17|20|1.15|
|100|31|26|1.35|
|200|43|34|1.65|
|400|55|44|2|
|600|67|52|2.25|
|800|77|58|2.5|
|1000|85|64|2.75|

Regular HP = round(base HP × 1.065^pressure); Attack = round(base ATK × 1.045^pressure). Existing bosses HP and ATK are multiplied by the ratio of the new pressure to old pressure exponential factors, with round and minimum 1. Old pressure p0 = f−1 through 20; 19+(f−20)/4 through 200; 64+(f−200)/8 through 400; 89+(f−400)/25 through 800; 105+(f−800)/30 thereafter. Regular base EXP and gold: round(base × 1.02^max(0,p0−19) × respective multiplier). Boss reward = rounded prior reward × multiplier. Gold multiplier anchors (1,1), (100,1.1), (400,1.2), (1000,1.3). Existing ability, accessory, artifact, etc. modifiers still apply. Encounters rounded to nearest integer. Additional ordinary expanded-route material multiplier = 1+min(0.75,max(0,(f−100)/1200)), existing material chance/type unchanged; no effect on signatures/core/weapon parts. Legacy route tables unchanged, shared equipment/economy changes apply to both routes.

## Evolution and economy
Gold and core costs are used uniformly in requirement and spending code, via evolutionPrice. Raw RarityTrial metadata is historical; use helper for actual costs.

|Target rarity|Weapons gold|Weapon cores|Ordinary armor gold|Armor cores|
|---|---:|---:|---:|---:|
|Uncommon|250|1|250|0|
|Rare|2,500|1|750|1|
|Superior|12,000|2|1,500|2|
|Unique|80,000|4|5,000|4|
|Ethereal|400,000|8|12,000|4|
|Mythical|1,000,000|12|30,000|6|
|Legendary|1,900,000|18|75,000|9|
|Deity|3,000,000|25|180,000|12|

Accessories retain ordinary Common→Unique ladder and fixed signatures, first evolution has no core; no new upper accessory rarity. Level/stat gates, SP grants, growth, stat caps, rarity retention unchanged. No floor gate for weapon rarity. Training powder still grants one level; price from 25g to 1,200g; existing stock retained. Ordinary merchant core 150g→450g. No higher cost for ordinary synthesis materials or ability coins. No retroactive spending, refunds or deductions.

Combat family damage before existing multipliers: multiply by max(1,(family attack interval/1.2)^0.8). This compensates slower families without changing attack intervals, cooldowns, discipline strengths or hybrids. Accessory ordinary effective percentage bonus n becomes n if n≤60, otherwise 60+0.35(n−60), after existing effective-stat formula. Raw stats retained, max/nonstack unchanged; named fixed signatures are untouched. Guardian ordinary economic stats use same dampening. Flat set threshold rewards at 2/3/5 pieces are multiplied by 1+mean(matching equipped rarity grade)^2/8, rounded individually; only sets whose keys are flat attack/defense/ward/recovery. Percentage, loot, EXP and offline effects unchanged. Common unchanged. UI shows applied amounts.

## Tier I to II
Existing first parts gate floor 800; first complete forge requires actual Realm I clear (floor 1000), existing components and gold 12,000. First family choice preserved. No compulsory absorption: equip Deity primary and train Tier II secondary if desired. Preserve independent trees, 65% ordinary and 40% ancestral one-time absorption; lower donor consumed only on confirmed absorption; existing signature inheritance, affinity and caps unchanged. Tier II current trial only Common–Unique. No Realm II floors executable; early Realm II F1200–1400 viability remains design target, not verified. Controlled cap-level DPS tests show inherited Common 28–29%, Uncommon 52–54%, Rare 84–90%, Superior 121–127%, Unique 167–170% relative to Tier I Deity. No inherited mastery, refinement, abilities or legacy used in this comparison. Plain Tier II without absorption ~19–22%, 37–39%, 62–63%, 90–91%, 123–124%. No automatic early replacement or Deity requirement.

## Pacing evidence
Optimized simulated fresh Sword route reached actual F1000 clear ledger in 104.96 modeled combat hours, 46,209 kills, 2 defeats; Deity at F715, 54.92h. This is a hybrid forecast run: actual boss and each 20th ordinary fight, ordinary forecasts otherwise, actual reward/evolution transactions and earned resources, not real time on device. Other shorter modeled runs reached F900–928 by ~80–88h. Target 7–14 days requires ~7.5–15h credited combat/day including foreground; existing offline cap 390 minutes per absence left intact. Deity can be reached before late Realm I; deliberately no hard rarity gate. This is not a guarantee of real player completion time. Natural, non-optimized paths, multiple seeds and physical iPhone playtesting still required. Actual controlled boss benchmark across all six families supports F1000 clear with Legendary or Deity. See TESTS.md and SIM_REPORT.json.
