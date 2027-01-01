# A1 foundation test report

Verified exact v0.4.3 index SHA-256 9605de43c00965cfb7c965898d8ed390e9d4bd6105f3ac66afcab60755d6e0bc (Git blob 91e3e25909c2760597fab563370988ea9dc6015b). Original suite rerun: 168/168 gameplay assertions pass.

Run from repository root:
```sh
node alpha/world/test_world.cjs
node alpha/world/test_legacy_preflight.cjs
node alpha/world/test_progression.cjs
node alpha/world/test_migration.cjs
node alpha/world/build-browser.cjs --check
node alpha/world/test_bundle.cjs
```
Results: topology checks 4000 floors / 20 biomes / 40 regions and 200 legacy coordinates; legacy preflight passes; nine progression suites (all 201 legacy lifetime values and all 4000 new clear events, replay, caps, out-of-order permitted progression and malformed state); nine migration suites (including actual baseline-generated synthetic fixture, exact original preservation, idempotent migration, failure atomicity under storage double, stale revision, corruption and changed source); five bundle suites in Node VM with real Web Crypto and simulated Storage/Web Locks; deterministic browser bundle verified. See A1_TEST_RESULTS.txt.

Real browser attempt: `node alpha/world/test_browser.cjs` on local Chromium/Playwright. Blocked before browser launch because /usr/bin/chromium is present only as a wrapper and /usr/lib/chromium/chromium is missing. Browser harness retained for a machine with Chromium and Playwright; set CHROMIUM_PATH if needed. No actual Chromium / Safari / physical iPhone tests passed in this task; no gameplay UI or offline integration tests for alpha. Test bundle does not substitute for real browser behavior. Original baseline tests are Node simulation tests, and the current production is unchanged. No real player data inspected.

Browser test harness uses a fresh local HTTP origin, fresh context and synthetic save only; will exercise real localStorage, secure-context Web Crypto, reload, exact export, quota failure injection, replay, stale revision, legacy source changes. No deployment.
