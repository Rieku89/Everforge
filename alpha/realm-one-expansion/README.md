# A2c/d — Ashen Barrens and Frostveil Ruins

**Isolated development candidate, not production.** Built from pinned v0.4.3 and the verified 400-floor A2b dependency. Original route remains available to supported explicitly imported legacy exports. The previous candidates and production remain unchanged.

| Biome | Floors | Major boss | Guardian |
|---|---|---|---|
| Verdant Hollow | 1–200 | unchanged | unchanged |
| Ironroot Mines | 201–400 | Ironroot Sentinel (300) | Crystal Excavator (400) |
| Ashen Barrens | 401–600 | Ashen Ravager (500) | Cinder Tyrant (600) |
| Frostveil Ruins | 601–800 | Walking Bastion (700) | Frostveil Sovereign (800) |
| Hollow Citadel | 801–1000 | not implemented | not implemented |

Cinder Flats/Furnace Basin and Snowbound Crossing/Buried Halls give the outer/inner region boundaries. 39 normal species and 80 milestone encounters total, including 20 new normal species and 40 milestones. First 400 floor rows and formulas match A2b exactly. Source records are in bestiary-source.json; larger recovered master catalog and preview metadata in design/recovery/2026-12-31/. No sprites or art changes. All new tuning is provisional.

Fresh and grandfathered access use prior A1 rules. Travel pauses combat; cleared floor eligibility is real per-biome clear state, not grandfathered entry. A numeric floor input replaces the long farming select; rejects invalid, future and inaccessible floors, supports any genuinely cleared floor. Supports explicit prior A2b import, A2 pilot and supported v0.4.3 JSON. New storage key, shared resources, independent route progress, exact original source backup, full-session Web Lock and transactional milestone/offline writes retained.

From repository root with Node.js:
```sh
node alpha/realm-one-expansion/build.cjs
node alpha/realm-one-expansion/build.cjs --check
node alpha/realm-one-expansion/test_expansion.cjs
node alpha/realm-one-expansion/test_boot.cjs
node alpha/realm-one-expansion/simulate_stress.cjs
node alpha/realm-one-expansion/simulate_extended.cjs
```
Serve via a test-only static server on localhost, then open /alpha/realm-one-expansion/index.html. Browser gate: test_browser.cjs with Playwright and installed Chromium. Export candidate backups before any replacement or reset. No production release, real browser/Safari pass, final economy, full natural route or live migration policy yet. Next: Hollow Citadel and whole-Realm-I gate.
