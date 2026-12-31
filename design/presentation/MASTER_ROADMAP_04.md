# Master release roadmap — proposal
Based on main START_HERE.md, ROADMAP.md and SYSTEM_DEPENDENCIES_03.md. Does not supersede main roadmap or approve implementation.
| Release | Scope | Exit gate |
|---|---|---|
|0.4.3|Documented production Forge Analytics|Existing baseline|
|0.4.4|Weapon Atelier candidate|Correct update detection, rerun regression, authenticated browser/mobile smoke, save compatibility|
|0.4.4.1 (working label)|Forge Integrity|Storage failure injection, rollback, duplicate action and backup tests|
|0.4.5|Bestiary Foundation|Stable IDs, asset registry, combat event interface, Verdant artwork pilot; timing parity|
|0.4.6|Living Combat|Six creatures, player rig, three weapon families, mobile HUD and cosmetic movement; simulation parity|
|0.4.7|Elemental Resonance|Effects and audio pilot, confirmed event mapping, accessibility and mobile performance|
|0.4.8|Living Worlds|Layered environments, boss entrances, progressive biome rollout|
|0.4.9|Adventurer's Journey|Safe progression celebrations, equipment UI, remaining existing creature presentation|
|0.5.0 (provisional)|Expanded Bestiary|73 proposed regular creatures only after ID/affinity recovery, spawn and balance approval; staged rollout|
Adaptive farming is an independent gameplay workstream after integrity, event and HUD gates; prioritize before broad cosmetic rollout when ready. Economy review using actual player samples before expansion balance. Future tiers, hybrid weapons, pets, accessory expansion require separate approved formulas and migration tests; no assigned release number.
Use existing three-part version plus revision convention if required; 0.4.4.1 is a planning label, not valid current update parser input. Final numbering requires approval. No dates or production changes. Every release requires source, design, balance, changelog, testing, checkpoint, backward-compatible saves and permanent URL. Outstanding candidate defect, forge persistence risk, missing individual asset specifications and physical Safari tests remain. Next: Verdant pilot asset readiness checklist in Instant; reserve implementation for High.