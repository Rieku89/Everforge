# Everforge 0.5.0-alpha.11 — acquisition and collection playtest

Parent: verified alpha.10, schema 30017. This batch implements the historical Tier I armor acquisition classes and a permanent equipment discovery ledger. All original identity/classification, stats, lore, evolution, slot unlocks, and prior systems remain intact. Existing merchant purchase at 100g remains as an explicit temporary fallback for crafted/damaged gear. No art work or final game balance.

## Gameplay
- Merchant > Tier I armor: 17 intact, 25 crafted, 3 damaged Common pieces across nine sets (45 base pieces). Recipes consume existing resources, require existing slot gates and paused combat.
- Damaged Silverstitch Coat, Bloodstone Breastplate and Deepdelver Legguards: actual F10 clear unlocks shared recovery credits from qualifying ordinary kills on already-cleared Realm I farm floors, including offline. Recover the chosen piece and restore it once with a recipe. Pending objects are separate from inventory, not trainable/equippable, and not counted as discoveries. There is no durability. Repeated recovery possible; only one pending per design.
- Journal > Collection: 150 named Tier I weapons, 405 named armor forms (45 x 9), 90 accessory forms (18 x 5), 15 guardian-exclusive designs, 117 released Tier II weapon forms (locked until 1,000 actual Realm I clears). Total 777; 660 within Realm I. Named forms only; excludes pilots, generic equipment, legacy ring, unavailable grades and concept/visual assets. Existing currently held forms credited without fabricating prior consumed history. Permanent discoveries survive disposal; duplicates are not discoveries. One-time gold/resource milestones, no passive combat bonuses.
- Historic independent Tier II affinity/dust development track explicitly deferred until Realm II design, not added to the current inheritance/refinement system.

## Source and reproduction
Parent index Git blob e2cc7b0eec7654e0234bb19a7035647a933a526f. Run python3 build.py from checkout containing sibling prestige-legacy-playtest; generator embeds collection.cjs and UI in index.html. The seven static deployment files are pinned by DEPLOYMENT_SHA256SUMS.txt. Re-run tests per TESTS.md. See BALANCE.md, SAVE_SCHEMA.md, SOURCE_AUDIT.md, CHANGELOG.md and DEPLOYMENT.md.
