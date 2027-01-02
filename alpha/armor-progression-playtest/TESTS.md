# Functional tests (not balance)
python build.py; node test_armor_progression.cjs; sha256sum -c DEPLOYMENT_SHA256SUMS.txt.
Tests cover exact 30011 migration and raw rollback backup, 45 purchase paths, 180 evolutions, class and gate enforcement, all five armor slots, mixed pilot/ordinary replacement, unequip, SP and material accounting, EXP and full save reload, invalid ID/slot/class validation. Browser checks must pass before production. Previous exhaustive progression/balance simulations intentionally not repeated at this system-wiring stage.

Additional functional checks passed refinement, armor abilities, mastery, and spectrum consumption on head/hands/feet. Browser purchase/equip/reload success and limited file-import blocker recorded in BROWSER_RESULTS.txt.
