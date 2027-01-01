# Everforge — Experimental Bestiary Diversity Audit
2026-12-30 | Review proposal only; no gameplay, art, source, save, spawn or deployment changes.

## Scope and evidence
Reviewed all 74 experimental entries in the archived 130-entry draft against the 56 verified registered enemies (production snapshot v0.4.3; START_HERE retrieved from the existing repository snapshot). Existing atlas artwork spot-checked, with particularly clear repeated humanoid and hooded silhouettes in Ironroot Mines, Frostveil Ruins and Hollow Citadel. The draft contains 74 regular monsters and no additional bosses/minibosses. Original draft names and IDs remain unmodified; recommendations below are not approved canon.

## Classification principles
- Combat affinity (Beast / Smash / Exorcism), separately from species/body plan, locomotion, origin, ecological role, elemental weaknesses/resistances. Hybrid affinity communicates traits, not a requirement to mix colors or duplicate visual effects.
- Beast: living creatures (including unusual fauna and potentially plant creatures, subject to classification approval). Smash: armor, rigid shells, reinforced organic matter, machinery and animated architecture. Exorcism: corporeal undead, cursed objects, possessed creatures, supernatural manifestations and true spirits. These are proposed concept meanings, not changes to formulas or existing matchup rules.
- Default to preserving all draft affinity assignments; neither replace names in the canonical registry nor infer a new elemental weakness, resistance, material, magic flag or stats from artwork. Review every replaced concept’s exact mechanical fields before approval. Triple affinity remains unapproved.
- Keep means retain premise with distinct visual guidance, Redesign means retain broad role but change silhouette/construction, Replace means propose a different creature in the same draft slot, Hold means do not produce artwork pending a separate decision. Existing 56 assets remain archived; revise only after approval.

## Summary
32 keep, 17 redesign, 24 replace, 1 hold. 73 actionable experimental concepts; all 74 original draft slots tracked. Original exact affinity distribution: Beast 12, Smash 9, Exorcism 10, Beast/Smash 15, Beast/Exorcism 15, Smash/Exorcism 12, triple 1.

## Biome-by-biome decisions

### Verdant Hollow
Woodland ecology, burrowing insects, fungi and ancestral forest spirits; reserve forest stag and natural moss.

| Original draft ID / name | Affinity | Decision | Proposed visual concept |
|---|---|---|---|
| `draft.enemy.mossback-scarab` — Mossback Scarab | Smash | Keep | **Mossback Scarab:** Low beetle with a living moss and bark shield, no stone humanoid limbs. |
| `draft.enemy.lantern-wisp` — Lantern Wisp | Exorcism | Replace | **Gravecap:** Walking decayed forest fungus animated by a burial curse; hunched cap and root legs, not floating cloth. |
| `draft.enemy.hollow-stag` — Hollow Stag | Beast / Exorcism | Keep | **Hollow Stag:** Antlered ancestral deer, bony antlers, leafy mane; reserve spectral deer for Verdant. |

**Existing miniboss art proposal:** Thornback Behemoth: a low charging thorn-covered quadruped with a wide shoulder silhouette.
**Existing major boss art proposal:** Heartwood Guardian: rooted ancient tree shrine, arched root legs and shrine cavity; not a bigger beast.
These are optional art revisions to registered identities, not new encounters or balance changes.

### Ironroot Mines
Subterranean mineral ecology, industrial excavation tools, cave fauna and deceased miners.

| Original draft ID / name | Affinity | Decision | Proposed visual concept |
|---|---|---|---|
| `draft.enemy.stone-crab` — Stone Crab | Beast / Smash | Keep | **Stone Crab:** Broad sideways crab with granite claw shields and segmented legs; flagship dual affinity. |
| `draft.enemy.copper-centipede` — Copper Centipede | Beast | Keep | **Copper Centipede:** Long segmented copper-red burrower; mobile arched body not a centipede humanoid. |
| `draft.enemy.hollow-miner` — Hollow Miner | Smash / Exorcism | Redesign | **Hollow Miner:** Reanimated skeletal miner in a heavy ore cart shell, visible bones and pick-like forelimb rather than possessed knight. |
| `draft.enemy.lantern-revenant` — Lantern Revenant | Exorcism | Replace | **The Canary's Bones:** Tiny reanimated bird skeleton inside an open battered cage; grounded/cage-bound, not another lantern ghost. |
| `draft.enemy.spectral-salamander` — Spectral Salamander | Beast / Exorcism | Redesign | **Quartzbone Salamander:** Dead translucent salamander with a visible skeletal spine and broad amphibian head. |

**Existing miniboss art proposal:** Ironroot Sentinel: a compact wheeled/track-mounted drill guardian, visually unlike Iron Golem.
**Existing major boss art proposal:** Crystal Colossus: non-humanoid vaulted crystal formation with four buttress supports and a central geode core.
These are optional art revisions to registered identities, not new encounters or balance changes.

### Ashen Barrens
Volcanic scavengers, reptiles, cremation relics and slag-processing machines.

| Original draft ID / name | Affinity | Decision | Proposed visual concept |
|---|---|---|---|
| `draft.enemy.obsidian-scorpion` — Obsidian Scorpion | Beast / Smash | Keep | **Obsidian Scorpion:** Pincer silhouette and distinctive curled stinger; obsidian plating local to the barrens. |
| `draft.enemy.ashwing-vulture` — Ashwing Vulture | Beast | Keep | **Ashwing Vulture:** Bald-headed scavenger, ragged wide wings and hooked beak. |
| `draft.enemy.cinder-vessel` — Cinder Vessel | Smash / Exorcism | Keep | **Cinder Vessel:** Low funerary urn that opens like a hinged jaw, with ceramic feet; avoid a human-shaped fire spirit. |
| `draft.enemy.sulfur-basilisk` — Sulfur Basilisk | Beast | Keep | **Sulfur Basilisk:** Squat frilled reptile with pale sulfur crest and almost no armor. |
| `draft.enemy.ashborn-phoenix` — Ashborn Phoenix | Beast / Exorcism | Redesign | **Ashborn Phoenix:** Reanimated burning skeleton of a grand crested bird, long trailing cinders; different from vulture. |
| `draft.enemy.furnace-walker` — Furnace Walker | Smash | Replace | **Clinker Roller:** Horizontal wheeled slag-compactor with thick iron drum and asymmetric crushing jaw, not upright robot. |
| `draft.enemy.pale-cinder` — Pale Cinder | Exorcism | Replace | **Ashen Mummy:** Corporeal desiccated figure wrapped in ash-gray funerary linen, charred mask and uneven gait. |

**Existing miniboss art proposal:** Ashen Ravager: fast low volcanic predator, preserve recognizable animal outline.
**Existing major boss art proposal:** Cinder Tyrant: possessed kiln-throne on multiple ceramic supports with open furnace mouth; no humanoid titan.
These are optional art revisions to registered identities, not new encounters or balance changes.

### Frostveil Ruins
Ice-age megafauna, archaeology, preserved bodies and frozen astronomical mechanisms.

| Original draft ID / name | Affinity | Decision | Proposed visual concept |
|---|---|---|---|
| `draft.enemy.glacier-rhinoceros` — Glacier Rhinoceros | Beast / Smash | Keep | **Glacier Rhinoceros:** Heavy prehistoric woolly rhino with layered glacial horn plates; not a walking ice boulder. |
| `draft.enemy.snowveil-owl` — Snowveil Owl | Beast | Keep | **Snowveil Owl:** Round silent snow owl with facial disc and compact wing silhouette. |
| `draft.enemy.entombed-knight` — Entombed Knight | Smash / Exorcism | Replace | **Permafrost Mammoth Bones:** Ribcage and tusks of an extinct mammoth reanimated under a hard ice shell; nonhumanoid undead/armor. |
| `draft.enemy.pale-sabertooth` — Pale Sabertooth | Beast | Keep | **Pale Sabertooth:** Low muscular prehistoric cat, oversized canines and short tail; differs from Citadel Stalker. |
| `draft.enemy.aurora-fox` — Aurora Fox | Beast / Exorcism | Replace | **Aurora Hare:** Spectral long-eared snow hare with luminous branching ears and elongated jumping legs; avoid another canine. |
| `draft.enemy.chronolith-construct` — Chronolith Construct | Smash | Redesign | **Chronolith Construct:** A grounded rolling astronomical timepiece with concentric bronze gears, frozen pendulum and no limbs. |
| `draft.enemy.the-forgotten` — The Forgotten | Exorcism | Replace | **Icebound Pilgrim:** Mummified frozen traveler with bent walking posture, intact frost-crusted pack and snowshoes instead of faceless wraith. |

**Existing miniboss art proposal:** Glacier Sentinel Prime: mobile ice barricade with rotating slab shield, no humanoid limbs.
**Existing major boss art proposal:** Frostveil Sovereign: skeletal monarch seated in a frozen funerary sleigh or throne; corporeal regal silhouette, no floating hood.
These are optional art revisions to registered identities, not new encounters or balance changes.

### Hollow Citadel
Royal menagerie, grotesques, cursed furniture and architectural or courtly undead.

| Original draft ID / name | Affinity | Decision | Proposed visual concept |
|---|---|---|---|
| `draft.enemy.gargoyle` — Gargoyle | Beast / Smash | Keep | **Gargoyle:** Crouched winged gargoyle with batlike forelimbs and stone hide; distinct from knight. |
| `draft.enemy.bloodhound` — Bloodhound | Beast | Replace | **Court Peacock:** Living escaped royal peacock with broad ornate display fan and pointed beak; no hound reskin. |
| `draft.enemy.soulbound-marionette` — Soulbound Marionette | Smash / Exorcism | Keep | **Soulbound Marionette:** Jointed porcelain court puppet in a low, broken-string pose; no glowing armored giant. |
| `draft.enemy.omen-raven` — Omen Raven | Beast / Exorcism | Replace | **Crypt Gecko:** Reanimated wall-climbing gecko with small skull, split toes and burial ribbons; castle-specific climber. |
| `draft.enemy.iron-executioner` — Iron Executioner | Smash | Replace | **Iron Portcullis:** Animated iron gate on four spiked mechanical feet; wide comb-like silhouette with counterweight. |
| `draft.enemy.royal-chimera` — Royal Chimera | Beast / Smash | Redesign | **Royal Chimera:** Alchemical composite of swan neck, feline forequarters and plated serpentine tail; deliberately asymmetrical anatomy, no canid body. |
| `draft.enemy.veiled-aristocrat` — Veiled Aristocrat | Exorcism | Redesign | **Veiled Aristocrat:** Corporeal skeletal courtier, elaborate fan and collapsing hoop skirt; veil hides skull, feet visible, not floating robes. |
| `draft.enemy.sepulchral-vessel` — Sepulchral Vessel | Smash / Exorcism | Replace | **Sarcophagus Mimic:** Haunted horizontal stone coffin with hinged articulated lid and bone fingers; not another urn. |

**Existing miniboss art proposal:** Obsidian Warden: keep shield and armored knight, make enormous gate-shield the dominant silhouette.
**Existing major boss art proposal:** Hollow Monarch: cursed royal throne carried by skeletal arms with a hollow crown above; not another enlarged knight.
These are optional art revisions to registered identities, not new encounters or balance changes.

### Glasswaste
Desert burrowers, glass arthropods, optical anomalies and moving reflective artifacts.

| Original draft ID / name | Affinity | Decision | Proposed visual concept |
|---|---|---|---|
| `draft.enemy.prismback-tortoise` — Prismback Tortoise | Beast / Smash | Keep | **Prismback Tortoise:** Broad domed shell with flat stained-glass plates and low sturdy feet. |
| `draft.enemy.silica-serpent` — Silica Serpent | Beast | Keep | **Silica Serpent:** Long sand-swimming serpent, angular head and translucent belly; not airborne. |
| `draft.enemy.mirrorbound` — Mirrorbound | Smash / Exorcism | Redesign | **Mirrorbound:** Freestanding mirror with jointed silver legs and a reaching reflected hand; no humanoid outline outside glass. |
| `draft.enemy.mirage-antelope` — Mirage Antelope | Beast / Exorcism | Keep | **Mirage Antelope:** Thin long-legged desert antelope with double-image antlers; distinct from forest stag via body and motion. |
| `draft.enemy.silicate-automaton` — Silicate Automaton | Smash | Replace | **Glasswheel:** Rolling hexagonal glass mill wheel with a mobile toothed hub, deliberately no arms or torso. |
| `draft.enemy.shard-mantis` — Shard Mantis | Beast / Smash | Keep | **Shard Mantis:** Tall six-limbed insect with folding blade arms, clear triangular head; not beetle. |
| `draft.enemy.false-reflection` — False Reflection | Exorcism | Redesign | **False Reflection:** A flat, floor-bound distorted humanoid reflection that tears itself from fractured ground; not another hovering spirit. |
| `draft.enemy.opalwing` — Opalwing | Beast / Exorcism | Keep | **Opalwing:** Wide dusty moth with opalescent eyespots and powdery wing edges, reserve this moth morphology for Glasswaste. |

**Existing miniboss art proposal:** Prism Maw: low tunneling predator with radial mouth and segmented glass armor.
**Existing major boss art proposal:** Mirror Sovereign: standing trilateral mirror court with independent reflections; architectural form rather than spectral king.
These are optional art revisions to registered identities, not new encounters or balance changes.

### Stormvault
Vertical aerial ecology, flying fish, clouds and atmospheric instruments.

| Original draft ID / name | Affinity | Decision | Proposed visual concept |
|---|---|---|---|
| `draft.enemy.ironfin-sky-ray` — Ironfin Sky Ray | Beast / Smash | Keep | **Ironfin Sky Ray:** Broad triangular airborne ray with rigid metal fin edges; signature airborne fauna. |
| `draft.enemy.cloudpiercer` — Cloudpiercer | Beast | Keep | **Cloudpiercer:** Needle-beaked long-winged swift-like bird diving through clouds; not owl or vulture. |
| `draft.enemy.possessed-gyroscope` — Possessed Gyroscope | Smash / Exorcism | Keep | **Possessed Gyroscope:** Small multi-axis gyroscope with tilting offset rings and trapped spark; distinguish from Thunder Crown by skewed small instrument. |
| `draft.enemy.nimbus-jelly` — Nimbus Jelly | Beast / Exorcism | Keep | **Nimbus Jelly:** Floating jellyfish with dome and hanging lightning tentacles, translucent tissue. |
| `draft.enemy.turbine-walker` — Turbine Walker | Smash | Redesign | **Turbine Walker:** Low six-legged rotor platform with side propellers, vent grille and turbine housing rather than biped. |
| `draft.enemy.voltcarapace-beetle` — Voltcarapace Beetle | Beast / Smash | Replace | **Thunderclap Pangolin:** Conical rolling pangolin with conductive overlapping plates; avoid another large plated beetle. |
| `draft.enemy.gale-revenant` — Gale Revenant | Exorcism | Redesign | **Gale Revenant:** A horizontal spiraling wind ribbon with suspended debris and no face, cloak or limbs. |
| `draft.enemy.astral-windsnake` — Astral Windsnake | Beast / Exorcism | Replace | **Choir Kites:** A bound pair of spectral flying fish with ribbon tails and resonating throat sacs; not another serpent or ray. |

**Existing miniboss art proposal:** Thunder Crown: retain the large suspended concentric rings; a visibly distinct nonhumanoid miniboss.
**Existing major boss art proposal:** Eye of the Tempest: a spiraling storm leviathan with long flowing body; strong vertical arc.
These are optional art revisions to registered identities, not new encounters or balance changes.

### Umbral Fens
Wetland reptiles, amphibians, worms, fungi, skeletal scavengers and decomposers.

| Original draft ID / name | Affinity | Decision | Proposed visual concept |
|---|---|---|---|
| `draft.enemy.graveback-snail` — Graveback Snail | Beast / Smash | Keep | **Graveback Snail:** Slow coiled skeletal cairn shell, moist soft body and eye stalks. |
| `draft.enemy.sporetoad` — Sporetoad | Beast | Keep | **Sporetoad:** Squat frog-like fungus symbiont, broad mushroom canopy and bulbous eyes. |
| `draft.enemy.ossuary-crawler` — Ossuary Crawler | Smash / Exorcism | Redesign | **Ossuary Crawler:** Ribcage on multiple articulated skeletal legs, scavenged pelvic plates; nonhuman bone structure. |
| `draft.enemy.mourning-hart` — Mourning Hart | Beast / Exorcism | Replace | **Mourning Spoonbill:** Long-legged undead wetland bird with flat spoon-shaped beak and bare skeletal legs; avoid second spectral deer. |
| `draft.enemy.umbral-leech` — Umbral Leech | Beast | Keep | **Umbral Leech:** Long boneless muscular leech with segmented suction mouth; aquatic crawler. |
| `draft.enemy.mycelial-bastion` — Mycelial Bastion | Smash | Keep | **Mycelial Bastion:** Dense mobile shelf-fungus colony with layered shell-like caps, no humanoid face. |
| `draft.enemy.bonehide-crocodile` — Bonehide Crocodile | Beast / Smash | Keep | **Bonehide Crocodile:** Living low armored crocodilian with pronounced broad jaw and reinforced osteoderms; bones are external armor, not undead. |
| `draft.enemy.spore-apparition` — Spore Apparition | Exorcism | Redesign | **Spore Apparition:** A headless ground-hugging spore colony moving like a living stain; unlike a ghost or armored fungal bastion. |
| `draft.enemy.soulthread-centipede` — Soulthread Centipede | Beast / Exorcism | Replace | **Knotted Eel:** Reanimated eel with knotted long body, loose spectral connective threads and no legs; avoid second centipede. |

**Existing miniboss art proposal:** Mireheart: low giant island amphibian with wetland vegetation, organic silhouette.
**Existing major boss art proposal:** Dusk Regent: communal wetland consciousness as a looming colony of fungal fans, reeds and skeletal mouths; not a floating robe.
These are optional art revisions to registered identities, not new encounters or balance changes.

### Astral Foundry
Deep-space biological forms, radial marine organisms and celestial manufacturing apparatus.

| Original draft ID / name | Affinity | Decision | Proposed visual concept |
|---|---|---|---|
| `draft.enemy.meteorhide` — Meteorhide | Beast / Smash | Replace | **Meteorhide Trilobite:** Living flattened trilobite with mineral-rich overlapping armor and broad shovel head; avoid pangolin/armadillo similarity. |
| `draft.enemy.constellation-lynx` — Constellation Lynx | Beast | Replace | **Comet Tapir:** Unusual stocky short-trunked astral mammal with comet-tail hide streaks; no third feline. |
| `draft.enemy.soulforge-anvil` — Soulforge Anvil | Smash / Exorcism | Keep | **Soulforge Anvil:** Haunted anvil with hammer pendulum and squat mechanical feet. |
| `draft.enemy.nebula-calf` — Nebula Calf | Beast / Exorcism | Keep | **Nebula Calf:** Floating translucent juvenile whale, rounded head and paired flippers; aquatic anatomy. |
| `draft.enemy.orbital-weaver` — Orbital Weaver | Smash | Redesign | **Orbital Weaver:** Low articulated thread-spinning factory rig with radial arms, hanging filament spool and no robot face. |
| `draft.enemy.astral-nautilus` — Astral Nautilus | Beast / Smash | Keep | **Astral Nautilus:** Chambered spiral shell and fleshy tentacles; astronomical pattern not a snail body. |
| `draft.enemy.starseed-eidolon` — Starseed Eidolon | Exorcism | Replace | **Starseed Polyp:** Spiritual star-shaped coral polyp with radial branching limbs and luminous central opening; nonhumanoid. |
| `draft.enemy.celestial-lotus` — Celestial Lotus | Smash / Exorcism | Keep | **Celestial Lotus:** Radial metallic flower opening around imprisoned soul; no arms, face or torso. |
| `draft.enemy.astral-lacewing` — Astral Lacewing | Beast / Exorcism | Replace | **Orbit Comb Jelly:** Spectral transparent ovoid with comb rows of starlight, drifting filaments; no moth/butterfly wings and no jellyfish bell. |

**Existing miniboss art proposal:** Starforged Tyrant: enormous low mobile industrial forge with bellows and horizontal assembly arms.
**Existing major boss art proposal:** Celestial Warden: monumental asymmetric astronomical sculpture/sun dial with radial supports; no robot torso.
These are optional art revisions to registered identities, not new encounters or balance changes.

### Shattered Expanse
Unfamiliar body plans, spatial discontinuity, living architecture and erased identities.

| Original draft ID / name | Affinity | Decision | Proposed visual concept |
|---|---|---|---|
| `draft.enemy.riftcarapace` — Riftcarapace | Beast / Smash | Replace | **Rift Barnacle:** Living plated sessile creature walking on an articulated fragmented stalk, opening conical shell; not another crab. |
| `draft.enemy.eyeless-wanderer` — Eyeless Wanderer | Beast | Redesign | **Eyeless Wanderer:** Radially limbed blind flesh creature with a sensory crown, no identifiable cat/dog shape. |
| `draft.enemy.paradox-engine` — Paradox Engine | Smash / Exorcism | Keep | **Paradox Engine:** Impossible interlocking rotating mechanical frame with haunted core; no torso. |
| `draft.enemy.veilfin` — Veilfin | Beast / Exorcism | Replace | **Veil Siphonophore:** Long drifting chain of ghostly colonial organisms and tiny sacs; unlike ray or snake. |
| `draft.enemy.entropy-monolith` — Entropy Monolith | Smash | Redesign | **Entropy Monolith:** Tall narrow pillar with split offset segments moving independently, no human limbs or eyes. |
| `draft.enemy.fracture-wyrm` — Fracture Wyrm | Beast / Smash | Redesign | **Fracture Wyrm:** Living discontinuous ring-shaped burrower with vertebral mineral armor, opening a segmented radial mouth; not humanoid dragon. |
| `draft.enemy.the-unremembered` — The Unremembered | Exorcism | Replace | **The Empty Name:** An erased identity embodied in an animated collection of torn labels and negative-space human footprints, no cloaked figure. |
| `draft.enemy.hollow-geometry` — Hollow Geometry | Smash / Exorcism | Redesign | **Hollow Geometry:** Cursed folding doorway that travels on architectural hinges; distinguish from Paradox Engine's machinery. |
| `draft.enemy.eclipse-moth` — Eclipse Moth | Beast / Exorcism | Replace | **Eclipse Lanternfish:** Reanimated deep-space lanternfish with skeletal jaw and black disc lure; no second spiritual moth. |
| `draft.enemy.the-amalgamation` — The Amalgamation | Beast / Smash / Exorcism | Hold | **The Amalgamation:** Reserve concept as future special encounter: asymmetric incomplete biological colony carrying mineral shell and remnant soul; triple affinity is unapproved. |

**Existing miniboss art proposal:** Rift Leviathan: segmented armored leviathan with gaps arranged into an elongated body.
**Existing major boss art proposal:** The Fractured Crown: impossible floating crown/relic fragments around an empty throne-shaped gap; not another hooded monarch.
These are optional art revisions to registered identities, not new encounters or balance changes.

## Long-term biome diversity rules
- Maintain a species and silhouette ledger across all realms: body plan (quadruped, radial, serpent, biped, shell, winged, colony, object, architecture), family, movement, surface material, scale, pose, and primary visual hook. Track fauna occupancy (e.g., dog, wolf, cat, rat, insect) separately from affinity. Record biome, ecological niche, and whether a later creature is intentionally related.
- No palette-swap-only species. Reuse a rig or shared animation skeleton when economical, but new species must have a distinct silhouette and anatomy or construction, plus distinct movement/pose and local materials; optional recolors for variants within the same species only, if separately approved.
- Allow related species if biologically and geographically justified, but change multiple unmistakable features. Make each biome recognizable in grayscale silhouettes and texture, not simply hue. Avoid scheduling new canids, feline predators, cloaked ghost humanoids or humanoid golems for the next draft expansion until the diversity ledger is reviewed.
- Bosses require a distinct silhouette and an ecological or narrative role. Miniboss may be a deliberate apex form occasionally, not the default. Prefer different physical structure or locomotion for major boss vs its biome miniboss; combat mechanics are future proposals only.
- Keep new realms open-ended: reserve creature families for unbuilt habitats (marine reef, deep ocean, jungle canopy, sky islands, desert canyons, underground fungal ecosystems etc.), instead of exhausting every family or repeating floor-200 templates.
- Production order: approve replacements and visual baselines -> update design-only registry while preserving original draft mapping -> produce small thumbnail silhouette boards for affected biomes and 20 registered boss/miniboss candidates -> user approval -> sprite art in batches -> mobile readability, alpha/pivot, animation/integration and balance review. No art generation in this audit.
- Risk: anatomy/object changes may prompt later affinity or elemental revisions, especially formerly spectral examples; verify old draft metadata independently. The Amalgamation stays in a reserved slot pending triple-affinity and encounter-tier decision. No approval or balance estimate inferred.
