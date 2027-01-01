# A2b — World integration and Ironroot Mines

**Isolated development candidate, not a production release.** Supersedes the Verdant pilot only for continued alpha development. Both previous candidates and production remain untouched. Built reproducibly from pinned v0.4.3 and the verified A1/A2 modules.

- Expanded route: Verdant Hollow 1–200 and Ironroot Mines 201–400 (Abandoned Workings 201–300, Deep Excavations 301–400); unchanged Verdant encounter records, 8 added regular species and 20 added ranked milestones. Named major boss Ironroot Sentinel (300), guardian Crystal Excavator (400). Ashen Barrens remains unavailable.
- Original v0.4.3 route (all original 200 floors) exists for supported, explicitly imported legacy JSON exports. Original names, encounter tables and optional original-route prestige remain. One shared account, inventory, gold, materials, cores, abilities, mastery, refinement, relics and artifacts; separate route positions, partial encounters, per-route bestiary and efficiency data. Legacy lifetime grants A1 navigation permits but no new clears.
- Fresh new accounts cannot enter Ironroot until Verdant guardian defeat. Grandfathered imports with prior legacy floor 20 cleared can visit Ironroot without claiming earlier expanded clears or rewards. Return travel pauses combat; only genuinely cleared expanded floors can be farmed. Resuming the other route preserves stored position, encounter and count; explicit travel may reset the in-progress encounter. HP and resources remain shared. 
- Supported uploads: current v0.4.3-schema legacy export, previous A2 Verdant pilot export or A2b candidate export. Explicit replacement of the isolated account only; export current test checkpoint first. No production storage is read or written. Original legacy export preserved byte-for-byte, SHA-256 verified at startup/import; exported separately. Candidate schema incompatible with production by design.
- Web Locks required on a secure origin (localhost qualifies) for full-session exclusive write ownership. Second tab/unsupported browser fails closed. Pilot key is unrelated to production and prior alpha keys. Actual browser lock behavior not verified because Chromium executable absent.

## Rebuild and tests
From repository root, Node.js 18+:
```sh
node alpha/world-integration/build.cjs
node alpha/world-integration/build.cjs --check
node alpha/world-integration/test_integration.cjs
node alpha/world-integration/test_boot.cjs
node alpha/world-integration/simulate.cjs
node alpha/world-integration/simulate_extended.cjs
```
To test locally, serve repo from a local static HTTP server (e.g. `python -m http.server 8080`) and open `http://localhost:8080/alpha/world-integration/index.html`. Use a test origin, synthetic or intentionally exported backup file only. Real browser gate: `node alpha/world-integration/test_browser.cjs` with Playwright and an installed Chromium; set CHROMIUM_PATH if needed. Do not deploy incomplete candidate.

## Next
Extend to Ashen Barrens + Frostveil Ruins in next double batch. Real browser/Safari gate, full natural progression and final acquisition/reward matrix, legacy equivalence, optional expanded prestige and actual live migration policy remain open.

