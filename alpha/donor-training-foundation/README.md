# A4e/f — Weapon EXP allocation and donor training
Isolated playable candidate built from pinned A4a/b runtime; A4c/d inheritance/legacy fixtures remain separate. No production or artwork changes.

- Adjustable combat-role or equipment-slot Weapon EXP split. Default is original 80% fighting / 20% standby; single weapon receives 100%. Pause to change allocation. Presets 80/20, 50/50, 100/0, 0/100 and whole-percent custom input. Armor/accessory EXP and ordinary/mastery/refinement rules unchanged.
- User-authorized temporary unlock after the actual first miniboss clear. Paused queue setup from unlocked, unequipped weapons; four objective types: current level, rarity, raw attribute and predicted spectrum crystal stat yield. Supports reorder, removal, per-entry kills/credited EXP/offline EXP and completion status.
- Queue start only on actually cleared farming floors, with nonzero standby allocation. Primary fights, secondary exclusively rotates; saved strategy and fallback loadout restored on stop, completion, manual-upgrade requirement or defeat. Starting/stopping resets the unfinished encounter (no reward). Rotation occurs after a rewarded kill. Queued weapons and original fallback protected against selling, ordinary fusion and spectrumization. Completed entries remain protected until removed. No auto purchase, destructive action, synthesis or evolution.
- Offline training opt-in (off by default). Enabled uses same bounded catchup path and completion rules; disabled restores fallback before normal offline farming. No extra time or rewards.
- Save 30008, separate storage and lock, explicit prior export imports. Old data unchanged; no backward conversion. No final unlock, higher-tier acquisition, named queue presets or primary/active rotation.
- Build and exercise from repository root:
```sh
node alpha/donor-training-foundation/build.cjs --check
node alpha/donor-training-foundation/test_training.cjs
node alpha/donor-training-foundation/test_growth_regression.cjs
node alpha/donor-training-foundation/test_rarity_regression.cjs
node alpha/donor-training-foundation/test_boot.cjs
node alpha/donor-training-foundation/simulate_fresh.cjs
```
Serve via localhost; open the isolated HTML. Real browser/mobile verification still required.
