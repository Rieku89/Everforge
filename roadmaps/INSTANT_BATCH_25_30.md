# Instant I25–I30 — asset readiness baseline
2026-12-30. No new artwork or runtime changes. Source: START_HERE.md, releases/v0.4.4/CHECKPOINT.md, design/v0.4.4a/weapon_catalog.json (3a231add1d054df2b36ddad4f454de3b44135967), design/v0.4.5/bestiary/bestiary.json (0e46c0d71276dd85062e00bdcdf348a0288f9bd0).
## I25 Weapon inventory
75 concept nodes across nine boards; 39 current-grade standalone images recorded in staged v0.4.4, 36 future-grade concepts only. PNG masters ZIP recorded. Browser visual verification pending; no promotion. Individual image bytes not reverified here.
## I26 Monster inventory
- enemy.slime: Slime — first-board-concept
- enemy.rat: Rat — first-board-concept
- enemy.spider: Spider — first-board-concept
- enemy.wolf: Wolf — first-board-concept
- enemy.goblin: Goblin — first-board-concept
- enemy.crawler: Crawler — first-board-concept
- enemy.spirit: Spirit — first-board-concept
- enemy.treant: Treant — first-board-concept
- enemy.mine-rat: Mine Rat — concept-pending
- enemy.iron-golem: Iron Golem — concept-pending
- enemy.crystal-wisp: Crystal Wisp — concept-pending
- enemy.cave-bat: Cave Bat — concept-pending
- enemy.ash-hound: Ash Hound — concept-pending
- enemy.cinder-golem: Cinder Golem — concept-pending
- enemy.ember-shade: Ember Shade — concept-pending
- enemy.frost-wolf: Frost Wolf — concept-pending
- enemy.glacier-sentinel: Glacier Sentinel — concept-pending
- enemy.rime-wraith: Rime Wraith — concept-pending
- enemy.citadel-stalker: Citadel Stalker — concept-pending
- enemy.obsidian-knight: Obsidian Knight — concept-pending
- enemy.void-herald: Void Herald — concept-pending
- enemy.glass-jackal: Glass Jackal — concept-pending
- enemy.prism-colossus: Prism Colossus — concept-pending
- enemy.mirage-specter: Mirage Specter — concept-pending
- enemy.tempest-drake: Tempest Drake — concept-pending
- enemy.thunder-construct: Thunder Construct — concept-pending
- enemy.storm-oracle: Storm Oracle — concept-pending
- enemy.mire-chimera: Mire Chimera — concept-pending
- enemy.bog-behemoth: Bog Behemoth — concept-pending
- enemy.dusk-revenant: Dusk Revenant — concept-pending
- enemy.astral-hound: Astral Hound — concept-pending
- enemy.starforged-juggernaut: Starforged Juggernaut — concept-pending
- enemy.nebula-seraph: Nebula Seraph — concept-pending
- enemy.rift-ravager: Rift Ravager — concept-pending
- enemy.null-titan: Null Titan — concept-pending
- enemy.void-cantor: Void Cantor — concept-pending
- boss.floor-010: Thornback Behemoth — first-board-concept
- boss.floor-020: Heartwood Guardian — first-board-concept
- boss.floor-030: Ironroot Sentinel — concept-pending
- boss.floor-040: Crystal Colossus — concept-pending
- boss.floor-050: Ashen Ravager — concept-pending
- boss.floor-060: Cinder Tyrant — concept-pending
- boss.floor-070: Glacier Sentinel Prime — concept-pending
- boss.floor-080: Frostveil Sovereign — concept-pending
- boss.floor-090: Obsidian Warden — concept-pending
- boss.floor-100: Hollow Monarch — concept-pending
- boss.floor-110: Prism Maw — concept-pending
- boss.floor-120: Mirror Sovereign — concept-pending
- boss.floor-130: Thunder Crown — concept-pending
- boss.floor-140: Eye of the Tempest — concept-pending
- boss.floor-150: Mireheart — concept-pending
- boss.floor-160: Dusk Regent — concept-pending
- boss.floor-170: Starforged Tyrant — concept-pending
- boss.floor-180: Celestial Warden — concept-pending
- boss.floor-190: Rift Leviathan — concept-pending
- boss.floor-200: The Fractured Crown — concept-pending
## I27 Missing assets
Baseline only: 36 future weapon standalone images; 46 enemy concepts pending and 56 standalone enemy exports not verified; biome backgrounds, animation and audio inventory unknown. Do not assume missing from the wider project. Recover December 30 expanded assets in H00 before commissioning replacements.
## I28 Naming
Retain existing weapon.<family>.<identity>.gNN, enemy.<slug>, boss.floor-NNN identifiers. Never derive IDs from display names. Proposed future suffixes for animation/action/frame and audio event IDs must be separate from save IDs; finalize after H28. Manifest should record source, version, dimensions, alpha, format, hash and status. Preserve original PNG masters; optimize runtime copies separately.
## I29 Animation requirements (proposed)
Start after H28. Event-driven presentation only: idle, attack, hit, defeat, evolution and optional boss telegraph where supported by gameplay. No animation-dependent reward or timing logic. Reduced-motion and static fallback; mobile performance and background/resume tests; avoid per-frame save writes. Reuse body-type rigs where appropriate, preserve distinct silhouettes. Exact frame counts and formats deferred.
## I30 Audio requirements (proposed)
After H28: inventory combat hits, reward, evolution, boss, UI and biome music cues. Separate music/SFX controls and mute; no autoplay before user interaction; pause/background behavior, seamless loops where appropriate, mobile latency and performance checks. Original or appropriately licensed assets, provenance manifest. No audio generated or existing audio verified.
## Checkpoint
I01–I30 addressed, not all completed. H00 next mandatory high task. I02–I16 require recovery/reconciliation of December 30 decisions; I17–I24 plans unexecuted; I25–I30 baseline/requirements only. No production changes.