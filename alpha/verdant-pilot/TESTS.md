# A2 — verification

Rebuild comparison: `node alpha/verdant-pilot/build.cjs --check` passed. Pinned production baseline verified by SHA-256. Original regression suite rerun independently: 168/168 checks (BASELINE_RESULTS.txt).

Pilot Node VM with DOM/storage/timing mocks executes the actual generated HTML script. 10 suites passed (TEST_RESULTS.txt), covering manifest shape, fresh boot/isolation, all starter combat, milestones 10/50/100/150/200, exactly-once first clear, farm/push gating, save failure rollback, offline replay/reload/import guard, offline failure, malformed storage, and actual synthesis/evolution. The harness uses synthetic time and accounts, not real player saves. Some assertions inject high stats or a core to reach the relevant mechanic.

Deterministic simulated combat (SIM_RESULTS.txt): 104169 ticks through 200 floors using intentionally overpowered grade4/refined/mastery stats; no defeats, 20 first-clear cores, farm mode at cap. Three 60-minute fresh scripted play samples reached 21–26. Do not treat the injected stress build as a normally attainable time-to-clear.

## Not yet verified
Real Chromium launch previously blocked by missing browser executable. Actual rendering, input/click interactions, physical iPhone/Safari, multi-tab storage conflicts, full fresh-account progression, repeated long offline sessions, actual save migration and end-to-end canonical portal/legacy reward handling remain outstanding. No production release or real save touched.

