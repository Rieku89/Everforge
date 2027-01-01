# Alpha A1 — world topology, progression and migration foundation

A playable-alpha development component, **not a release and not connected to the live game**.

Four realms, five biomes per realm, 200 floors per biome, two 100-floor regions and exactly one encounter classification per floor (highest milestone wins). Stable IDs, bounds and preliminary region names; no combat stats or reward schedules. A realm guardian is also the biome endpoint. Regular means no milestone boss, not one enemy per floor.

## Implemented in this candidate
- `world.cjs` / `registry.json`: topology and independent legacy coordinate lookup.
- `progression.cjs`: per-biome contiguous progress, actual first-clear events, portal access, farm/push and explicit playable content boundary.
- `legacy-core.cjs` / `legacy-preflight.cjs`: lossless schema-specific legacy inspection.
- `migration-core.cjs` / `migration.cjs`: lossless isolated envelope, revision checks, idempotent storage adapter, original rollback export.
- `browser-bridge.cjs` / generated `world-browser.js`: shared rules with browser Web Crypto and exclusive Web Locks; no UI or gameplay integration.
- [Policy](MIGRATION_POLICY.md), [save schema](SAVE_SCHEMA.md), [balance note](BALANCE.md), [tests](TESTS.md) and [changelog](CHANGELOG.md).

The 200-floor original expedition and full account snapshot are preserved; independent new biome entry access is grandfathered based on legacy lifetime, never by multiplying floors or fabricating kills/rewards. Candidate initializes on the legacy route. No mandatory reset, no new reward, no existing save key overwritten. The provisional alpha key is used only by the isolated tested adapter.

## Run tests
```sh
node alpha/world/test_world.cjs
node alpha/world/test_legacy_preflight.cjs
node alpha/world/test_progression.cjs
node alpha/world/test_migration.cjs
node alpha/world/build-browser.cjs --check
node alpha/world/test_bundle.cjs
```
Actual browser harness: `node alpha/world/test_browser.cjs` with Playwright and Chromium installed. Blocked in current environment before launch. See TESTS.md and A1_TEST_RESULTS.txt.

## Next integration gate
Build the bounded playable Realm I slice, beginning with Verdant Hollow. Connect actual encounter tables, power/reward formulas, combat completion, portals, mobile controls, account transactions and old/new route-specific offline lifecycle. The isolated account snapshot is deliberately read-only; no live migration until one canonical player account and atomic gameplay reward persistence are implemented. Review grandfathered navigation and legacy guardian-reward equivalence, test the real browser and iPhone/Safari, and retain verified rollback source. No releases/ changes or deployments in A1.
