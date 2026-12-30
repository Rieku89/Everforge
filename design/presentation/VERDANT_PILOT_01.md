# Verdant Hollow pilot — creature asset preparation
Read main START_HERE.md and consolidated bestiary, artwork, animation and environment registries. Design preparation only.
| Archive | Source ID | Floor | Family | Proposed components |
|---|---|---:|---|---|
|001|enemy.slime|1|Amorphous|Whole body, optional eyes/highlights|
|003|enemy.spider|4|Multi-legged|Body, head, eight legs, optional mandibles|
|004|enemy.wolf|6|Quadruped|Torso, head, four legs, tail, optional jaw|
|005|enemy.goblin|8|Humanoid|Head, torso, arms, legs, held equipment|
|008|enemy.spirit|12|Spectral|Body, translucent trails, glow|
|010|boss.floor-020|20|Botanical|Shrine, amber heart, articulated roots, foliage|
All six have first-board concept status in source registry; standalone sprite recovery and alpha/rig inspection pending. Heartwood Guardian revision approved: living woodland shrine, exposed amber heart, roots, no humanoid silhouette. No new images generated or recovered in this step.
Proposed motions: idle, attack, hit, defeat for all; boss entrance/victory additionally. No new combat mechanics. Keep 2s existing encounter transition, no animation-driven reward delays, no offline rendering. Spectral family needed early in pilot despite later original wave.
Asset naming proposal: source ID directory, versioned master and component PNGs, manifest with pivot, layer order, bounds, source/license, approval and fallback. Preserve original masters. Example enemy.slime/v001/body.png. Final naming subject to approval.
Next: recover actual six sprites, verify image quality and revisions, then player rig and five environment briefs, audio prompts and music briefs. Candidate update defect, forge persistence risk, browser tests unresolved; implementation gated on verified source. No runtime, save or deployment changes.