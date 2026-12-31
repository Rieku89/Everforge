# Presentation design checkpoint — 2026-12-30
Status: preliminary design summary, not a release or complete transcription. Production documented as v0.4.3; v0.4.4 candidate awaits authenticated browser verification. START_HERE.md read before this checkpoint. No runtime, balance, save or deployment changes.

## Coverage reported in design sessions
56 existing enemies plus 73 proposed regular enemies; one triple-affinity Amalgamation held. 129 profile, animation and defeat briefs; 50 environment briefs; 20 boss visual and audio briefs; 70 provisionally recovered artwork entries (not final); 34 soundtrack briefs. Individual registries and original assets still require archival and source reconciliation. Preserve stable IDs and existing combat fields. Expansion combat metadata unverified.

## Animation
16 families: humanoid, quadruped, multi-legged, avian, membrane-winged, aerial aquatic, serpentine, segmented armored, amorphous, botanical, walking mechanical, rolling mechanical, possessed object, orbital, spectral, spatial aberration. Primary plus optional secondary family; cosmetic only. Pilot Slime, Wolf, Spider, Goblin, Spirit, Heartwood Guardian. Reduced motion/static mode; offline no rendering. Ten defeat families: organic, armored, mechanical, spectral, botanical, elemental, crystalline, possessed, amorphous, spatial. Recount individual assignments before formal validation.

## Effects and environments
Twelve thematic elements Flame, Chill, Lightning, Cyclone, Earth, Nature, Metal, Crystal, Spirit, Astral, Void, Shadow; not verified runtime elements. Five environment compositions per biome: relative floors 1–5, 6–9, 10, 11–19, 20. Separate terrain, combat ground, foreground and atmosphere. Cosmetic effects never change combat outcomes. Boss and progression celebrations skippable and independent of reward transactions.

## Sound effects
Preliminary clip budget: physical 92, magic 126, creature movement 156, defeat/boss 114, progression/UI 124, ambience 128 = 740 before deduplication. No recordings produced. Shared material and anatomy sounds, rate limits, reduced farming feedback, offline silence. Audio must not block gameplay or saving. Confirm successful transactions before playing success cues.

## Soundtrack
34 proposed compositions: ten exploration, ten miniboss, ten major boss, menu, forge, merchant, milestone. Original proposed motif D4 G4 C5 B4; rhythm not finalized.
Exploration briefs: Woodland Reverie (88 BPM, 6/8, D major); Beneath the Iron Roots (96, 4/4, E Dorian); Embers of a Forgotten City (84, 4/4, D minor); Where Winter Sleeps (72, 3/4, B minor); Waltz of the Departed (81, 3/4, C minor); Mirages in Minor Seventh (92, 4/4, A minor); Above the Broken Sky (112, 7/8, E Dorian); The Garden Beneath (76, 5/4, G Dorian); The Architecture of Stars (96, 6/8, C Lydian); Beyond the Final Horizon (66, mixed 4/4 and 5/4, D minor).
Interface: The Ember Within; Between Hammer and Hearth; A Coin and a Conversation; What We Have Become.
Pilot: menu, Verdant exploration, Heartwood Guardian boss, forge, Glasswaste exploration. No music recorded. Exact duration totals and meter beat units require reconciliation.

## Technical audio proposal
WAV 48 kHz 24-bit masters; compressed AAC candidate subject to compatibility/loop tests. Lazy load active biome, cache short effects, start with stereo tracks and crossfades before synchronized stems. Shared audio clock for stems. Proposed minimal/standard/enhanced source limits 6/14/21, untested. Master/music/movement/impact/magic/creature/ambience/UI defaults 75/35/40/50/45/35/25/60 percent. User gesture activation, suspend on hidden, interruption recovery, no offline sound backlog. Proposed 12s interface music dwell and 15s rapid farming threshold, untested. Original or licensed assets only.

## Open gates
Full individual design registries, source audit, artwork reconciliation (two cleared sprites not embedded), pending anatomy approvals, expansion metadata verification, actual device performance, audio assets, candidate browser testing. No production promotion. This summary is intentionally incomplete and does not supersede release documentation.

## Next
Player animation architecture: idle, sword, hammer, bracelet, reactions, equipment attachment, future family compatibility. Design only until source and save compatibility verified.
