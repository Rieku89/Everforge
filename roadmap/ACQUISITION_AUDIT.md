# Realm I acquisition audit — 2027-01-02
Read-only audit of verified production alpha.10, index blob e2cc7b0eec7654e0234bb19a7035647a933a526f, source commit c3160fb7c9ac128dc9639a7e86a90a7fb07ea1c2, production dpl_FttNX6nSrBoU1Hewerz4PBaGqDGx. All seven local file SHA256s matched the repository's deployment checksums; production short alias confirmed. No numbers changed.
## Original armor modes, current display names and runtime
Source: historical `gameplay/consolidated-2026-12-30:development/gameplay-first/phase-05c/future-equipment-catalog.json` (f6befa21e3d874ecf8c4edfecfded95a073109e0); `Slots.data.pieces` and `armorFormTitle` in current runtime. Parsed actual definitions via VM and matched all 45 IDs, source mode, classification and slot; zero discrepancies. Set/common grade labels taken from TierDisplay; not the older fallback labels.
All 45 currently buyable at 100g via `buyCatalogArmor`, same slot thresholds; merchant-only is explicit temporary fixture. No existing gear may be removed or downgraded. Historical counts: 17 Intact, 25 Crafted, 3 Damaged, 0 Fragmented in Tier I. Historical approved batch roadmap 06C1 says Tier I Intact/Crafted, 06C2 defers restoration to Tier II; three legacy Tier I Damaged rows thus need explicit reconciliation, not silently remapped. Existing workshop pilots are separate and not equivalent to full named armor progression.
| ID | Set | Common display | Class | Slot | Historical mode | Current gate / source |
|---|---|---|---|---|---|---|
| EF-ARM-L-T1-01-HEAD | The Drover | The Drover · Hood | light | head | Intact | Lifetime F15 / 100g merchant |
| EF-ARM-L-T1-01-TORSO | The Drover | The Drover · Coat | light | torso | Intact | Start / 100g merchant |
| EF-ARM-L-T1-01-LEGS | The Drover | The Drover · Trousers | light | legs | Intact | Start / 100g merchant |
| EF-ARM-L-T1-01-HANDS | The Drover | The Drover · Gloves | light | hands | Crafted | Lifetime F25 / 100g merchant |
| EF-ARM-L-T1-01-FEET | The Drover | The Drover · Boots | light | feet | Crafted | Lifetime F35 / 100g merchant |
| EF-ARM-L-T1-02-HEAD | Silverstitch | Silverstitch Hood | light | head | Intact | Lifetime F15 / 100g merchant |
| EF-ARM-L-T1-02-TORSO | Silverstitch | Silverstitch Coat | light | torso | Damaged | Start / 100g merchant |
| EF-ARM-L-T1-02-LEGS | Silverstitch | Silverstitch Trousers | light | legs | Intact | Start / 100g merchant |
| EF-ARM-L-T1-02-HANDS | Silverstitch | Silverstitch Gloves | light | hands | Crafted | Lifetime F25 / 100g merchant |
| EF-ARM-L-T1-02-FEET | Silverstitch | Silverstitch Boots | light | feet | Intact | Lifetime F35 / 100g merchant |
| EF-ARM-L-T1-03-HEAD | The Kilnman | Kilnman Goggles | light | head | Crafted | Lifetime F15 / 100g merchant |
| EF-ARM-L-T1-03-TORSO | The Kilnman | Kilnman Apron Coat | light | torso | Crafted | Start / 100g merchant |
| EF-ARM-L-T1-03-LEGS | The Kilnman | Kilnman Trousers | light | legs | Crafted | Start / 100g merchant |
| EF-ARM-L-T1-03-HANDS | The Kilnman | Kilnman Gloves | light | hands | Crafted | Lifetime F25 / 100g merchant |
| EF-ARM-L-T1-03-FEET | The Kilnman | Kilnman Boots | light | feet | Crafted | Lifetime F35 / 100g merchant |
| EF-ARM-M-T1-01-HEAD | Ironwood | Ironwood Goggles | medium | head | Intact | Lifetime F15 / 100g merchant |
| EF-ARM-M-T1-01-TORSO | Ironwood | Ironwood Harness | medium | torso | Crafted | Start / 100g merchant |
| EF-ARM-M-T1-01-LEGS | Ironwood | Ironwood Legguards | medium | legs | Intact | Start / 100g merchant |
| EF-ARM-M-T1-01-HANDS | Ironwood | Ironwood Gloves | medium | hands | Crafted | Lifetime F25 / 100g merchant |
| EF-ARM-M-T1-01-FEET | Ironwood | Ironwood Boots | medium | feet | Crafted | Lifetime F35 / 100g merchant |
| EF-ARM-M-T1-02-HEAD | Freeguard | Freeguard Helmet | medium | head | Intact | Lifetime F15 / 100g merchant |
| EF-ARM-M-T1-02-TORSO | Freeguard | Freeguard Harness | medium | torso | Intact | Start / 100g merchant |
| EF-ARM-M-T1-02-LEGS | Freeguard | Freeguard Legguards | medium | legs | Crafted | Start / 100g merchant |
| EF-ARM-M-T1-02-HANDS | Freeguard | Freeguard Gauntlets | medium | hands | Crafted | Lifetime F25 / 100g merchant |
| EF-ARM-M-T1-02-FEET | Freeguard | Freeguard Boots | medium | feet | Intact | Lifetime F35 / 100g merchant |
| EF-ARM-M-T1-03-HEAD | The Saltmarsh | Saltmarsh Helmet | medium | head | Crafted | Lifetime F15 / 100g merchant |
| EF-ARM-M-T1-03-TORSO | The Saltmarsh | Saltmarsh Scale Coat | medium | torso | Crafted | Start / 100g merchant |
| EF-ARM-M-T1-03-LEGS | The Saltmarsh | Saltmarsh Legguards | medium | legs | Intact | Start / 100g merchant |
| EF-ARM-M-T1-03-HANDS | The Saltmarsh | Saltmarsh Gloves | medium | hands | Crafted | Lifetime F25 / 100g merchant |
| EF-ARM-M-T1-03-FEET | The Saltmarsh | Saltmarsh Boots | medium | feet | Crafted | Lifetime F35 / 100g merchant |
| EF-ARM-H-T1-01-HEAD | The Riveter | Riveter Helmet | heavy | head | Crafted | Lifetime F15 / 100g merchant |
| EF-ARM-H-T1-01-TORSO | The Riveter | Riveter Breastplate | heavy | torso | Crafted | Start / 100g merchant |
| EF-ARM-H-T1-01-LEGS | The Riveter | Riveter Legguards | heavy | legs | Crafted | Start / 100g merchant |
| EF-ARM-H-T1-01-HANDS | The Riveter | Riveter Gauntlets | heavy | hands | Crafted | Lifetime F25 / 100g merchant |
| EF-ARM-H-T1-01-FEET | The Riveter | Riveter Sabatons | heavy | feet | Crafted | Lifetime F35 / 100g merchant |
| EF-ARM-H-T1-02-HEAD | Bloodstone | Bloodstone Helmet | heavy | head | Intact | Lifetime F15 / 100g merchant |
| EF-ARM-H-T1-02-TORSO | Bloodstone | Bloodstone Breastplate | heavy | torso | Damaged | Start / 100g merchant |
| EF-ARM-H-T1-02-LEGS | Bloodstone | Bloodstone Legguards | heavy | legs | Intact | Start / 100g merchant |
| EF-ARM-H-T1-02-HANDS | Bloodstone | Bloodstone Gauntlets | heavy | hands | Intact | Lifetime F25 / 100g merchant |
| EF-ARM-H-T1-02-FEET | Bloodstone | Bloodstone Sabatons | heavy | feet | Intact | Lifetime F35 / 100g merchant |
| EF-ARM-H-T1-03-HEAD | Deepdelver | Deepdelver Helmet | heavy | head | Intact | Lifetime F15 / 100g merchant |
| EF-ARM-H-T1-03-TORSO | Deepdelver | Deepdelver Breastplate | heavy | torso | Crafted | Start / 100g merchant |
| EF-ARM-H-T1-03-LEGS | Deepdelver | Deepdelver Legguards | heavy | legs | Damaged | Start / 100g merchant |
| EF-ARM-H-T1-03-HANDS | Deepdelver | Deepdelver Gauntlets | heavy | hands | Crafted | Lifetime F25 / 100g merchant |
| EF-ARM-H-T1-03-FEET | Deepdelver | Deepdelver Sabatons | heavy | feet | Crafted | Lifetime F35 / 100g merchant |
## Direct ordinary enemy material coverage
Extracted from actual expanded encounter pool indices for each 100-floor section, not guessed from lore or appearances. These are possible direct drop material types, not drop-rate or progression suitability claims. Supplemental armor materials Leather, Plating, Fabric and Fiber drop through shared ordinary loot; after lifetime F20, CopperDust, Amber, PolishedQuartz, SpiritPearl and Gemstone also have a shared supplemental roll. All 17 remain merchant-accessible. No separate mine/gather skill currently implemented; the Warmstone source is a direct-mineral combat proxy. Reserved higher-Tier materials/upward processing not implemented.
| Biome | Outer 100 floors | Direct materials | Inner 100 floors | Direct materials |
|---|---|---|---|---|
| Verdant Hollow | 1–100 | Dust, Ember, Fang, Frost, Ore, Stone, Wind | 101–200 | Dust, Ember, Fang, Stone |
| Ironroot Mines | 201–300 | Dust, Ore, Plating, Quartz, Stone | 301–400 | Dust, Ore, Plating, Quartz, Stone |
| Ashen Barrens | 401–500 | Ember, Fang, Plating, Quartz, Stone, Wind | 501–600 | Dust, Ember, Ore, Quartz, Stone |
| Frostveil Ruins | 601–700 | Dust, Fang, Frost, Plating, Wind | 701–800 | Dust, Frost, Ore, Plating |
| Hollow Citadel | 801–900 | Dust, Fang, Ore, Quartz, Stone, Wind | 901–1000 | Dust, Fang, Ore, Quartz, Stone |
Historical craftsmanship labels (Bentwood, Pit-forged, Kilnwork, Foldsteel, Court-forged) are visual/lore guidance only, not material stats or acquisition constraints.
## Existing accessory/guardian matrix
`alpha/regional-guardian-playtest/ACQUISITION_MATRIX.md` is the existing 18 exact signature ID/source and 15 guardian gear matrix. Runtime comparison confirmed 18 source entries; 5 merchant-only and 13 alternatives. Exact alternative-source records below; these are existing temporary rules, not final proposals.
| ID | Item | Ingredient ID | Actual alternative source kind |
|---|---|---|---|
| EF-ACC-R-T1-01 | Ducat | EF-ING-R-T1-01 | merchant |
| EF-ACC-R-T1-02 | Honeycomb | EF-ING-R-T1-02 | kill |
| EF-ACC-R-T1-03 | The Hallmark | EF-ING-R-T1-03 | milestone |
| EF-ACC-R-T1-04 | Red Jasper | EF-ING-R-T1-04 | merchant |
| EF-ACC-R-T1-05 | The Hearth | EF-ING-R-T1-05 | mineral |
| EF-ACC-R-T1-06 | The Nightjar | EF-ING-R-T1-06 | expedition |
| EF-ACC-A-T1-01 | The Lodestone | EF-ING-A-T1-01 | craft |
| EF-ACC-A-T1-02 | The Lion's Share | EF-ING-A-T1-02 | merchant |
| EF-ACC-A-T1-03 | The Silver Barb | EF-ING-A-T1-03 | kill |
| EF-ACC-C-T1-01 | The Long Road | EF-ING-C-T1-01 | merchant |
| EF-ACC-C-T1-02 | Coppice | EF-ING-C-T1-02 | farm |
| EF-ACC-C-T1-03 | The Journeyman's Colours | EF-ING-C-T1-03 | milestone |
| EF-ACC-T-T1-01 | The Pendulum | EF-ING-T-T1-01 | craft |
| EF-ACC-T-T1-02 | Tinderbox | EF-ING-T-T1-02 | kill |
| EF-ACC-T-T1-03 | Trefoil | EF-ING-T-T1-03 | challenge |
| EF-ACC-B-T1-01 | Touchmark | EF-ING-B-T1-01 | merchant |
| EF-ACC-B-T1-02 | Acorn | EF-ING-B-T1-02 | donor |
| EF-ACC-B-T1-03 | Silver Thimble | EF-ING-B-T1-03 | craft |
Six Tier I Common roots starter/merchant, 18 branches and eight evolutions per branch: existing acquisition path. 15 guardian-exclusive items fixed Unique; 7 isolated rematches, seven source encounters separately verified. Existing Tier II 9 roots across six families: three distinct structural parts collected starting after actual F800, complete actual F1000 for forge/flexible first family signature, repeat targeted Hollow Monarch signature challenge. No generic weapon damage/repair; prior user withdrew additional weapon restoration. Tier II parts must remain distinct from future ordinary material processing.
## Recipe provenance
Existing nine pilot workshop entries have known temporary prices/materials; preserve pilots, do not treat those prices as approval for new full armor recipes. Seven raw material categories are not implied by visual descriptions. No recipes for the remaining full Tier I armor are verified. Exact new recipe assignments, acquisition gates, direct drop weights and damaged armor transaction rules require owner decision and testing. Existing supplemental materials are available from beginning or F20 and merchant fallback, so a future recipe using existing goods can avoid circular acquisition. 
