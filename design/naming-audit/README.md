# Everforge naming audit — decision checkpoint, 2026-12-31
Design review only. Latest verified pre-audit branch head a793dd185f3351126e6170da66ad050f27d46f64. Runtime still 06B.2 gloves, 06B.3 boots next technical task; production v0.4.3 unchanged. Art concept batches on hold for naming decisions. No names or IDs changed in source catalogs. 

## Scope and results
913 review rows, not all unique playable objects: 785 in the five priority groups including sets + pieces separately, remaining rows related historical labels, components, costumes, ingredients and held concept. 510 draft label variations (includes optional style alternatives, set-piece propagation and stored/display differences). 23 review labels hit explicit blacklist and 25 rows hit it when saved/catalog aliases are included. 0 exact normalized collisions across primary draft proposals excluding legacy generated aliases and held creature; semantic/linguistic checks still required. 48 of 249 current monster labels start with The; 16 proposed. Article itself is not prohibited; major bosses and deliberate names are exceptions. 

| Category | Rows | Proposed different review label | Optional retain alternatives | Blacklist incl. aliases |
|---|---:|---:|---:|---:|
| Monster | 249 | 109 | 17 | 3 |
| Held monster | 1 | 0 | 1 | 0 |
| Weapon | 300 | 196 | 11 | 16 |
| Armor set | 27 | 19 | 1 | 0 |
| Armor piece | 135 | 65 | 5 | 0 |
| Accessory | 54 | 31 | 2 | 2 |
| Signature ingredient | 54 | 30 | 0 | 1 |
| Cosmetic | 38 | 25 | 1 | 0 |
| Weapon component | 12 | 11 | 0 | 3 |
| Legacy armor label | 16 | 14 | 0 | 0 |
| Legacy accessory label | 7 | 3 | 0 | 0 |
| Biome | 20 | 7 | 10 | 0 |

## Review files
- [Monster names and art impact](MONSTERS.md)
- [Weapon names, legacy aliases and art impact](WEAPONS.md)
- [Armor, accessories and related labels](EQUIPMENT.md)
- [Biome names and additional terminology](BIOMES_AND_TERMS.md)

## Naming style, provisional for owner decision
1. Confirmed blacklist: resonance/resonant, echo derivatives, ward/warden/warding, ether/aether/ethereal. Detect compounds too. Mechanical internal identifiers are immutable until compatibility is proven; propose display aliases only. Ward as a string in save schema remains unchanged.
2. Watchlist: liminal, concord/concordant, meridian, covenant, sovereign, aegis, celestial, astral, abyssal, primordial, eternal, paradox, void, hollow, veil, soul, rift, shard, keeper, guardian, sentinel, bastion, behemoth, monarch, regent, ravager, nebula, eclipse, vigil, reliquary, canticle, everlasting, harmonic, reverie, firmament, sundering, dominion, regalia, raiment. Context-dependent real terms can be exceptions. Ordinary regional words (iron, stone, silk, salt, frost, glass) do not become banned just because repeated. Set prefixes repeated across members are intentional.
3. Flag repeating constructions: The Last/First/Final/Empty/Un___, abstract of-title, possessive Oath/Covenant/Verdict, suffixes -bound/-woven/-born/-heart/-weaver/-keeper/-breaker/-piercer, repeated grade label Greater + previous name. Favor specific anatomical detail, craft, place, trade and personal nickname. Don't make every rare item a cosmic prophecy. Reserve major titles for major bosses. Don't convert every noun into a compound string. Avoid replacing one favored token with another repeated preferred token. Use a hand-edited name registry and review cadence.
4. Word stems found by simple substring counts in current nonlegacy review labels, including set members; not independent names or exact word frequency. Editorial review needed when roots are ordinary words or intentionally set-specific.

| Stem | Current review labels containing stem |
|---|---:|
| veil | 22 |
| bound | 21 |
| iron | 17 |
| heart | 15 |
| sovereign | 13 |
| echo | 12 |
| ash | 12 |
| glass | 12 |
| meridian | 11 |
| hollow | 10 |
| bastion | 10 |
| fang | 10 |
| root | 10 |
| celestial | 9 |
| forge | 9 |
| weaver | 9 |
| pilgrim | 9 |
| born | 9 |
| thorn | 8 |
| wild | 8 |

## Owner decision workflow
Accept/retain/revise each name; then separate sprite decision: keep existing art, minor edit, redesign, or no sprite exists. An alternate that changes biology/material/construction (Ironfin ray vs shark, Frosttusk, alternate weapon draft construction) must get explicit visual review. Preserve exact earlier masters. No mass rename or use of new names to look up saved items. Keep stable IDs and old aliases for old saves and collection history. Require collision scan, source mapping, save compatibility and UI/mobile checks before runtime implementation. No gameplay tests run for this audit. This audit is comprehensive for named records in the enumerated catalogs; original draft assets, unrecovered species/families and later terminology require reconciliation. No new balance math. No release.

## Owner decisions after initial audit
- [N02 monster names — 16 accepted including Witchthorn Charger; description-first rule and additional -back naming guardrail](N02_DECISIONS.md). Initial proposal tables are preserved as historical review baselines; this decision overlay supersedes them for accepted labels only. No runtime or asset changes.

- [N03 monster names — 17 accepted, description-led alternatives](N03_DECISIONS.md). Original artwork and runtime names/IDs remain unchanged.

- [N04 monster names — 18 accepted; Ironfin anatomy and two conflicting boss concepts held separately](N04_DECISIONS.md). No changes to gameplay or art.

- [N05 monster names — 20 accepted decisions (19 renames and one retain), superseding the initial N01 suggestions for these entries](N05_DECISIONS.md). Cumulative 71 decisions across N02–N05.
- [Sprite review backlog](SPRITE_REVIEW_BACKLOG.md) — owner-directed deferred visual checks; no sprite edits until naming audit is complete.

- [N06 Realm III monster names — 14 renames and 10 retains](N06_DECISIONS.md). Cumulative 95 decisions across N02–N06; visual checks deferred, no runtime changes.

- [N07 final Realm III names — 10 renames and 14 retains](N07_DECISIONS.md). Cumulative 119 decisions across N02–N07; Realm III review complete, no runtime changes.

- [N08 Realm IV names — 12 renames and 12 retains](N08_DECISIONS.md). Cumulative 143 decisions across N02–N08; art checks deferred, no runtime changes.

- [N09 final Realm IV names — 18 renames and 18 retains](N09_DECISIONS.md). Cumulative 179 decisions across N02–N09; main monster review complete through floor 400, held identities unresolved. Next: biome names before equipment.

- [N10 biome names — seven renames and 13 retains](N10_DECISIONS.md). 199 combined recorded decisions; all 20 primary biomes reviewed, environmental subareas separate. Next: weapon audit.

- [N11 Tier I swords — 18 renames and seven retains](N11_DECISIONS.md). 25/300 weapon slots reviewed; 224 combined decisions. Stored Greater aliases unchanged. Next: Tier I hammers.

- [N12 Tier I hammers — 19 renames and six retains](N12_DECISIONS.md). 50/300 weapon slots reviewed; 249 combined decisions. Next: Tier I bracelets.

- [N13 Tier I bracelets — 21 renames and four retains](N13_DECISIONS.md). 75/300 weapon slots reviewed; 274 combined decisions. Tier I naming complete; Tier II next.

- [N14 Tier II swords — 13 renames and 12 retains](N14_DECISIONS.md). 100/300 weapon slots reviewed; 299 combined decisions. Candidate construction and later drafts separate. Next: Tier II hammers.

- [N15 Tier II hammers — 14 renames and 11 retains](N15_DECISIONS.md). 125/300 weapon slots reviewed; 324 combined decisions. Candidate construction and later draft alternatives distinct. Next: Tier II bracelets.

- [N16 Tier II bracelets — 18 renames and seven retains](N16_DECISIONS.md). 150/300 weapon slots reviewed; 349 combined decisions. Original-family Tier I–II naming complete. Next: hybrid families.

- [N17 Tier I Lances — 21 renames and four retains](N17_DECISIONS.md). 175/300 weapon slots reviewed; 374 combined decisions. Hybrid branch weights preserved. Next: Tier I Scythes.

- [N18 Tier I Scythes — 21 renames and four retains](N18_DECISIONS.md). 200/300 weapon slots reviewed; 399 combined decisions. Hybrid weights unchanged. Next: Tier I Bows.

- [N19 Tier I Bows — 20 renames and five retains](N19_DECISIONS.md). 225/300 weapon slots reviewed; 424 combined decisions. All Tier I and original-family Tier II names reviewed. Next: Tier II hybrid weapons.

- [N20 Tier II Lances — 22 renames and three retains](N20_DECISIONS.md). 250/300 weapon slots reviewed; 449 combined decisions. Future-only draft labels, not runtime activation. Next: Tier II Scythes.

- [N21 Tier II Scythes — 19 renames and six retains](N21_DECISIONS.md). 275/300 weapon slots reviewed; 474 combined decisions. Future-only labels, no activation. Next: Tier II Bows.

- [N22 Tier II Bows — 18 renames and seven retains](N22_DECISIONS.md). All 300/300 weapon slots reviewed; 499 combined decisions. Future-only labels; no activation. Next: Tier I armor sets and pieces.

- [N23 Tier I armor — nine sets and 45 pieces](N23_DECISIONS.md). Five set and 15 piece renames; four set and 30 piece retains; 553 combined decisions. 9/27 sets, 45/135 pieces reviewed. Approved display aliases only; existing pilot labels/IDs and saves intact. Next: Tier II armor.

- [N24 Tier II armor — nine sets and 45 pieces](N24_DECISIONS.md). Eight set and 25 piece renames; one set and 20 piece retains; 607 combined decisions. 18/27 sets, 90/135 pieces reviewed. Future design labels only; historical aliases intact. Next: Tier III armor.

- [N25 Tier III armor — nine sets and 45 pieces](N25_DECISIONS.md). Seven set and 20 piece renames; two set and 25 piece retains; 661 combined decisions. All 27/27 sets and 135/135 pieces reviewed. Future design labels; legacy and synergy terminology deferred. Next: Tier I accessories.

- [N26 Tier I accessories — 10 renames and eight retains](N26_DECISIONS.md). 18/54 accessories reviewed; 679 combined decisions. Future design labels, preserved signature ingredients and IDs. Next: Tier II accessories.

- [N27 Tier II accessories — 10 renames and eight retains](N27_DECISIONS.md). 36/54 accessories reviewed; 697 combined decisions. Future design labels, preserved signature ingredients and IDs. Next: Tier III accessories.

- [N28 Tier III accessories — 16 renames and two retains](N28_DECISIONS.md). All 54/54 accessories and all 516 primary equipment entries reviewed; 715 combined decisions. No source IDs or activation changed. Next: N29 signature ingredients and Tier II components in a larger batch.

- [N29 signature ingredients and Tier II weapon components — 41 renames and 25 retains](N29_DECISIONS.md). All 54 ingredients and 12 components approved; 781 combined decisions. Display labels only, fixed IDs, source/acquisition and recipes retained; existing development components not migrated. [Original proposal](N29_PROPOSALS.md) retained as history. Next: N30 cosmetics and legacy equipment labels.

- [2027-01-01 Tier I redesign naming decisions](../reconstruction/2027-01-01/tier-i/NAMING_DECISIONS.md) — 12 approved display-design corrections to the newer Tier I overlay. Preliminary scan now has no blacklist/watchlist/cross-identity duplicate hits in the new Tier I labels. This supersedes those specific new-design labels, not historical audit records or runtime IDs. Comprehensive audit remains pending.
