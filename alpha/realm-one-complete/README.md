# A2e/f — Hollow Citadel and whole Realm I audit

**Development candidate only; not approved for release.** Built from pinned production v0.4.3 and verified prior candidates. Completes expanded Realm I floor implementation without changing the original route, production URL, storage, or previous candidates.

| Biome | Floors | Midpoint boss | Endpoint |
|---|---|---|---|
| Verdant Hollow | 1–200 | unchanged | unchanged |
| Ironroot Mines | 201–400 | Ironroot Sentinel | Crystal Excavator |
| Ashen Barrens | 401–600 | Ashen Ravager | Cinder Tyrant |
| Frostveil Ruins | 601–800 | Walking Bastion | Frostveil Sovereign |
| Hollow Citadel | 801–1000 | Obsidian Warden | Hollow Monarch (realm guardian) |

The Silent Ward 801–900 and The Vacant Keep 901–1000 use 11 normal species from registered and recovered approved design records. 50 normal species and 100 milestones across the full realm (80 minibosses, 10 elites, 5 major bosses, 4 biome guardians, 1 realm guardian). First 800 rows and evaluated formulas unchanged. Hollow Toll is the previously approved expanded-route alias of Void Herald. The original route retains old names and mechanics.

Completion is derived from all five actual 200-floor clear prefixes: no extra reward, prestige, reset or automatic jump to Realm II. A grandfathered Citadel guardian victory alone is not full realm completion; the UI distinguishes it. This is a provisional completion-display decision; later realm acquisition/unlock design remains unfinalized. At the content cap, the player can farm actual cleared floors and return to any accessible biome. Realm II is visible as unavailable. Original optional prestige remains accessible only in the original route on migrated accounts.

New isolated schema/key accepts explicit supported v0.4.3, Verdant pilot, 400-floor and 800-floor candidate exports with original route progress and original backup digest intact. No production access. See SAVE_SCHEMA.md.

From repo root with Node.js:
```sh
node alpha/realm-one-complete/build.cjs
node alpha/realm-one-complete/build.cjs --check
node alpha/realm-one-complete/test_realm.cjs
node alpha/realm-one-complete/test_boot.cjs
node alpha/realm-one-complete/audit_world.cjs
node alpha/realm-one-complete/simulate_stress.cjs
node alpha/realm-one-complete/simulate_extended.cjs
```
Serve via localhost test origin to open /alpha/realm-one-complete/index.html. A real browser gate is provided in test_browser.cjs (Playwright + actual Chromium); not passed in this environment. Never deploy this candidate as production. Actual progress, attack growth, equipment acquisitions, balance, mobile Safari, and real migration still require work. Next A3 equipment foundation.
