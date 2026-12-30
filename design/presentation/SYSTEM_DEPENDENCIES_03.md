# System dependency inventory — proposed, not implementation approval
Read main START_HERE.md and design branch audits 02A/02B and ARCHIVE_STATUS.md.
| ID | Workstream | Prerequisites |
|---|---|---|
| A | Candidate correction and verification | Existing source; reproduce update detection defect; regression and authenticated mobile smoke |
| B | Save and forge transaction integrity | A; failure injection, rollback and backup tests |
| C | Stable combat event interface | A; deterministic test fixtures; no timing/reward changes |
| D | Asset registry and identity reconciliation | A; stable source IDs, artwork approval, licenses |
| E | Mobile HUD and existing farm/push controls | A; preserve existing strategy and navigation |
| F | Adaptive floor policy | B,C,E; reliable efficiency samples, approved policy and offline behavior |
| G | Creature/player animation pilot | C,D,E; six Verdant creatures, three weapon families, approved components |
| H | Combat effects and audio pilot | C,D,G; confirmed event mapping, accessibility and device budgets |
| I | Environment and progression presentation | B,D,G; safe transaction completion before celebration |
| J | Existing 56 creature presentation expansion | D,G,H,I; asset coverage and device tests |
| K | 73 proposed creature gameplay expansion | J; recover original IDs/affinities, approve balance and spawn pools |
| L | Future equipment tiers and hybrid families | B; economy audit, approved formulas, migration and compatibility tests |
| M | Pets and accessory expansion | B,C,L or independently approved stable equipment interfaces; separate balance review |
Asset production may run in parallel with A–C, but no unverified assets or code enter production. Existing game systems remain authoritative. Presentation must not block simulation or offline rewards. Do not require completion of all art before pilot. F and L can be independently scoped after their gates; no implied approval. 
## Release gates
Every release: source, design, balance formulas, changelog, tests and checkpoint updated; save migration/rollback verified; physical mobile smoke; permanent production URL retained. Candidate update-check defect and forge persistence risk unresolved. Archive gaps remain. This is a preliminary dependency inventory, not a finalized roadmap. High reasoning required for implementation architecture, balance and regression. No runtime changes or deployment.