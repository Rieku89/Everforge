# A5a/b — equipment slots and bounded armor foundation
Isolated playable candidate 30009 built from exact A4e/f HTML. Recovered verified prior 06A and 06B.1/2 source from the separate consolidated gameplay branch; do not revert newer Realm I, six-family trial, growth or donor automation.

- 13 stable slots, eight released: primary/secondary, torso/legs, head F15, Ring I F20, hands F25, feet F35. Other five are reserved; no belt. Current actual lifetime clear count (max actual expanded clear total and legacy lifetime) drives gates, not floor position or access permits.
- Original 3 helmet and 3 glove IDs, prices, material recipes, level cap and exact effects recovered. Prior approved labels applied for display only; original stored names and catalog IDs unchanged. User authorized temporary F35 boot profiles, 3 existing catalog identities; no auto drops, full sets, or recipes for unreleased gear. Paused acquisition, equip/unequip; no mandatory purchase.
- 27 prior sets / 135 original stable set members, 54 accessory/54 ingredient source records in original copy, and separate 24 later realm armor descriptions. Earlier and later sets are not merged/mapped or counted as simultaneously obtainable. Nine pilot armor pieces active. Membership display only; no set bonus, full set completion incentives or collection denominator. 
- Dedicated bounded head/hands/feet training, ordinary 40% base armor EXP, independent +10 cap, no SP/mastery/generic armor passive, refinement, trait, evolution, ability, destruction or transfer. Existing torso/legs and weapon/accessory behavior retained. Offline uses same combat loop; donor queue cannot change slots.
- Separate v30009 save/Web Lock, explicit compatible prior alpha export readers, no backwards conversion. Cross-branch consolidated v3/v4 player saves are not silently migrated into this new alpha; preserve them and reconcile explicitly before release.

Rebuild/run from repository root:
```sh
node alpha/armor-slot-foundation/build_registry.cjs --check
node alpha/armor-slot-foundation/build.cjs --check
node alpha/armor-slot-foundation/test_armor.cjs
node alpha/armor-slot-foundation/test_training_regression.cjs
node alpha/armor-slot-foundation/test_growth_regression.cjs
node alpha/armor-slot-foundation/test_rarity_regression.cjs
node alpha/armor-slot-foundation/test_boot.cjs
node alpha/armor-slot-foundation/simulate_fresh.cjs
node alpha/armor-slot-foundation/simulate_pilot_pacing.cjs
node alpha/armor-slot-foundation/simulate_armor_budget.cjs
```
Real browser and actual device gate remain blocked. No production, graphics, or final drop/crafting matrix changes.
