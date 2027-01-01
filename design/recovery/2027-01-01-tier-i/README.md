# Tier I redesign consolidation — 2027-01-01

Design checkpoint only. Owner-approved names and briefs; incomplete text recovery. No runtime, saves, mechanics, formulas, acquisition/recipes, set bonuses, or deployment changes. Prior records remain the authority for mechanics. Do not activate labels or infer numeric values from this overlay.

Base repository revision: `e9b97e8d1608e988a4127dbcbce579bbd2f6849d`. Sources: current Everforge_START_HERE.md; H00/WEAPON_CROSSWALK.json; phase-05c/future-equipment-catalog.json; N23/N26/N29 decision files; Jan 1 user approvals and retrieved conversation summaries; saved Tier I armor batch (JSON version 1, MD version 0).

## Coverage

- 150/150 weapon design names and structural catalog IDs (original registry included 37 names from retrieved summaries; the later explicit label corrections are recorded separately). Original full lore/visual descriptions not recovered; one lore summary retained in the original catalog; additional retrieved design summaries in NAMING_DECISIONS.md, not full verbatim prose.
- 18/18 accessory names with catalog IDs, functions and signature ingredients (original and N29-approved labels); 16 recovered visual summaries, 2 missing, no verbatim original individual lore; ring ability names not recovered. Existing named abilities are retained.
- 405 intended armor visual forms, 45 base piece identities, nine sets. 360 exact short physical briefs from the approved saved batch; 45 Drover grade/slot records with original individual names, lore and descriptions absent. Set direction saved for eight sets; not grade lore. Catalog piece IDs crosswalked by verified historical set and slot; these are NOT verified grade-specific runtime IDs.
- 573 intended design forms; not 573 separately obtainable items. No missing text fabricated. All twelve Jan 1 naming revisions are design aliases only.

## Quick naming scan — owner-approved corrections

- Explicit blacklist flags: 0. Contextual watchlist flags: 0. Cross-identity repeated labels/prefixes: 0, after 12 approved label decisions.
- Scope: currently approved Tier I weapon names, accessory names, armor set and grade prefixes, using the same preliminary scan as the original review. Historical aliases, existing rarity/mechanical terms and intentional repeated set prefixes excluded. The wider Tier I–IV audit remains pending.
- Previous results: 0 explicit blacklist flags, 9 contextual flags, 3 cross-identity reused names/prefixes. The prior scan and old labels are retained in CATALOG.json.
- See [NAMING_DECISIONS.md](NAMING_DECISIONS.md) for the approved alias ledger and recovered descriptive notes. No underlying designs or gameplay records were altered.

Additional visual check for High: Ironwood saved redesign uses goggles; historical direction specifies mask. Bloodstone earlier concept requested liquid-crimson details, while saved redesign uses lacquer/mineral fittings. Neither approved design nor old references changed.

## Weapons

### Sword

| ID | Grade | Approved name | Catalog ID |
|---|---|---|---|
| T1-SW-000 | Common | Wayfarer's Sword | weapon.sword.base.g00 |
| T1-SW-B01 | Uncommon | Briar Knife | weapon.sword.beast.g01 |
| T1-SW-B02 | Rare | Hartsteel | weapon.sword.beast.g02 |
| T1-SW-B03 | Superior | Redwood Sabre | weapon.sword.beast.g03 |
| T1-SW-B04 | Unique | Iron Tusk | weapon.sword.beast.g04 |
| T1-SW-B05 | Ethereal | White Antler | weapon.sword.beast.g05 |
| T1-SW-B06 | Mythical | Kingwood | weapon.sword.beast.g06 |
| T1-SW-B07 | Legendary | Old Antler | weapon.sword.beast.g07 |
| T1-SW-B08 | Deity | The Woodland King | weapon.sword.beast.g08 |
| T1-SW-S01 | Uncommon | Quarry Blade | weapon.sword.smash.g01 |
| T1-SW-S02 | Rare | Pitman's Sword | weapon.sword.smash.g02 |
| T1-SW-S03 | Superior | Furnace Sabre | weapon.sword.smash.g03 |
| T1-SW-S04 | Unique | Garrison Sword | weapon.sword.smash.g04 |
| T1-SW-S05 | Ethereal | Porcelain | weapon.sword.smash.g05 |
| T1-SW-S06 | Mythical | Maker's Mark | weapon.sword.smash.g06 |
| T1-SW-S07 | Legendary | Keystone | weapon.sword.smash.g07 |
| T1-SW-S08 | Deity | Tribute | weapon.sword.smash.g08 |
| T1-SW-E01 | Uncommon | Votive Sword | weapon.sword.exorcism.g01 |
| T1-SW-E02 | Rare | Silver Needle | weapon.sword.exorcism.g02 |
| T1-SW-E03 | Superior | Bellmetal | weapon.sword.exorcism.g03 |
| T1-SW-E04 | Unique | Pallbearer | weapon.sword.exorcism.g04 |
| T1-SW-E05 | Ethereal | Alabaster | weapon.sword.exorcism.g05 |
| T1-SW-E06 | Mythical | Scripture | weapon.sword.exorcism.g06 |
| T1-SW-E07 | Legendary | Requiem | weapon.sword.exorcism.g07 |
| T1-SW-E08 | Deity | Absolution | weapon.sword.exorcism.g08 |

### Hammer

| ID | Grade | Approved name | Catalog ID |
|---|---|---|---|
| T1-HM-000 | Common | Carpenter's Mallet | weapon.hammer.base.g00 |
| T1-HM-B01 | Uncommon | Root Maul | weapon.hammer.beast.g01 |
| T1-HM-B02 | Rare | Ram's Head | weapon.hammer.beast.g02 |
| T1-HM-B03 | Superior | Knucklebone | weapon.hammer.beast.g03 |
| T1-HM-B04 | Unique | Woodwright | weapon.hammer.beast.g04 |
| T1-HM-B05 | Ethereal | Bullhorn | weapon.hammer.beast.g05 |
| T1-HM-B06 | Mythical | Burlwood | weapon.hammer.beast.g06 |
| T1-HM-B07 | Legendary | Iron Ox | weapon.hammer.beast.g07 |
| T1-HM-B08 | Deity | Gilded Oak | weapon.hammer.beast.g08 |
| T1-HM-S01 | Uncommon | Miner's Hammer | weapon.hammer.smash.g01 |
| T1-HM-S02 | Rare | Cross Peen | weapon.hammer.smash.g02 |
| T1-HM-S03 | Superior | Stamp Mill | weapon.hammer.smash.g03 |
| T1-HM-S04 | Unique | Battering Ram | weapon.hammer.smash.g04 |
| T1-HM-S05 | Ethereal | Kilnstone | weapon.hammer.smash.g05 |
| T1-HM-S06 | Mythical | The Foundry | weapon.hammer.smash.g06 |
| T1-HM-S07 | Legendary | Deadweight | weapon.hammer.smash.g07 |
| T1-HM-S08 | Deity | The Ironmaster | weapon.hammer.smash.g08 |
| T1-HM-E01 | Uncommon | Chime Mallet | weapon.hammer.exorcism.g01 |
| T1-HM-E02 | Rare | Handbell | weapon.hammer.exorcism.g02 |
| T1-HM-E03 | Superior | Thurible | weapon.hammer.exorcism.g03 |
| T1-HM-E04 | Unique | Steeple | weapon.hammer.exorcism.g04 |
| T1-HM-E05 | Ethereal | Ivory Chapel | weapon.hammer.exorcism.g05 |
| T1-HM-E06 | Mythical | Carillon | weapon.hammer.exorcism.g06 |
| T1-HM-E07 | Legendary | Evening Bell | weapon.hammer.exorcism.g07 |
| T1-HM-E08 | Deity | Providence | weapon.hammer.exorcism.g08 |

### Bracelet

| ID | Grade | Approved name | Catalog ID |
|---|---|---|---|
| T1-BR-000 | Common | Copper Bracelet | weapon.bracelet.base.g00 |
| T1-BR-B01 | Uncommon | Willow Bangle | weapon.bracelet.beast.g01 |
| T1-BR-B02 | Rare | Antler Beads | weapon.bracelet.beast.g02 |
| T1-BR-B03 | Superior | Tortoiseshell | weapon.bracelet.beast.g03 |
| T1-BR-B04 | Unique | Hedgerow | weapon.bracelet.beast.g04 |
| T1-BR-B05 | Ethereal | Ivory Coil | weapon.bracelet.beast.g05 |
| T1-BR-B06 | Mythical | Marquetry | weapon.bracelet.beast.g06 |
| T1-BR-B07 | Legendary | Amberwood | weapon.bracelet.beast.g07 |
| T1-BR-B08 | Deity | The Green Mantle | weapon.bracelet.beast.g08 |
| T1-BR-S01 | Uncommon | Iron Band | weapon.bracelet.smash.g01 |
| T1-BR-S02 | Rare | Rivetlink | weapon.bracelet.smash.g02 |
| T1-BR-S03 | Superior | Ratchet | weapon.bracelet.smash.g03 |
| T1-BR-S04 | Unique | Bulkhead | weapon.bracelet.smash.g04 |
| T1-BR-S05 | Ethereal | Stoneware | weapon.bracelet.smash.g05 |
| T1-BR-S06 | Mythical | Dovetail | weapon.bracelet.smash.g06 |
| T1-BR-S07 | Legendary | Counterpoise | weapon.bracelet.smash.g07 |
| T1-BR-S08 | Deity | The Gold Standard | weapon.bracelet.smash.g08 |
| T1-BR-E01 | Uncommon | Prayer Beads | weapon.bracelet.exorcism.g01 |
| T1-BR-E02 | Rare | Silver Locket | weapon.bracelet.exorcism.g02 |
| T1-BR-E03 | Superior | Rosette | weapon.bracelet.exorcism.g03 |
| T1-BR-E04 | Unique | Cloister | weapon.bracelet.exorcism.g04 |
| T1-BR-E05 | Ethereal | Mother of Pearl | weapon.bracelet.exorcism.g05 |
| T1-BR-E06 | Mythical | Illuminator | weapon.bracelet.exorcism.g06 |
| T1-BR-E07 | Legendary | Memento | weapon.bracelet.exorcism.g07 |
| T1-BR-E08 | Deity | The Testament | weapon.bracelet.exorcism.g08 |

### Lance

| ID | Grade | Approved name | Catalog ID |
|---|---|---|---|
| T1-LN-000 | Common | Ashwood Spear | weapon.hybrid.lance.base.g00 |
| T1-LN-B01 | Uncommon | Boar Spear | weapon.hybrid.lance.beast-lead.g01 |
| T1-LN-B02 | Rare | Bramble | weapon.hybrid.lance.beast-lead.g02 |
| T1-LN-B03 | Superior | Staghorn | weapon.hybrid.lance.beast-lead.g03 |
| T1-LN-B04 | Unique | Ironwood Pike | weapon.hybrid.lance.beast-lead.g04 |
| T1-LN-B05 | Ethereal | White Quill | weapon.hybrid.lance.beast-lead.g05 |
| T1-LN-B06 | Mythical | Heartgrain | weapon.hybrid.lance.beast-lead.g06 |
| T1-LN-B07 | Legendary | Longtooth | weapon.hybrid.lance.beast-lead.g07 |
| T1-LN-B08 | Deity | The Huntsman | weapon.hybrid.lance.beast-lead.g08 |
| T1-LN-S01 | Uncommon | Iron Pike | weapon.hybrid.lance.smash-lead.g01 |
| T1-LN-S02 | Rare | Gusset | weapon.hybrid.lance.smash-lead.g02 |
| T1-LN-S03 | Superior | Auger | weapon.hybrid.lance.smash-lead.g03 |
| T1-LN-S04 | Unique | Portcullis | weapon.hybrid.lance.smash-lead.g04 |
| T1-LN-S05 | Ethereal | Fireclay | weapon.hybrid.lance.smash-lead.g05 |
| T1-LN-S06 | Mythical | Kingpin | weapon.hybrid.lance.smash-lead.g06 |
| T1-LN-S07 | Legendary | The Plumbline | weapon.hybrid.lance.smash-lead.g07 |
| T1-LN-S08 | Deity | The Standard Bearer | weapon.hybrid.lance.smash-lead.g08 |
| T1-LN-M01 | Uncommon | Field Spear | weapon.hybrid.lance.balanced.g01 |
| T1-LN-M02 | Rare | Halfshaft | weapon.hybrid.lance.balanced.g02 |
| T1-LN-M03 | Superior | Scarf Joint | weapon.hybrid.lance.balanced.g03 |
| T1-LN-M04 | Unique | Wishbone | weapon.hybrid.lance.balanced.g04 |
| T1-LN-M05 | Ethereal | Palisander | weapon.hybrid.lance.balanced.g05 |
| T1-LN-M06 | Mythical | Inlay | weapon.hybrid.lance.balanced.g06 |
| T1-LN-M07 | Legendary | The Journeyman | weapon.hybrid.lance.balanced.g07 |
| T1-LN-M08 | Deity | The Masterpiece | weapon.hybrid.lance.balanced.g08 |

### Scythe

| ID | Grade | Approved name | Catalog ID |
|---|---|---|---|
| T1-SC-000 | Common | Farmer's Scythe | weapon.hybrid.scythe.base.g00 |
| T1-SC-E01 | Uncommon | Harvest Scythe | weapon.hybrid.scythe.exorcism-lead.g01 |
| T1-SC-E02 | Rare | Silver Sickle | weapon.hybrid.scythe.exorcism-lead.g02 |
| T1-SC-E03 | Superior | Crosier | weapon.hybrid.scythe.exorcism-lead.g03 |
| T1-SC-E04 | Unique | The Reaper's Bell | weapon.hybrid.scythe.exorcism-lead.g04 |
| T1-SC-E05 | Ethereal | Moonstone | weapon.hybrid.scythe.exorcism-lead.g05 |
| T1-SC-E06 | Mythical | Filigree | weapon.hybrid.scythe.exorcism-lead.g06 |
| T1-SC-E07 | Legendary | The Mourner | weapon.hybrid.scythe.exorcism-lead.g07 |
| T1-SC-E08 | Deity | Harvest's End | weapon.hybrid.scythe.exorcism-lead.g08 |
| T1-SC-S01 | Uncommon | Brush Hook | weapon.hybrid.scythe.smash-lead.g01 |
| T1-SC-S02 | Rare | Billhook | weapon.hybrid.scythe.smash-lead.g02 |
| T1-SC-S03 | Superior | Drawknife | weapon.hybrid.scythe.smash-lead.g03 |
| T1-SC-S04 | Unique | Cleaver | weapon.hybrid.scythe.smash-lead.g04 |
| T1-SC-S05 | Ethereal | Clinker | weapon.hybrid.scythe.smash-lead.g05 |
| T1-SC-S06 | Mythical | The Millwright | weapon.hybrid.scythe.smash-lead.g06 |
| T1-SC-S07 | Legendary | Millstone | weapon.hybrid.scythe.smash-lead.g07 |
| T1-SC-S08 | Deity | The Iron Harvest | weapon.hybrid.scythe.smash-lead.g08 |
| T1-SC-M01 | Uncommon | Meadow Blade | weapon.hybrid.scythe.balanced.g01 |
| T1-SC-M02 | Rare | Crook | weapon.hybrid.scythe.balanced.g02 |
| T1-SC-M03 | Superior | Halfmoon | weapon.hybrid.scythe.balanced.g03 |
| T1-SC-M04 | Unique | Portico | weapon.hybrid.scythe.balanced.g04 |
| T1-SC-M05 | Ethereal | Pewter | weapon.hybrid.scythe.balanced.g05 |
| T1-SC-M06 | Mythical | Engraver | weapon.hybrid.scythe.balanced.g06 |
| T1-SC-M07 | Legendary | Keepsake | weapon.hybrid.scythe.balanced.g07 |
| T1-SC-M08 | Deity | Posterity | weapon.hybrid.scythe.balanced.g08 |

### Bow

| ID | Grade | Approved name | Catalog ID |
|---|---|---|---|
| T1-BW-000 | Common | Ash Bow | weapon.hybrid.bow.base.g00 |
| T1-BW-B01 | Uncommon | Yew Bow | weapon.hybrid.bow.beast-lead.g01 |
| T1-BW-B02 | Rare | Harewood | weapon.hybrid.bow.beast-lead.g02 |
| T1-BW-B03 | Superior | Ibex | weapon.hybrid.bow.beast-lead.g03 |
| T1-BW-B04 | Unique | Kingfisher | weapon.hybrid.bow.beast-lead.g04 |
| T1-BW-B05 | Ethereal | Ivory Reed | weapon.hybrid.bow.beast-lead.g05 |
| T1-BW-B06 | Mythical | Heartwood | weapon.hybrid.bow.beast-lead.g06 |
| T1-BW-B07 | Legendary | The Old Stag | weapon.hybrid.bow.beast-lead.g07 |
| T1-BW-B08 | Deity | The Forester | weapon.hybrid.bow.beast-lead.g08 |
| T1-BW-E01 | Uncommon | Wayside Bow | weapon.hybrid.bow.exorcism-lead.g01 |
| T1-BW-E02 | Rare | Silver Willow | weapon.hybrid.bow.exorcism-lead.g02 |
| T1-BW-E03 | Superior | Harp | weapon.hybrid.bow.exorcism-lead.g03 |
| T1-BW-E04 | Unique | Tracery | weapon.hybrid.bow.exorcism-lead.g04 |
| T1-BW-E05 | Ethereal | Opaline | weapon.hybrid.bow.exorcism-lead.g05 |
| T1-BW-E06 | Mythical | Illumination | weapon.hybrid.bow.exorcism-lead.g06 |
| T1-BW-E07 | Legendary | The Witness | weapon.hybrid.bow.exorcism-lead.g07 |
| T1-BW-E08 | Deity | Remembrance | weapon.hybrid.bow.exorcism-lead.g08 |
| T1-BW-M01 | Uncommon | Hazel Bow | weapon.hybrid.bow.balanced.g01 |
| T1-BW-M02 | Rare | Spindle | weapon.hybrid.bow.balanced.g02 |
| T1-BW-M03 | Superior | Tern | weapon.hybrid.bow.balanced.g03 |
| T1-BW-M04 | Unique | Parquet | weapon.hybrid.bow.balanced.g04 |
| T1-BW-M05 | Ethereal | Cameo | weapon.hybrid.bow.balanced.g05 |
| T1-BW-M06 | Mythical | Cabinetmaker | weapon.hybrid.bow.balanced.g06 |
| T1-BW-M07 | Legendary | The Pilgrim | weapon.hybrid.bow.balanced.g07 |
| T1-BW-M08 | Deity | The Fellowship | weapon.hybrid.bow.balanced.g08 |

## Accessories

| ID | Approved name | Ability / function | Signature ingredient (N29 label; historical if different) |
|---|---|---|---|
| EF-ACC-R-T1-01 | Ducat | Gold earned | Guild Bronze |
| EF-ACC-R-T1-02 | Honeycomb | Ordinary material quantity | Harvest Amber |
| EF-ACC-R-T1-03 | The Hallmark | General weapon EXP | Apprentice's Insignia |
| EF-ACC-R-T1-04 | Red Jasper | General offense | Crimson Jasper |
| EF-ACC-R-T1-05 | The Hearth | Between-encounter recovery | Warmstone |
| EF-ACC-R-T1-06 | The Nightjar | Offline capacity | Dark Quartz (historical Dusk Quartz) |
| EF-ACC-A-T1-01 | The Lodestone | Quiet Ward — Magical resistance | Greenstone Pebble (historical Warding Pebble) |
| EF-ACC-A-T1-02 | The Lion's Share | Steadfast Heart — Maximum health | Heraldic Bronze |
| EF-ACC-A-T1-03 | The Silver Barb | Keen Instinct — Critical frequency | Needle Crystal |
| EF-ACC-C-T1-01 | The Long Road | Road Without End — Offline duration | Trailcloth |
| EF-ACC-C-T1-02 | Coppice | Familiar Ground — Cleared-floor farming consistency | Bramblefiber |
| EF-ACC-C-T1-03 | The Journeyman's Colours | Forged Through Practice — Armor EXP | Forge Cloth (historical Anvilwoven Cloth) |
| EF-ACC-T-T1-01 | The Pendulum | Steady Invocation — Chance-based ability reliability | Knotted Wood (historical Knotted Runewood) |
| EF-ACC-T-T1-02 | Tinderbox | First Spark — Opening attack | Spark Flint |
| EF-ACC-T-T1-03 | Trefoil | Common Ground — Weaker discipline contributions | Trifold Mineral |
| EF-ACC-B-T1-01 | Touchmark | Careful Craft — Ordinary refinement material conservation | Stamped Copper |
| EF-ACC-B-T1-02 | Acorn | First Growth — Early donor development | Sprouting Seed (historical Germinal Seed) |
| EF-ACC-B-T1-03 | Silver Thimble | Delicate Work — Accessory refinement | Filigree Wire |

## Armor sets and grade names

| Set | Class | Grade names (Common → Deity) |
|---|---|---|
| The Drover | light | The Drover; Field; Pathfinder; Fellwalker; Hawthorn; Gossamer; The Green Road; The Longstride; The Crossroads |
| The Kilnman | light | Kilnman; Stoker; Firebrick; Bellows; Terracotta; Porcelain Glaze; The Pottery; The Kilnmaster; Giltware |
| Silverstitch | light | Silverstitch; Hemstitch; Samite; Damask; Needlelace; Mooncloth; The Tapestry; The Silversmith’s Thread; The Great Loom |
| Ironwood | medium | Ironwood; Sapwood; Joinery; Mortise; Burr Oak; Whitewood; The Coppicer; The Joiner; The Old Oak |
| Freeguard | medium | Freeguard; Watchman; Pikeman; Garrison; The Contract; Pale Steel; The Company; The Captain; The Free Company |
| The Saltmarsh | medium | Saltmarsh; Reedbed; Mudflat; Shingle; Verdigris; Sea Glass; The Tidemark; The Harbour; The Breakwater Road |
| Deepdelver | heavy | Deepdelver; Pithead; Bedrock; The Shaft; Orebody; Quartz Seam; The Quarryman; The Deep Works; The Foundation |
| The Riveter | heavy | Riveter; Rivethead; Fishplate; The Jig; The Press; White Iron; The Assembly; The Patternmaker; The Master Riveter |
| Bloodstone | heavy | Bloodstone; Redoubt; Hematite; Claret; Garnet; Red Lacquer; The Standard; The Marshal; The Red Keep |

See CATALOG.json for 405 grade/slot rows and original saved briefs. ARMOR_SOURCE.md preserves the exact earlier batch text, including its pre-approval wording (superseded by the user’s later acceptance).

## High-thinking follow-up

- Recover exact missing original chat text before calling the description register complete. Do not substitute older weapon descriptions or generate new prose without review.
- Audit collisions across Tier I–IV, names and consistency; confirm grade/slot and runtime-ID mappings before applying them.
- Preserve all old save and catalog identifiers. No production release attempted; no gameplay tests required for this documentation-only checkpoint.
- Structural checks passed: 150 unique weapon design and catalog IDs; 18 accessories and 18 signature ingredient mappings; 405 unique base-piece/grade combinations and 9 sets; valid JSON.
