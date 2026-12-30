# I08 — Boss and loot associations
2026-12-30. Design documentation only. Source: main/design/v0.4.5/bestiary/bestiary.json (blob 0e46c0d71276dd85062e00bdcdf348a0288f9bd0); gameplay phase-04a/README.md. 20 registered bosses, 10 mini and 10 major. Material association is not a verified drop quantity/rate. Signature names below are new proposals, not inventory IDs or approved rewards.
| Floor | ID | Biome | Boss | Kind | Affinity | Weak | Resist | Magic | Existing material | Proposed signature |
|---:|---|---|---|---|---|---|---|---|---|---|
| 10 | boss.floor-010 | Verdant Hollow | Thornback Behemoth | mini-boss | Beast+Smash | Flame | None | false | Fang | Thornback Tusk |
| 20 | boss.floor-020 | Verdant Hollow | Heartwood Guardian | major-boss | Smash+Exorcism | Flame | Lightning | true | Ember | Heartwood Seed |
| 30 | boss.floor-030 | Ironroot Mines | Ironroot Sentinel | mini-boss | Smash | Lightning | Flame | false | Stone | Sentinel Drill Core |
| 40 | boss.floor-040 | Ironroot Mines | Crystal Colossus | major-boss | Smash | Lightning | Chill | false | Quartz | Prismatic Geode |
| 50 | boss.floor-050 | Ashen Barrens | Ashen Ravager | mini-boss | Beast | Chill | Flame | false | Fang | Ravager Cinderfang |
| 60 | boss.floor-060 | Ashen Barrens | Cinder Tyrant | major-boss | Smash+Exorcism | Chill | Flame | true | Ember | Tyrant Kiln Seal |
| 70 | boss.floor-070 | Frostveil Ruins | Glacier Sentinel Prime | mini-boss | Smash | Flame | Chill | false | Plating | Glacier Shieldplate |
| 80 | boss.floor-080 | Frostveil Ruins | Frostveil Sovereign | major-boss | Exorcism | Flame | Chill | true | Frost | Sovereign Frost Relic |
| 90 | boss.floor-090 | Hollow Citadel | Obsidian Warden | mini-boss | Smash | Lightning | Flame | false | Stone | Obsidian Gateplate |
| 100 | boss.floor-100 | Hollow Citadel | Hollow Monarch | major-boss | Smash+Exorcism | Lightning, Flame | Cyclone | true | Quartz | Hollow Crown Fragment |
| 110 | boss.floor-110 | Glasswaste | Prism Maw | mini-boss | Beast+Smash | Lightning | Chill | false | Quartz | Prism Maw Shard |
| 120 | boss.floor-120 | Glasswaste | Mirror Sovereign | major-boss | Exorcism | Cyclone | Lightning | true | Dust | Sovereign Mirror Sliver |
| 130 | boss.floor-130 | Stormvault | Thunder Crown | mini-boss | Smash | Chill | Lightning | false | Ore | Thunder Crown Coil |
| 140 | boss.floor-140 | Stormvault | Eye of the Tempest | major-boss | Beast+Exorcism | Flame | Cyclone | true | Wind | Tempest Leviathan Scale |
| 150 | boss.floor-150 | Umbral Fens | Mireheart | mini-boss | Beast+Smash | Flame | Chill | false | Stone | Mireheart Rootstone |
| 160 | boss.floor-160 | Umbral Fens | Dusk Regent | major-boss | Exorcism | Cyclone | Flame | true | Dust | Dusk Regent Spore Seal |
| 170 | boss.floor-170 | Astral Foundry | Starforged Tyrant | mini-boss | Smash | Lightning | Flame | false | Plating | Starforged Crucible |
| 180 | boss.floor-180 | Astral Foundry | Celestial Warden | major-boss | Smash+Exorcism | Chill | Lightning | true | Quartz | Celestial Dial Fragment |
| 190 | boss.floor-190 | Shattered Expanse | Rift Leviathan | mini-boss | Beast+Smash | Flame | Cyclone | false | Fang | Rift Leviathan Vertebra |
| 200 | boss.floor-200 | Shattered Expanse | The Fractured Crown | major-boss | Smash+Exorcism | Lightning, Chill | Flame | true | Dust | Fractured Crown Relic |
## Existing and future rewards
- Existing first lifetime boss victory grants core; ordinary cleared-floor farming does not spawn boss. Preserve existing gold/XP/material behavior; quantities not audited here.
- Phase04A proposal pending approval: first actual lifetime F100 Hollow Monarch clear earns separate persistent chosen-family T2 Common entitlement; retroactive once for valid prior clear; offline normal victory may qualify, manual paused claim. No merchant or sacrifice required. Stable IDs, writer protection, root v3 and backup prerequisites.
- Proposed isolated manual Hollow Monarch challenge: five wins per additional chosen-family Common entitlement; no ordinary XP/gold/material/core/floor/prestige rewards; no automation/offline repeat; no random bonus in pilot. No signature loot in this challenge. F120/140/170/200 are proposed T2 rarity progression gates, not additional guaranteed weapon drops.
- F200 Fractured Crown: retain existing encounter/reward behavior; future capstone reward unspecified.
## Draft loot framework
Signature names are optional thematic crafting or collection candidates. Do not add a new currency for each boss by default. Evaluate shared material recipes first, then unique drops only where they create a meaningful build choice. No rates, quantities, pity, costs, recipes, farming access or guaranteed drops approved. Separate ordinary material, first-clear core, persistent entitlement, repeat challenge progress, optional signature item; do not award twice or infer drops from appearance. Draft regular enemies retain original material metadata pending Phase08 validation. 
## Balance review
Smash 6, Smash/Exorcism 5, Beast/Smash 4, Exorcism 3, Beast 1, Beast/Exorcism 1. Inclusive Smash 15, Exorcism 9, Beast 6. Test discipline-specific progression, time to kill, sustain, core supply and repeat reward exploitation; no affinity changes inferred. No runtime, art, save, test or deployment changes.
