# Gameplay audit 02A — combat and farming
Read-only inspection of main START_HERE.md and candidate releases/v0.4.4/index.html (blob 238daad648ef6997f6ea3a1ddc135109bff3cb25).
## Implemented
- farm(f): integer cleared floor only, starts running, resets enemy/count.
- push(): starts at cleared+1, reward() automatically advances on floor clear; stops at MAX_FLOOR. spawn() selects bosses only in push after required encounters.
- Start/Pause toggles running. Manual is weapon strategy, not manual encounters. Adaptive/Aggressive/Defensive/Manual choose equipped weapon; Adaptive prioritizes defensive forecast below 60% HP.
- tick(.2) handles combat; enemy attacks every 2s; reward() sets 2s wait. Defeat restores HP, retreats to max(1,cleared-2), switches to farm, waits 5s.
- catchup() reuses tick(.2) for capped elapsed time if running and chosen. Base cap 21600 seconds plus artifact, ability and armor bonuses. Hidden foreground loop stops; visibility return invokes catchup.
- effRanked() ranks stable historical floor rates by goal, then defeats and floor. No automatic floor selection in inspected flow.
## Proposed, not implemented in inspected flow
Separate farming policy from weapon strategy. Reuse farm/push/start/pause; manual encounter mode, adaptive floor switching, configurable limits/objectives and boss permission need new logic. Preserve existing retreat and offline behavior until explicitly revised. Movement is cosmetic and must not add simulation delays.
## Candidate defect
checkUpdate() in v0.4.4 compares version against [0,4,3], so a hosted version.json reporting 0.4.4 is treated as newer than itself. Static source finding; reproduce and correct before promotion, then reverify candidate. No patch made.
## Next
Audit equipment and irreversible transactions, then behavioral tests and release gates. No runtime or save changes; no deployment.