# Historical recovery snapshot (not new approvals)

Text recovered from Everforge_Design_Checkpoint_2026-12-31.md, current Library version 1 at time of recovery. It preserves earlier unverified labels and proposals; consult RESTART_HERE.md and repository source for status and latest accepted display aliases. This is a text snapshot, not byte-for-byte source-file archive.

---

# Everforge design checkpoint — 2026-12-31
Status: descriptive design recovery, not a software release. This supplement does not replace the authoritative START_HERE or verified production source. The attached v0.2.1 archive is historical only; do not deploy it. No code, saves, production URL or deployment changed. Latest production version and repository remain unverified.

Read files 01–06 for the recovered design specifications and 07 for the audit plan. These are condensed reconstructions from the available conversation and project context, not verbatim transcripts or a complete recovery of all prior chats. Section names, arena names, visual/audio specifications, interfaces and numerical examples are proposals unless independently confirmed. Preserve all existing approved decisions and reconcile conflicts before implementation. Do not infer approval from inclusion here.

Priority: functional gameplay, mobile usability, balance, save integrity; final sprites/audio last. User intends to re-upload this checkpoint to Project Sources. Keep the existing historical archive separately. No release gates have been passed by this package.


---

# World and environment registry

Working roster, not independently verified. 4 realms × 5 biomes × 200 floors; outer/inner 100 floors each. Higher milestone replaces lower: miniboss 10, elite 50, major 100, biome guardian 200, realm guardian 1000. Permanent portals, targeted farming, optional prestige, no mandatory reset.

Six layers per composition: sky/ceiling; distant scenery; main environment; combat ground; foreground; atmosphere. Each semicolon-separated entry below follows that order. Proposed 2560×1440 master, fixed slightly elevated side view, mobile safe crop, stationary combat baseline, transparent layers as appropriate, no baked characters/UI.

## Realm 1 — Verdant Hollow (1–200)

Craftsmanship: Bentwood.

### Sunlit Threshold (1–100)

warm open broadleaf woodland; distant trees; bentwood fences, markers, ferns; dry trail; foreground foliage; pollen and sunlight

### Forgotten Grove (101–200)

enclosed ancient canopy; giant trees; roots and sanctuaries; mossy stone clearing; root/fern foreground; subtle motes

## Realm 1 — Ironroot Mines (201–400)

Craftsmanship: unverified.

### Abandoned Workings (201–300)

mine ceiling; narrow tunnels; timber supports, ore veins, rails and carts; gravel floor; tools; dust and drips

### Deep Excavations (301–400)

immense cavern; terraces and bridges; lifting wheels, quartz and water; reinforced stone platform; machinery; reflected light

## Realm 1 — Ashen Barrens (401–600)

Craftsmanship: unverified.

### Cinder Flats (401–500)

ash-filtered sky; distant volcanoes; basalt and abandoned settlements; compacted ash road; hardy plants; ash and heat haze

### The Furnace Basin (501–600)

caldera sky; volcanic walls; geothermal furnaces, ceramic conduits and crucibles; heat-resistant platform; stone fixtures; steam and embers

## Realm 1 — Frostveil Ruins (601–800)

Craftsmanship: unverified.

### Snowbound Crossing (601–700)

winter sky; mountain valley; steep roofs, frozen streams and bridges; snowy road; evergreens; snowfall

### The Buried Halls (701–800)

glacial ceiling; monumental halls; preserved pillars and translucent ice; ceremonial stone; ice-covered masonry; frost and refracted light

## Realm 1 — Hollow Citadel (801–1000)

Craftsmanship: unverified.

### The Silent Ward (801–900)

overcast sky; distant citadel; fortified city and market stalls; paved avenue; vegetation and shutters; wind and leaves

### The Vacant Keep (901–1000)

vaulted ceiling; ceremonial galleries; pillars, banners and empty pedestals; worn stone; damaged fixtures; dust and restrained wisps

## Realm 2 — Glasswaste (1001–1200)

Craftsmanship: unverified.

### The Glass Dunes (1001–1100)

desert sky; fused glass ridges; navigation markers and shelters; compacted sand/glass; hardy plants; sand and reflections

### The Fractured Basin (1101–1200)

open basin sky; towering curved glass sheets; settlement and optical panels; glass/stone courtyard; layered glass; refracted light

## Realm 2 — Stormvault (1201–1400)

Craftsmanship: unverified.

### Thunderhead Ridge (1201–1300)

storm sky; mountains and waterfalls; observation towers and conductors; stone pathway; wind-shaped plants; rain and distant lightning

### The Crownworks (1301–1400)

above-cloud sky; mountain summits; rings, towers and ceramic insulators; reinforced observation platform; mechanical fittings; cloud banks and localized arcs

## Realm 2 — Umbral Fens (1401–1600)

Craftsmanship: unverified.

### Reedwater Marsh (1401–1500)

humid sky; freshwater pools; raised fishing shelters and horizontal roots; raised timber/earth ground; reeds and boats; mist and insects

### The Drowned Quarter (1501–1600)

misty sky; flooded towers; sluices, bridges and aquatic roots; raised stone courtyard; floating leaves; bubbles and subtle bioluminescence

## Realm 2 — Astral Foundry (1601–1800)

Craftsmanship: unverified.

### Starwatch Terraces (1601–1700)

twilight sky; elevated terraces; domed stations and bronze instruments; pale stone terrace; sparse plants; stars and reflections

### The Celestial Crucible (1701–1800)

open roof; monumental foundry; lenses, mirrors, rings and refinement vessel; fitted stone/metal floor; instruments; slow rotation and steady light

## Realm 2 — Shattered Expanse (1801–2000)

Craftsmanship: unverified.

### The Broken Reach (1801–1900)

gray lavender sky; fractured plateaus; interrupted roads and isolated buildings; stable broken roadway; exposed roots; drifting fragments

### The Severed Lands (1901–2000)

deep atmospheric horizon; suspended landmasses; tilted towers and disconnected stairs; stable foundation; architectural fragments; slow debris and distortions

## Realm 3 — The Sunken Coast (2001–2200)

Craftsmanship: Keelwork.

### The Weathered Shore (2001–2100)

coastal sky; headlands and islands; stranded ships, fishing settlements and hull frames; harbor platform; seaweed and grasses; waves and spray

### The Lost Harbor (2101–2200)

stone vaults with sky openings; maritime gateways; dry docks, shipwrecks and lifting mechanisms; above-water platform; kelp and fittings; reflections and bubbles

## Realm 3 — The Hanging Gardens (2201–2400)

Craftsmanship: Trelliswork.

### The Garden Terraces (2201–2300)

temperate sky; cultivated mountainsides; orchards, pavilions and irrigation; sandstone promenade; planters; petals and water

### The Living Canopy (2301–2400)

living branch canopy; multilevel botanical galleries; interwoven supports and suspended planters; elevated courtyard; flowers and vines; filtered light and cascades

## Realm 3 — The Porcelain City (2401–2600)

Craftsmanship: Whiteware.

### The Painted Streets (2401–2500)

diffused sky; glazed rooflines; houses, markets and fountains; neutral ceramic/stone courtyard; vessels and planters; reflections and dust

### The Grand Atelier (2501–2600)

ornamental vaulted ceiling; exhibition galleries; sculptures, murals, kilns and unfinished frameworks; reinforced ceramic gallery; tools and panels; moving highlights

## Realm 3 — The Long Night (2601–2800)

Craftsmanship: Lamplighter.

### The Lantern Roads (2601–2700)

dark blue sky; hills and distant lit settlements; lantern roads and cultivation beds; illuminated stone road; pale grasses and lanterns; moths and gentle flicker

### The Great Lamphouse (2701–2800)

vaulted lighting complex; maintenance galleries; suspended lanterns and adjustable reflectors; fitted stone courtyard; spare housings; gradual light changes

## Realm 3 — The Inverted Sea (2801–3000)

Craftsmanship: Ballastwork.

### The Upturned Shore (2801–2900)

overhead ocean; rocky plains; anchoring towers, suspended docks and upward streams; reinforced promenade; cables and salt rocks; ascending droplets and fish

### The Anchorworks (2901–3000)

deep overhead water; towers reaching into ocean; counterweighted lifting systems; stable engineering platform; cable housings and weights; currents and slow machinery

## Realm 4 — Valley of Giants (3001–3200)

Craftsmanship: Greatbone.

### The Ancient Lowlands (3001–3100)

open sky; mountains and prehistoric grassland; giant skeletal remains and bone shelters; compacted earth/stone path; ferns; distant wildlife and dust

### The Great Ossuary (3101–3200)

sky framed by skeletal arches; burial terraces; carved bone columns and excavations; ceremonial stone platform; mineralized remains; sunlight and distant wildlife

## Realm 4 — Silken Quarter (3201–3400)

Craftsmanship: Loomwork.

### Weaver’s Ward (3201–3300)

warm sky; artisan district; textile workshops, awnings and dye basins; stone market floor; spools; moving fabric and fibers

### Grand Loom (3301–3400)

manufacturing hall; successive loom galleries; tensioned fibers and woven structures; reinforced stone/timber platform; tools and cables; slow loom movement

## Realm 4 — Salt Marches (3401–3600)

Craftsmanship: Saltcast.

### Rosewater Flats (3401–3500)

hazy sky; mineral wetlands; rose brine pools and harvesting settlements; compacted mineral road; salt-tolerant plants; ripples and haze

### Preserved Basin (3501–3600)

mineral overhangs; terraced deposits; preservation chambers and coated tools; stable stone platform; brine and preserved objects; drips and reflections

## Realm 4 — Living Vault (3601–3800)

Craftsmanship: Cultivated.

### Grown Enclosures (3601–3700)

organic canopy; protective shells; cultivation stations and maintenance organisms; hardened biological floor; symbiotic organisms; spores and membrane motion

### Growth Chambers (3701–3800)

translucent membranes; interconnected biological chambers; nutrient channels and observation stations; hardened platform; organic plates; slow nutrient flow

## Realm 4 — Cabinet of Worlds (3801–4000)

Craftsmanship: Casework.

### Exhibition Galleries (3801–3900)

tall gallery ceiling; successive display halls; specimen cases and research stations; fitted stone floor; frames and containers; dust and reflections

### Impossible Collection (3901–4000)

monumental framed ceiling; archival galleries; miniature ecosystems and observation structures; reinforced platform; adjustable frames; independent ecosystem motion

## Restrictions

Differentiate glass from ice and mineral crystals; Fens freshwater vs Sunken Coast tidal sea; Inverted Sea stable overhead ocean vs Shattered Expanse unstable geography; Hanging Gardens cultivated plants vs Living Vault biological architecture. Avoid modern machinery, excessive glow, palette swaps, clutter, disorienting effects, gore and premature explanations of the Fracture. Salt Marches replacement name Rose Salt Flats remains unverified.

## Production

40 primary compositions, 240 layer descriptions; 4 proposed dedicated realm arenas add 24 layers. Reusable animation families: water, ocean, vegetation, particles, haze, light, machinery, wildlife, debris, heat distortion. Battery saver/static, Standard/limited effects, Enhanced/full effects; identical gameplay outcomes. Test Verdant Hollow outer and inner first after gameplay stability.


---

# Arenas, scenery and audio
Proposed encounter counts across 4000 floors: 320 miniboss, 40 elite, 20 major, 16 biome guardian, 4 realm guardian. Reuse existing backgrounds for lesser encounters; enhance inner regions for biome guardians. Individual treatments for the 16 biome guardians remain unwritten.
## Dedicated arenas (six layers in order)
1000 Empty Throne: vaulted ceiling; ceremonial galleries; throne, banners, pedestals; stone floor and runner; pillar bases; dust and subtle traces. Arrival illumination. Hollow Monarch placement unverified.
2000 Broken Court: atmospheric horizon; suspended foundations; disconnected ceremonial architecture; stationary foundation; small fragments; drifting debris. Arrival alignment. Fractured Crown placement unverified.
3000 Balance Chamber: overhead ocean; anchoring towers; counterweights; stationary platform; cable housings; currents and ascending droplets. Weights settle on arrival. Guardian identity reserved.
4000 Central Collection: circular ceiling; archival galleries; framed ecosystems; reinforced observation platform; display frames; independent exhibit activity. Exhibits illuminate on arrival. Guardian identity reserved.
## Props and sound registry
Each row: biome | five props | outer ambience | inner ambience.
Verdant Hollow | bentwood fence, root arch, marker, shrine, fern | birds, leaves, wind | tree creaks, distant water
Ironroot Mines | cart, timber support, ore basket, lifting wheel, rail | drips, timber creaks | machinery, cavern water
Ashen Barrens | furnace, conduit, cistern, crucible, basalt shelter | dry wind, ash | furnace rumble, steam
Frostveil Ruins | frozen arch, pillar, shelter, ceremonial stone, bridge | cold wind, snow | ice creaks, muffled wind
Hollow Citadel | banner, pedestal, gate, pillar, stall | shutters, empty streets | hall echoes, banners
Glasswaste | glass ridge, optical panel, marker, shelter, arch | sand, wind | subtle glass tones
Stormvault | conductor, tower, ring, insulated support, shelter | gusts, thunder | rotating machinery, restrained electricity
Umbral Fens | fishing shelter, walkway, mooring post, sluice, roots | frogs, insects, water | drips, aquatic movement
Astral Foundry | ring, lens, measuring instrument, vessel, mirror | wind, mechanical tones | metallic instruments, refinement
Shattered Expanse | suspended masonry, stair, column, foundation, bridge | uneven wind, debris | atmospheric tones, stone movement
Sunken Coast | hull frame, crane, mooring fixture, dry-dock support, lighthouse | waves, seabirds | harbor echoes, tides
Hanging Gardens | trellis, planter, irrigation channel, pavilion, living arch | irrigation, insects | cascades, wood creaks
Porcelain City | glazed column, mural, vessel, workstation, fountain | wind, ceramic chimes | gallery reflections
Long Night | lantern, reflector, tower, panel, cultivation lamp | nocturnal insects | reflectors, illumination machinery
Inverted Sea | counterweight, anchor, dock, cable housing, vessel | overhead waves, cables | marine sounds, weights
Valley of Giants | rib arch, bone pillar, fossil, fern, memorial | wildlife, grassland wind | distant calls, architectural echoes
Silken Quarter | loom, spool, awning, dye basin, woven panel | fabric, insects | looms, thread tension
Salt Marches | mineral terrace, evaporation basin, coated tool, preservation chamber, brine channel | brine, dry wind | mineral drips
Living Vault | shell, membrane, nutrient channel, growth chamber, cultivation station | organic movement | biological rhythms, nutrient flow
Cabinet of Worlds | specimen case, frame, artifact, ecosystem enclosure, observation station | quiet galleries | subdued ecosystem sounds
Universal prop families: stonework, timber, containers, lanterns, tools, vegetation, bridges, ruins, water features, banners, mechanical parts, decorative objects. Vary silhouette, construction, material, condition, scale, function. Avoid decorative objects resembling loot.
Audio: environmental bed, local sounds, occasional events, music. 20 biome themes + 20 inner arrangements + 4 guardian themes; 40 ambience arrangements. Realm I acoustic/wonder; II atmospheric/metallic; III expressive discovery; IV unconventional acoustic/history. Independent music/ambience/combat/UI volume; proposed defaults 45/35/65/40%, mute and background lifecycle. No actual audio produced.


---

# Animation and avatar
Visual direction: Dark Cloud 2 primarily, with OSRS and Dragon Quest influence; natural proportions, readable mobile silhouettes, restrained detail. No final art generated.
## Weapon animation registry
Each family: idle; basic; alternate; critical; recovery; ability.
Sword: relaxed defensive angle; diagonal slash; horizontal/rising slash; committed overhead/sweep; defensive return; ability-specific movement.
Hammer: wide weighted stance; downward strike; horizontal swing; overhead impact; weighted follow-through; concentrated/ground impact.
Bracelet: visible casting stance; directed energy; sweeping hand projectile; concentrated release; neutral return; ability-specific gesture.
Lance (Smash/Beast): braced angle; thrust; sweep/advancing thrust; forward lunge; retract; piercing/impact. Smash firm impact, Beast agile precision, balanced controlled reach.
Scythe (Smash/Exorcism): extended two-handed stance; reaping motion; rising sweep; rotational strike; redirect momentum; sustained/spiritual effect. Physical vs spiritual emphasis by variant; avoid generic grim reaper.
Bow (Beast/Exorcism): lowered ready stance; draw/aim/release; alternate angle; full draw; return; specialized projectile. Beast tracking, Exorcism spiritual projectile; projectile separate from bow.
## Creature movement
Ten anatomy archetypes: humanoid (upright), quadruped (gait/weight transfer), avian (wing/hover), serpentine (coil/lateral), arthropod (segmented articulated limbs), aquatic (fin/undulation), construct (rigid weighted joints), amorphous (compression), spectral (drift/transparency), stationary organism (anchored appendages). Independent of affinities. Distinguish species within archetype. Required idle, attack, hit, defeat; entrance reusable; alternate/signature/phase transition where appropriate.
## Avatar
Modular base body/face, hair, clothing, armor, weapon/accessories, temporary effects. Helmet overlays head, chest torso/shoulders, legs lower body, gloves hands/forearms, boots footwear, weapon family grip, necklace visible if compatible, rings mainly inspection. Existing slot registry unchanged. Skeletal vs layered sprite sheets vs hybrid unresolved. Light flexible, medium articulated, heavy weighted; no new penalties. Cloth/hair/straps secondary movement; rigid parts retain shape.
## Feedback and timing
Normal localized impact, critical distinct number, weakness discipline/element symbol, ability activation, boss effect, anatomy-appropriate defeat, loot/level/evolution indicators. Color not sole indicator. Illustrative elements fire/water/ice/lightning/wind/earth; verify actual registry. Gameplay events drive presentation, never animation-driven damage; offline no rendering, graphics settings do not affect rewards. Proposed frame budgets: idle 4–8, basic/alternate 6–12, critical 8–16, ability 8–20, hit 3–6, defeat 6–12, guardian signature 12–24. Untested.


---

# Interface concepts
Portrait-first, persistent navigation: Combat (battle/farm), Equipment (inventory/abilities), Forge (evolution/spectrumization/inheritance/refinement), World (realms/portals/guardians/bestiary), More (collection/Archive/pets/artifacts/settings/stats). Shortcuts for frequent actions. Progressive disclosure, not a new unlock schedule.
Combat: floor, enemy, progress, mode always visible; ETA/DPS/weapon progress accessible; expandable weaknesses/drop rates/efficiency. Farm/Push/Auto and pause/resume; actual automation behavior pending verification.
Inventory: weapons/armor/accessories/materials; filters family/rarity/tier/equipped/donor/evolution. Equipped, protected, donor, evolution, inheritance, new indicators. Proposed manual lock excludes destructive actions. Weapon inspection separates natural, synthesis, inherited, dormant, abilities, legacy and history.
Evolution: branching graph, undiscovered silhouettes, requirement progress, resulting stats/caps/retained abilities/resources preview. Tier II acquisition separate from ordinary evolution.
Spectrumization: donor → crystal → recipient; preview exact eligible attributes, compatibility, rarity retention, refunds, caps, ability eligibility; exclude inherited attributes; warn donor consumed. Inheritance: ancestor → successor; show awakened/dormant reserve, awakening requirements, legacy slot/history; illustrative 40/60 display not formula.
Donor automation: adjustable ABS default 80/20, 50/50 and 100/0 presets; objectives level/attribute/rarity/yield; offline toggle, reorder/pause/remove queue, safe rotation, fallback loadout, explicit stop reason. No automatic destruction.
Bestiary: filters discovered/undiscovered, silhouettes, sprite, name, biome, anatomy, affinities, elemental weaknesses, drops, defeat stats, lore. Collection categories creatures, weapons, armor, accessories, pets, abilities, artifacts, Archive; no permanent item retention required; small bonuses pending audit.
World: realm → biome → outer/inner → floor; respect unlocks, cleared floors and portals. Milestone hierarchy as world registry. Offline report: time away/simulated, limits and armor effects, kills/gold/materials/ABS allocation, automation and stop reason. Rewards applied once, never again on reopen/refresh.
Accessibility: ~44×44pt touch targets, vertical scrolling, readable text, explicit destructive confirmation, reduced motion/flashes, color plus symbols, portrait-first responsive, safe interruption/resume, battery mode. Palette parchment, forged steel, forest green, aged bronze, charcoal, muted red. Practical equipment journal rather than ornate fantasy menu.
Unlock presentation: basic combat/inventory → evolution/synthesis/donors → farming/accessories/abilities/collection → guardian acquisition/inheritance/legacy → advanced automation/prestige. Exact gates unverified.


---

# Companion, reward and Archive presentation
Pets: Smash sturdy grounded; Beast natural agile; Exorcism unusual spiritual; hybrids integrated anatomy. Secondary position behind player, no obstruction. Seven animations idle, alert, attack if supported, support, celebration, rest, inspection. Cosmetic behaviors independent of combat. Distinct anatomy rather than recolors; actual roster and formulas pending.
Abilities: Smash hammer, Beast claw, Exorcism spiritual symbol; hybrid integrated. Stable icon across ranks with numeric rank; no maximum implied. Legacy dedicated border/slot; show name/rank, discipline, effect, conditions, origin, transfer eligibility.
Artifacts: Continuity preservation, Conquest achievement, Renewal restoration, Craftsmanship creation. Inspect historical origin, category, effect, development, persistence, related Archive. Existing roster/mechanics unchanged pending verification.
Loot: quiet gold counter, grouped common materials, small equipment notice, distinctive unusual drop, collection indicator, expanded new ability, first guardian summary, higher-tier acquisition screen. First discovery more prominent than repeats; no gameplay delay.
Merchant: weapons/armor/materials/services; starter Rusty Sword, Wooden Mallet, Copper Bracelet are historical examples, current stock unverified. Guardian-exclusive higher tiers not sold. Crafting preview components, owned quantities, result and irreversible consequences; fragmented equipment restoration concept only, no recipes approved.
Tutorials event-based: first battle, first weapon level (ABS/SP), equipment change, evolution, eligible donor, offline return, guardian milestone, advanced systems. Dismissible/replayable, no forced repeat after migration.
Notifications: informational quiet; progression brief; opportunities persistent; donor completion shortcut; milestone summary; warning explanation; critical explicit attention. Toggles equipment, weapon development, donor, collection, Archive, repeated bosses. No OS notification implementation.
Statistics: combat, farming rates, weapon development, inheritance, collection, exploration, offline, personal records. Compare gold/ABS/kills per hour; no formulas established.
Archive: world history, regional records, craftsmanship, guardians, artifacts, weapon histories. Five proposed entries per biome (arrival, inhabitants, craftsmanship, environmental change, guardian history), 100 total framework not written entries. Passive environmental storytelling, optional reading, natural unlocks, unobtrusive notifications, no mandatory currency. Realm I abandoned civilization; II unusual engineering; III adaptation; IV preservation/biology/knowledge. Cabinet connects discoveries without resolving Fracture. Example Inverted Sea entry: oldest foundations suggest ocean already overhead; settlers anchored homes and suspended vessels; whether they witnessed inversion remains uncertain. Illustrative lore only.


---

# Craftsmanship and asset standards
Construction language by biome in order: Verdant Hollow curved fitted wood; Ironroot reinforced riveted frames; Ashen heat-resistant masonry/ceramic; Frostveil fitted insulated stone; Hollow fortified ceremonial masonry; Glasswaste curved optics; Stormvault insulated conductors; Fens raised water-resistant timber/drainage; Astral precision concentric assemblies; Shattered interlocking reinforced fragments; Sunken Coast curved maritime hulls; Hanging Gardens woven living supports; Porcelain City glazed ceramic; Long Night protective reflectors; Inverted Sea balanced anchors/counterweights; Valley of Giants carved mineralized bone; Silken Quarter reinforced woven fibers; Salt Marches protective mineral deposition; Living Vault grown overlapping plates; Cabinet modular fitted frames. Names in world registry only where recovered. No material stats inferred. Greatbone not necessarily heavy; Loomwork not necessarily light. Equipment family silhouette first, regional construction before decoration, believable thickness/joints, no reliance on glow, advanced tiers better craftsmanship not just size, natural armor proportions, hybrid identities retained.
Asset IDs: env_r01_b01_outer_l01_v01, env_r04_guardian_master_v01. Stable numeric IDs independent of names. Exact folder/file formats pending repo audit.
Inventory: 40 primary environments, 4 proposed dedicated arenas, 264 layer descriptions, 100 prop concepts, 40 ambience arrangements, 44 musical themes/variations, 36 weapon animation descriptions, 10 creature archetypes, 7 companion animation descriptions, 100 Archive entry framework. All descriptive counts, not completed assets. 16 enhanced biome guardian treatments still need individual descriptions. No final artwork/audio generated in this checkpoint.


---

# Recovery and roadmap
First verify latest GitHub source/commit/hash, production URL/version, authoritative START_HERE, save schema, master design docs, previous chats, Project Sources. Historical v0.2.1 excluded as baseline; retain backup. Prior reported v0.4.3 production/v0.4.4 candidate and roster counts are unverified leads only.
## Audit checklist
- Core: combat/damage, floor/boss milestones, offline/armor, ABS/leveling, farming/automation, prestige/persistence.
- Weapons: Sword/Hammer/Bracelet and Lance/Scythe/Bow trees; guardian acquisition; natural growth/training; spectrumization compatibility; inheritance reserve/ancestral transfer; legacy/normal fusion; refinement/deity tempering.
- Equipment: armor/slots, accessories, pets, craftsmanship, regional materials/recipes, fragmented restoration, rarity/stat budgets.
- World: 4 realms/20 biomes/4000 floors, bestiary affinities, body-type census, guardians, redesigns, artifacts, lore chronology.
- Presentation: environments/arenas/layers/props, animation/avatar, audio, artwork references, all interface and onboarding concepts.
- Technical: verified baseline, save migration, Safari/PWA, offline reward idempotence, performance/balance, changelog/tests, repo and Project Sources sync.
## Recovered design leads (verify before implementation)
80/20 ABS default, adjustable allocation; +5 donor; no durability; armor offline effects; gradual slots; ability fusion 1+1→2; separate natural growth, spectrumization and inheritance. Proposed/previously accepted leads: spectrumization up to 50%, rarity retention 35–55%, same tier 100%, adjacent lower 60%, halve each further tier; inherited attributes excluded; refinement refunds retained. Inheritance 65%, ancestral transfer 40%, dormant reserve awakening by level/rarity, legacy dedicated slot and history; only active weapon contributes. Guardian-exclusive higher tier, first common family choice, repeat drops/fragments, challenge mode, retroactive first clears, persistent unlocks. Verify exact definitions and contradictions. Original families competitive; Lance Smash/Beast, Scythe Smash/Exorcism, Bow Beast/Exorcism; three lean/balanced variants. Experimental Daggers/Gauntlets/Grimoire/Chainblade/Staff. Armor 2–3 sets per tier direction, horizontal additions, fragmented gear, no new mandatory currency. Naming audit avoid generic Resonance/Echo buzzwords without silently replacing approved lore.
## Classification
Implemented (verified source), Approved, Provisionally approved, Experimental, Superseded, Unverified/missing. Preserve provenance and conflicts. Proposed master docs START_HERE, MASTER_DESIGN, IMPLEMENTATION_STATUS, WEAPON_REGISTRY, EQUIPMENT_REGISTRY, BESTIARY, WORLD_REGISTRY, MATERIALS_REGISTRY, BALANCE_FORMULAS, ASSET_REGISTRY, CHANGELOG, DEVELOPMENT_CHECKPOINT; reuse equivalent existing docs.
## Next work
Instant before High availability: backup this package, preliminary naming/visual identity audit, weapon/armor/accessory descriptions, creature anatomy and movement, pet appearance, new-player review, potential gameplay issue list. Do not invent missing rosters. High: recover/verify, consolidate, content audit, formulas/materials audit, baseline tests, controlled implementation, save/mobile testing, release gates, artwork/audio last. Preserve production URL and saves. No deployment until complete verified source and tests. Update source, docs, formulas, changelog, test results, checkpoint for every release.
## Limitations
No repository recovery, production verification, actual implementation, artwork, audio, or tests performed here. This is a condensed recovery of accessible recent design context, not a complete historical transcript. Exact earlier approvals, artwork references, weapon/creature registries and individual detailed descriptions may require retrieval. Do not delete original chats or historical archives based on this package.
