# Sound effects architecture — six phases
Design only; no audio assets or runtime implementation. Preliminary clip budget before deduplication.
| Phase | Scope | Clips |
|---|---|---:|
|1|Physical combat|92|
|2|Elemental effects|126|
|3|Creature sounds|156|
|4|Defeat and boss sounds|114|
|5|Equipment and interface|124|
|6|Environmental ambience|128|
|Total||740|
## Physical
Four layers movement/contact/target material/special outcome. Sword precision, hammer mass, bracelet channeling. Four variations, pitch ±5%, volume ±8%, max six combat voices, 150ms repeated impact limit. Full/adaptive/quiet impact caps 6/4/1 per second; reconcile cap and cooldown. Confirmed combat events only.
## Elemental
Flame, Chill, Lightning, Cyclone, Earth, Nature, Metal, Crystal, Spirit, Astral, Void, Shadow. Hybrid dominant/complementary 70/30 perceptual emphasis, not gain or gameplay. Reusable sound layers.
## Creature
16 animation families and 12 vocal families; original individual vocal assignments not recovered. Proposed idle interval 20s, reaction interval 2s. Avoid repetitive vocal spam.
## Boss and defeat
First major entrance 3.5s, defeat 2.5s; mini 1.75/1.25s; shortened repeats. Four-note motif D4 G4 C5 B4. Synchronize with presentation without delaying combat or rewards.
## Equipment/interface
Progression cue timing follows visual targets: XP .3s, level .6s, synthesis .8s, spectrumization 1.2s, evolution 2s, experimental tier absorption 3s, milestone 3.5s. Ten material themes, not verified inventory. Loot presentation categories not actual rarity. No sound implies transaction success before confirmation.
## Ambience
Five layers; foundation 45–90s, activity 20–60s, randomized detail 15–45s, crossfade 2–4s. Biome-specific soundscapes; no individual clip inventory recovered.
## Technical
Proposed default volumes percent: master75 music35 movement40 impacts50 magic45 creature35 ambience25 interface60. Tap to enable audio on iPhone; suspend hidden/background, offline silent, no queued playback on return. Master WAV 48kHz/24bit, delivery AAC compatible 44.1–48kHz, SFX 48–96kbps. Stable asset IDs, source/license, duration and loop metadata. Lazy load and bounded cache. All budgets, timing, formats and performance targets require testing. No gameplay or save changes.
