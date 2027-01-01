# A1 — legacy migration and expanded progression policy (candidate)

Status: implemented as isolated alpha foundation; provisional gameplay policy, not a released migration. The live v0.4.3 runtime and saves remain untouched.

## Chosen policy: preserve and grandfather, never re-label
The old campaign has ten 20-floor biomes, and optional prestige may return the current run to an earlier floor. The expanded campaign has twenty 200-floor biomes. A numeric multiplier or direct reinterpretation would invent thousands of cleared encounters or move players to the wrong biome.

1. Preserve the full, exact original v0.4.3-schema JSON export, its SHA-256 and byte count, and a field-for-field account snapshot. Keep the old location, current-run frontier, lifetime frontier, optional prestige, equipment, abilities, mastery, artifacts, resources, telemetry, and unknown fields unchanged. Preserve all existing backup keys.
2. A migrated candidate begins on the legacy route. An expanded world has its own independent per-biome clear prefixes (all zero at migration). No legacy floor becomes a falsely cleared expanded floor, no first-clear rewards are minted, and no gear or currency is duplicated.
3. Grandfather permanent navigation access to previously reachable **biomes**, based on legacy lifetime rather than current post-prestige run frontier: number of original biome entry permits = min(10, floor(legacy lifetime cleared / 20) + 1). At lifetime 0 only Verdant Hollow is accessible. After clearing 20, Ironroot Mines is accessible. At lifetime 200 all ten original biome entries have permits. Permit means navigation access only, not completed new bosses, new Tier II/III ownership, or retroactive reward eligibility. Realm III/IV are not grandfathered.
4. New world traversal enters an available permitted biome at its actual new frontier (first floor if uncleared), or farms its own actually cleared floors. The old route remains distinct; old floor 200 has not been reset to Verdant Hollow. A legacy permit may allow visiting an earlier-established biome before its new preceding boss is cleared. This is an explicit compatibility exception to new-account progression, not a global skip rule. Reconciliation of previously earned guardian rewards and legacy realm clearance is a separate A2/A3 design decision.
5. Expanded boss clear events unlock the next biome only when its predecessor's 200-floor prefix is complete. Realm boundary guardian takes precedence over biome/major/elite/miniboss classification. Separate per-biome progression allows grandfathered biomes to progress independently without marking skipped biomes as cleared. New players have only the first biome. No mandatory reset on entering a new realm. Optional prestige mechanics are unchanged in the legacy runtime; future expanded prestige integration must preserve permanent unlocks (not implemented here).
6. A supplied **playable content boundary** limits traversal independently of world topology. Even a migrated cap player cannot enter unfinished content. If a frontier hits the boundary, hold on the cleared floor in farm mode; a later content expansion can resume the next floor. Realm I target cap = 1000 only after all its encounter data is implemented and tested. Tests use smaller and full synthetic caps; actual alpha content availability is not declared.
7. The internal trusted combat event must exactly match the active push frontier and milestone kind. First clear returns a stable event ID (expanded-floor-NNNN) once; repeat clear returns no new event. This module does not authenticate externally supplied combat results or grant loot/relics/cores/items. A2 must atomically persist combat rewards, actual account mutation and first-clear state together, not use the candidate event as a separate public reward button.

## Examples (expanded portal access only)
| Legacy lifetime cleared | Legacy original evidence | Grandfathered entry permits |
|---:|---|---|
| 0 | Fresh Verdant Hollow | 1, floor 1 |
| 20 | Verdant Hollow cleared, Ironroot reachable | 2, entry 201 |
| 52 | Ashen Barrens reached | 3, entry 401 |
| 100 | First legacy realm cleared | 6, entry 1001 |
| 200 | Shattered Expanse cleared | 10, entry 1801 |

A player at legacy floor 200 still has legacy floor 200, and the new map retains the corresponding Shattered Expanse access at expanded entry 1801 if its content has actually been enabled. These are not equivalent floor clear numbers.

## Storage, isolation, rollback
- Candidate key: `everforge01-alpha-world-v1` (prototype only). Existing `everforge01` is read, never overwritten or deleted. Migration is idempotent if the source bytes match; if the source changes or candidate is malformed, fail closed and preserve both.
- Envelope stores exact initial export plus a read-only parsed account copy, independent world state and revision counter. It contains no active second playable economy. Account mutations deliberately rejected until A2 introduces a single authoritative account and route-specific transient combat state, offline accounting and portable migration/rollback rules.
- Each candidate transition writes one complete envelope via one localStorage setItem; failure returns no successful clear event. Repeated/replayed first-clear events do not generate a new event. Source change/stale revision checks are fail-closed. The browser wrapper requires secure-context Web Crypto for hashing and origin-scoped exclusive Web Locks for alpha writes; absent locks imply read-only inspection/export. Node core storage tests use an in-memory Storage double; actual multi-tab browser lock tests remain pending.
- The old production runtime does not participate in the alpha lock; original-source edits are detected before alpha writes, not merged automatically. Never run live production combat in an alpha integration test. Export original and candidate before migration. The duplicate export can exceed storage quota; failures leave existing saves unchanged. No automatic cross-version merging.
- Rollback now means use unchanged original v0.4.3 save (or exact exported original). Once A2 permits new account progression, rollback to old runtime cannot be assumed to retain new-only content; require explicit compatibility/backup plan before release.

## Approval / remaining decisions
This conservative two-route/legacy-biome permit policy is a development decision, not explicit user approval of a final player-facing legacy campaign. Review if a different transition is desired. No new currencies, drop probabilities, XP curves, enemy power or reward schedules are assigned. Need live integration with shared equipment, route switching and offline processing, real browser/iPhone Safari smoke, real-world save format validation (with a backed-up, explicitly supplied export only), balanced content and legacy boss equivalence review. No runtime or deployment changes in this phase.
