# Phase 06A — actual verification record

Final candidate index.html blob 50846d4e60cb034c3ddfeeac3610220e1bac0e21. All runs isolated, no actual player save. Source exact SHA256 f7f41420f0c9af1da565411a7568141853522929214a7edc61874ae4b90ed21a.

| Suite | Passed |
|---|---:|
| Historical release | 168 |
| Historical foundation | 23 |
| Historical atomic | 23 |
| Historical remaining | 250 |
| Historical lifecycle | 53 |
| Historical Auto Farm | 50 |
| Historical Adaptive | 47 |
| Historical Soak | 45 |
| Historical advanced | 774 |
| Historical grade | 105 |
| Historical roster | 563 |
| Historical balance | 95 |
| Historical subtotal | 2,196 |
| Dedicated writer/foundation | 38 |
| Tier II | 75 |
| Hybrid | 59 |
| Balance probe | 18 |
| H01 integrity | 48 |
| New slot tests | 95 |
| Total passing assertions | 2,529 |

Zero failures in final candidate. Assertion counts have overlapping coverage; not independent distinct scenarios. New slot cases include registry/gates, all 189 locked future IDs, catalog crosslinks and legacy category caps; actual H01 v2/v3/v4 account creation/import/migration and backwards reads; historic v1/v2 archived fixtures; exact backup and failed write/reentry rollback; corrupt slot/type/preset/locked categories and duplicate gear, distinct ID stable mapping after swap, inventory reorder/consumption, legacy alias compatibility, armor evolution, 120s online+offline gameplay parity, exports. These tests check exact state/primary rollback and explicit metadata; no stripping for dedicated slots.

Initial integration run with unchanged older historical runner (see initial-diagnostic-excerpts.txt) failed differential assertions because old sources have no new slot schema/type metadata, and revealed a real introduction-order bug: assigning type inside item constructor occurred before a caller could set explicit armor part. Corrected by finalizing intrinsic type at validated attach/save boundary, after construction. New sibling regression_runner.cjs changes only the projection of the two new additive metadata fields in the prior existing historical normalization and saved-key comparison (plus comments). It retains every historical assertion and exact storage checks; dedicated writer/slot tests exercise metadata and actual rollback. Existing old runner and H01 unchanged. Full final historical logs in historical-results.txt. No skipped jobs or exclusion of failures; source hash verified separately.

## Reproduction
From repo root:
```sh
p=development/gameplay-first/phase-05b
h=development/gameplay-first/phase-06a
b=development/gameplay-first/phase-05b-h01
node "$h/slot_test.cjs" "$h/index.html" "$b/index.html" development/gameplay-first/phase-05c/future-equipment-catalog.json "$b/legacy-fixtures.json"
for t in phase04b_test.cjs tier_test.cjs hybrid_test.cjs balance_probe.cjs; do
  node "$p/$t" "$h/index.html"
done
node "$b/integrity_test.cjs" "$h/index.html"
```
For historical suite, copy repo to disposable folder; copy new phase-06a/index.html and phase-06a/regression_runner.cjs into disposable phase-05b paths (adapter expects that path); from disposable root run original path `node development/gameplay-first/phase-05b/regression_runner.cjs`. Do not edit archived tracked files. Browser executable remains absent (H01 launch failed; /opt/codex/browsers empty verified), so no real browser assertions rerun/passed, no Safari/PWA, physical iPhone, quota, actual competing writers or end-to-end natural fresh-to-F200. Existing writer harness uses controlled mock Web Locks and storage. No deploy.
