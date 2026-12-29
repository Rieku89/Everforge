# Everforge bestiary art — concept phase
Source: verified v0.4.3 runtime (unchanged enemy definitions in v0.4.4 candidate). All 56 actual enemies are mapped in bestiary.json: 36 normal, 10 miniboss floor landmarks (10, 30, ... 190), 10 major floor landmarks (20, 40, ... 200). Mini/major are presentation tiers, not new gameplay flags.
## Art direction
Original Modern Adventure Fantasy; painterly stylized 3D forms with material texture, readable silhouettes and a dark teal display stage. Creature artwork visually communicates the existing class: organic Beast, heavy armored Smash, translucent or magical Exorcism; mixed bosses combine relevant signatures. Do not change combat affinities or infer additional mechanics from art. Distinct silhouettes, 3/4 view, generous margins. Normal monsters read at small sizes; minibosses get larger silhouette/complexity; bosses a distinctive centerpiece, larger presence in combat and recognizable archetype.
## Verdant Hollow first board
Five columns, two rows, read left to right. Row 1: Slime (icy aqua gel with crystal), Rat (scruffy), Spider (purple patterned carapace), Wolf (mossy mane), Goblin (leather and club). Row 2: Crawler (stone armor and foreclaws), Spirit (lavender ribbons), Treant (mobile leafy bark), Thornback Behemoth (thorn-plated boar, floor 10), Heartwood Guardian (amber heart in antlered bark guardian, floor 20).
Board is concept review, not deployable sprites. Individual transparent 256–512px WEBP exports to follow review; stable IDs never tied to localized display names. First board is original, with no external game art.
## Additional biome direction (proposed)
- Ironroot Mines: minerals, rust, oxidized steel, quartz, subterranean shadows.
- Ashen Barrens: charred surfaces, hot interiors, drifting ash and burnt orange.
- Frostveil Ruins: carved ice, desaturated blue, ancient iron and frosted magic.
- Hollow Citadel: obsidian, torn banners, citadel architecture, shadow.
- Glasswaste: glimmering angular transparency, refracted silhouettes, sandy cyan.
- Stormvault: segmented storm metal, dynamic arcs, midnight blue and electric gold.
- Umbral Fens: swamp moss, bioluminescent spores, damp organic forms, dusk violet.
- Astral Foundry: engineered star alloys, luminous galaxies, articulated celestial constructs.
- Shattered Expanse: fractured geometry, impossible void forms, contrasting pearl and black.
## UI plan
Combat portrait plus bestiary card thumbnails; no gameplay changes. Fallback existing enemy icon/text if missing; retain all bestiary counters and names. Mobile layout smoke, save migration and existing combat regression before production. 46 further concepts remain. No new enemies, stats, drops, floors or simulation changes; source formulas remain in v0.4.3 BALANCE.md.
