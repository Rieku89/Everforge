# H01 verification evidence
Original historical runner and adapters are preserved in phase-05b, and ran against the exact source first. To reproduce candidate historical suite without editing old source: copy the repository to a disposable directory; copy phase-05b-h01/index.html over phase-05b/index.html **only in the disposable copy**; from its root run `node development/gameplay-first/phase-05b/regression_runner.cjs`. Historical adapter is designed for that exact path. Original baseline / patched historical logs are baseline-historical-results.txt and historical-results.txt.

From repository root:
```sh
p=development/gameplay-first/phase-05b
h=development/gameplay-first/phase-05b-h01
node "$h/integrity_test.cjs" "$p/index.html" # expected 16 pass / 32 fail, original
node "$h/integrity_test.cjs" "$h/index.html" # 48 pass / 0 fail
for t in phase04b_test.cjs tier_test.cjs hybrid_test.cjs balance_probe.cjs; do
  node "$p/$t" "$h/index.html"
done
node "$h/browser_smoke.cjs" # needs Playwright and working Chromium; not yet verified
```

| Historical suite | Baseline passed | Candidate passed |
|---|---:|---:|
| Release | 168 | 168 |
| Foundation | 23 | 23 |
| Atomic forge | 23 | 23 |
| Remaining transactions | 250 | 250 |
| Lifecycle | 53 | 53 |
| Auto farm | 50 | 50 |
| Adaptive | 47 | 47 |
| Soak | 45 | 45 |
| Advanced | 774 | 774 |
| Grade | 105 | 105 |
| Roster | 563 | 563 |
| Balance | 95 | 95 |
| Total | 2196 | 2196 |

Targeted candidate: writer 38, Tier II 75, hybrid 59, balance probe 18, H01 48; aggregate 2,434 passes. Counts can overlap. There were no candidate failures. Original 32 failures specific to new H01 assertions were intentionally reproduced, not old suite regressions. Early archive fixtures derive from user project-source Everforge_Cumulative_Checkpoint_v0.2.1 ZIP history HTML; generator records SHA256 per source and uses deterministic random seed and 80 simulated seconds then a paused save. Timestamp normalized only for fixed test clock. Fixture file is synthetic test data; no real player save collected. Browser launch failed before page execution (browser-results.txt), so no browser assertions passed or failed. Script is only proposed test infrastructure. No release/deployment authorization implied.
