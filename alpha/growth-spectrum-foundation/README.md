# A4a/b — natural growth and spectrumization
User explicitly chose temporary opt-in equal-budget growth trial profiles and preservation of current rarity retention. Isolated candidate built from exact pinned A3c/d HTML. No production deployment, graphic or economic changes.

## Implemented
- Default weapons retain the previous +1 natural Attack per earned level. Players may pause and select Balanced, Attack focus or Discipline focus. Exactly one natural point per earned level if a profile attribute is not capped, separate from existing SP. Growth family and branch distribution, hybrid weights, persistent cursor, no backfill, no reroll/reset on focus change, no retroactive growth changes; see BALANCE. Existing name, identity, ordinary stats, mastery, refinement, SP, abilities and saves retained. Standard can be selected again.
- Same-category spectrumization unchanged mechanically: +5 donor minimum, unlocked and unequipped, normal ability fusion and refinement refunds. Source generation metadata tagged for newly extracted weapon crystals; legacy untagged weapon crystals imply generation 1. Existing normal stat yield and 35–55% retention preserved. Explicitly exclude separate inherited/dormant/legacy/refined/mastery fields by reading ordinary stats only. Actual inheritance records/awakening not yet implemented.
- Cross-generation compatibility pure testable preview and transfer plan: 100% same generation, 60% one lower, 30% two lower, 15% three lower; down-transfers allowed subject to caps. Assumed 100% down-transfer interpretation and integer debit rounding documented as provisional. Actual generation 2–4 weapons and crystals still intentionally rejected in candidate saves. No drop or recipe policy. Source crystal rank/ability rules unchanged.
- Save version 30007, previous candidate exports explicitly supported. Trial focus and crystal provenance tags cannot be exported backwards safely. Original save bytes/checksum preserved; no production key.
- Rebuild on repository root with Node:
```sh
node alpha/growth-spectrum-foundation/build.cjs --check
node alpha/growth-spectrum-foundation/test_growth.cjs
node alpha/growth-spectrum-foundation/test_rarity_regression.cjs
node alpha/growth-spectrum-foundation/test_boot.cjs
node alpha/growth-spectrum-foundation/simulate_fresh.cjs
```
Serve via localhost; open isolated index.html. Actual browser gate remains blocked.
