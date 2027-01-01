# A2c/d provisional balance formulas

Floors 1–400 records and evaluated formulas are unchanged. For floor f, pressure p=f−1 through 20, 19+(f−20)/4 through 200, 64+(f−200)/8 through 400, then 89+(f−400)/25 through 800. Regular HP round(base HP×1.065^p); attack base ATK×1.045^p; XP and gold round(base reward×1.02^max(0,p−19)). Original 200-floor legacy route retains original tables/formulas.

Later legacy raw archetype stats are normalized independently per biome: base component = legacy component / maximum legacy component in that biome × provisional anchor. Ashen anchors HP/ATK/XP/gold 120/11/48/28; Frostveil 134/12/54/32. Round attack to one decimal, other fields to integers. Additional source creatures use the nearest existing normalized archetype specified in encounters.cjs; preserve their source classification, elemental weakness/resistance, magic flag and existing material class from bestiary-source.json. This normalization and gentler pressure slope prevent double-counting old difficulty escalation. Pool bands rotate every 20 floors. Regular counts = 64+2×floor((f−401)/40) Ashen and 74+2×floor((f−601)/40) Frostveil. Rank multipliers on maxima of the relevant pool (HP/ATK/XP/gold): mini 3.3/1.2/3/3, elite 4.2/1.35/4/4, major 5.5/1.5/6/6, guardian 6.5/1.65/8/8. Existing first-clear milestone rule one core; no new currencies, gear drops, recipes, or finalized acquisition matrix. No retroactive awards.

New combat stats, normal pool band distribution, generic milestone selection, template mappings and farming input are implementation decisions pending user balancing review. Existing registered names and approved design aliases retained. No new creature designs invented. Actual v0.4.3 economy, equipment mechanics, original combat tables and previously implemented floors untouched.

## 24 active-hour scripted fresh samples
| Family | Cleared | Grade | Push defeats |
|---|---:|---:|---:|
| Sword | 201 | 4 | 66 |
| Hammer | 201 | 4 | 58 |
| Bracelet | 205 | 4 | 72 |

Single deterministic fresh sample per family using real existing purchase, synthesis, evolution, refinement and ability teaching actions at five-minute intervals; no injected funds or combat stats. Bracelet active duration 1433.43 min, others 1440. All entered Ironroot but none naturally reached the two new biomes. Full synthetic extreme fixture (refinement/mastery 10000, not a natural build) cleared 800 with 80 cores in 741845 ticks / 2472.817 simulated minutes, zero defeats. This verifies route integrity only. Not evidence of reasonable or balanced pacing. Equipment/acquisition and longer progression review remain required.
