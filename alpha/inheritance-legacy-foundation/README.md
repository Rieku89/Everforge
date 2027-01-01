# A4c/d — inheritance reserve and legacy ability foundation
This isolated domain sandbox is the next gameplay checkpoint, not a new playable release. The previous A4a/b HTML and version 30007 save remain the latest gameplay candidate. Actual Tier II–IV items and guardian acquisition are not available yet. User explicitly authorized confirmed 65%/40% transfer with consumed donors and temporary awakening/legacy potency **fixtures only**, not activation on real player items.

## Implemented and tested in the separate sandbox
- One-time inheritance preview and transaction: strictly lower Tier donor, ordinary stats at 65%, existing inherited reserve at 40% (awakened and dormant included). Donor consumed only on transaction commit. No extra natural-stat copy, ordinary ability transfer, refinement or mastery transfer. Recipient's normal equipment, mastery, traits, identity, learned abilities and ordinary stats remain independent. Protect locked/equipped donors and locked recipient, pause, no repeated inheritance, stale preview/receipt guards, no partial mutation.
- Separate immutable reserve total split into awakened and dormant by current level/rarity. Explicit temporary monotonic allowance table and derived integer partition, no loss/relock on tested evolution, preserved through fixture prestige. No effects applied to actual combat. Active contribution preview returns only current fighting weapon's awakened stats and legacy slot.
- Dedicated symbolic legacy ability slot. 18 distinct family/identity fixture signatures (not canon names or final powers), donor rarity potency units, choose donor's own signature or carry an existing ancestral signature, or none. Cross-family choice, history and source provenance retained; selected signature separate from normal ability/fusion and spectrum extraction. Carry does not automatically increase potency. Ability effects not established; no actual damage multiplier or new normal ability.
- Explicit test-only state and event replay with policy hash, stable fixture IDs, stale preview hash, one-time receipts and donor consumption history. Read-only live preflight verifies A4a/b account and identifies why higher Tier inheritance is unavailable. No game save mutation or new production key/schema.
- Same/higher Tier, replay, wrong identity, invalid tag, malformed state, overflow and old crystal/fusion exclusion checks. 11 new fixture suites, previous 7 A4 and 7 rarity regressions and 4 mocked boot checks pass. Reproducible lineage simulation three transfers, 18 awakening endpoints with replay. No new full runtime/browser test because gameplay bundle unchanged and prior browser launch remained blocked.

## Reproduce
From repo root:
```sh
node alpha/inheritance-legacy-foundation/test_inheritance.cjs
node alpha/inheritance-legacy-foundation/simulate_lineage.cjs --check
node alpha/growth-spectrum-foundation/build.cjs --check
```
See BALANCE, SOURCE_AUDIT, SAVE_SCHEMA, TESTS, CHANGELOG. Next allocation and donor automation, then gear slots and armor. Do not activate until higher Tier inventory, acquisition, awakening allowance, actual legacy effects, refund/normal ability rules, real browser and migration have been reviewed.
