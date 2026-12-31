# H01 — verified source and state integrity checkpoint
Date: 2026-12-30. Development only, not deployed.
Parent: consolidated gameplay branch commit 3c7a76ebc868c0290360d9d4499109fbfbf66ca7. The original Phase05B and all historical/artwork files remain immutable. This sibling candidate is the continuation point for Phase06A, not a replacement for production.
 
## What changed
A focused save/runtime safety patch: reject malformed encounter and bestiary payloads, combat numerics and booleans, inventory display names, invalid chosen legacy traits, and malformed learned/active abilities **before** migration or import can replace the primary data. Reject invalid data for recovery, not silently remove progression. An invalid in-memory trait renders a recovery hint rather than throwing. Legacy identity display text is escaped; fallback enemy profiles no longer consult inherited object keys. No game-content expansion, names, drop rates, cap formulas, progression adjustments, equipment slots, tier gates or save version changes.

## Verification
- Original exact Phase05B: 2,196 historical adapted checks passed; new H01 tests demonstrate 32 failing assertions (15 malformed-payload cases accepted across import/boot, plus 2 UI defenses); 16 control/compatibility assertions passed.
- H01: 2,196 adapted historical + 38 writer/foundation + 75 Tier II + 59 hybrid + 18 balance + 48 H01 = **2,434 passing assertions, 0 failures** (overlapping coverage; not 2,434 independent scenarios). The historical adapter bypasses physical writer arbitration for old suites; dedicated writer tests use mock locks/storage. Three legacy saves were generated from archived runtime code, not real user data. 
- Real Chromium browser smoke was attempted but could not launch (missing /usr/lib/chromium/chromium). A runnable local-only browser smoke script is provided but unverified. Actual Safari, iPhone PWA, browser quota, lock handoff, fresh-to-F200 progression and full balance remain release blockers.

## Retained contracts and subsequent work
Read [SAVE_SCHEMA.md](SAVE_SCHEMA.md), [BALANCE.md](BALANCE.md), [CHANGELOG.md](CHANGELOG.md), [CHECKPOINT.md](CHECKPOINT.md) and [TESTS.md](TESTS.md); existing baseline [Phase05B](../phase-05b/README.md), [Tier II](../phase-04f/BALANCE.md), and [H00 register](../../consolidation/H00/STATUS_AND_DECISIONS.md) still control approved scope. Next Phase06A equipment-slot schema/migration, before adding new armor/accessories. Keep existing design alternatives and old names until deliberate reconciliation. No sprites or production release.
