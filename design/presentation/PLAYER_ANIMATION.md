# Player animation architecture — preliminary design
All five phases drafted; no runtime implementation, balance or save changes. START_HERE main verified; production documented v0.4.3, candidate v0.4.4 browser verification pending.

## 1 Foundation
Modular body, head, torso, arms, legs, equipment and effects. PLA-001 neutral idle 3–5s; 002 combat idle 2–3s; 003 walk .8s; 004 run .5s; 005 enter stance .3s; 006 neutral .4s; 007 draw .5s; 008 stow .5s; 009 victory 1.5s; 010 defeat 1.2s; 011 recovery .8s; 012 inspection 2s. Walking/running cosmetic or reserved. Sword precise, hammer grounded, bracelet fluid. Future lance, axe, daggers, greatsword, scythe, bow, staff, gauntlets, chain weapon experimental.

## 2 Attacks
Four stages windup/execution/impact/recovery; ratios sword 20/35/15/30, hammer 40/20/15/25, bracelet 35/15/20/30. Cosmetic only; impact follows confirmed outcome.
SWD-001–008 horizontal, diagonal, vertical, thrust, reverse, rapid combination, heavy slash, magical release.
HMR-001–008 overhead, sweep, rising, short, ground slam, repeated, charged, magical impact.
BRC-001–008 pulse, projectile, sweeping, radial, sustained, rapid, charged, signature.
Pilot first and fourth sword, first and second hammer, first and second bracelet. Discipline flourishes only where supported by data. No new abilities.

## 3 Reactions
DMG-001–006 light 120ms, normal 200, heavy 350, critical 450, repeated 150, magic 250. Thresholds unverified.
DEF-P01–06 block, dodge, resistance, barrier, absorption, reflection. Only enable confirmed mechanics.
SUP-001–008 heal, regeneration, resource restoration, offense, defense, speed, cleanse, passive activation. Reserved status templates burn, freeze, poison, stun, weakening, slow, curse, bleed.
Priority defeat, recovery, attack, defense, damage, support, equipment, idle. Blend compatible layers; no simulation delays. Defeat 1.2s cosmetic, recovery reused. Pilot normal/critical damage, resistance, healing, defeat, recovery conditional on runtime support.
64 templates total: 12 foundation + 24 attacks + 12 reactions + 16 support/status, not independent asset count.

## 4 Equipment
ANC-001–012 primary hand, secondary hand, wrist, finger, neck, torso, shoulders, waist, legs, feet, head, back. Anchors not slots. Sword blade/guard/grip/pommel; hammer head/collar/shaft/grip; bracelet core/setting/band/effect. Grip pivot, secondary anchor, effect origin, impact reference, scale, layer rules, stable equipment ID, art version, fallback. Back-to-front shadow, rear gear, body, armor, foreground weapon, accessories, effects; pose-specific occlusion.
Foundation/evolved/advanced/signature art stages not game grades. Higher tiers separate visual families; absorption inscription proposed only, no formula approval. Light/medium/heavy armor visual archetypes subject to source reconciliation. Ring/necklace details primarily inspection; confirmed activation effects. Switch only after successful transaction; generic fallback. Pilot 1 rig, 9 weapon appearances, 3 armor archetypes, ring and necklace =15 conceptual groups.

## 5 Scheduling
Gameplay engine authoritative; confirmed events drive presentation. Static/low/standard/enhanced targets 0/15/30/60 fps; particle budgets 0/12/40/100 and ambient layers 0/1/3/5 illustrative. Attack interval >=800ms full, 400–799 compressed, 200–399 rapid, <200 aggregated. Never discard simulation events. Prioritize controls, health/outcomes, attack poses, boss/equipment effects, secondary movement, environment, decorative effects. Optional adaptive quality: 5s slowdown, 30s recovery proposed. Bounded cache, load current assets, prefetch upcoming boss, defer unvisited areas. Hidden/offline no rendering or audio backlog; reconstruct current state. Respect reduced motion, disable shake/flashes, compact celebrations, high contrast, static mode. User-adjustable settings.
Pilot Verdant: Slime, Wolf, Spider, Goblin, Spirit, Heartwood Guardian; five environments; menu/exploration/boss music; essential SFX. Stage implementation incrementally, not all assets at once.
Verification gates: save parity, deterministic combat parity, correct gear, bounded queues, responsive inventory, portrait/landscape, Home Screen, screen lock, offline parity, fallbacks, accessibility, memory, audiovisual sync, reward timing, permanent URL. All untested. No deployment.

## Next
Mobile combat interface design, then source audit and pilot. No new mechanics, slots, art or code approved by this document. This is a condensed archive, not verbatim conversation or final specification.
