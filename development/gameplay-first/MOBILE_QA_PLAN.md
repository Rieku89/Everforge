# I11 — Mobile QA plan
2026-12-30. Preparation only. Baseline phase03c; phase02d browser gate and RELEASE_BLOCKERS.md remain open. Production v0.4.3 untouched. No hosted candidate verified or tests executed here. Use isolated preview origin, disposable fixtures and exported backups; never deliberately corrupt, race, delete or import over real player saves. Record candidate commit/blob, URL, device/iOS/Safari version, mode, viewport, fixture ID, expected/actual, screenshots and pass/fail/blocked. Never count synthetic checks as real-device passes.
## Cases
| ID | Scenario | Expected | Priority |
|---|---|---|---|
| M01 | Fresh Safari load, each starter family | Choose once, valid starting equipment and combat | P0 |
| M02 | Portrait narrow screen, all tabs | No clipped controls or inaccessible content | P1 |
| M03 | Landscape and rotate during combat | Layout reflows, no unintended action or progress reset | P1 |
| M04 | Touch targets, numeric inputs, keyboard, scroll | Controls reachable, no accidental destructive tap | P1 |
| M05 | Add preview to home screen, launch | Correct origin/version, standalone navigation | P1 |
| M06 | Reload and close/reopen Safari | Saved state retained, no duplicate rewards | P0 |
| M07 | Close/reopen standalone PWA | Verify actual storage behavior; do not assume Safari shares save | P0 |
| M08 | Export and import disposable save | Valid roundtrip, compare equipment/resources/progress | P0 |
| M09 | Invalid/corrupt import on disposable fixture | Reject safely, retain prior valid state | P0 |
| M10 | Legacy compatible save migration | Preserve names, equipment, attributes, lifetime progress | P0 |
| M11 | Advanced rarity migration and backup | Verified compatible backup before incompatible transition; advanced-only import limitations disclosed | P0 |
| M12 | Manual combat, pause/resume, route selection | No combat while paused, correct floor and enemy | P0 |
| M13 | Two weapons, four strategies | Next encounter selection, 80/20 or solo100 base EXP | P1 |
| M14 | Auto Farm goal/ceiling | Cleared floors only, safety stop, goal eligibility | P0 |
| M15 | Adaptive boss disabled/enabled | No forbidden boss attempt; ceiling and retry honored | P0 |
| M16 | Background 1/5/30 minutes running | Correct elapsed simulation, no replay | P0 |
| M17 | Background while paused | No combat rewards | P0 |
| M18 | Offline longer than displayed cap | Cap respected, no excess replay | P0 |
| M19 | Background, screen lock, app switch, interrupted catch-up | Consistent persisted result or explicit recovery | P0 |
| M20 | Synthesis and evolution | Correct costs/caps, preserve expected investments | P0 |
| M21 | Spectrumization eligible +5 donor | Exact preview/yield, donor consumed once, references valid | P0 |
| M22 | Locked/equipped/ineligible donor | Rejected, no resource loss | P0 |
| M23 | Crystal transfer and fusion | Category/rank/cap/SP rules, no duplicate donor | P0 |
| M24 | Mastery/refinement | Correct cap eligibility, costs and retention | P1 |
| M25 | Presets after inventory removal | No wrong item equipped or stale references | P0 |
| M26 | Prestige eligible/ineligible | Correct relics/reset, retained equipment/lifetime, no double award | P0 |
| M27 | Real storage quota failure on isolated origin | No partial mutation or false success; recovery verified | P0 |
| M28 | Two cooperating sessions, stale intent and concurrent writes | No silent overwrite; stable IDs/writer bridge prerequisite | P0 |
| M29 | Old client versus new candidate, isolated origin | Document compatibility limitation; no unsafe promotion | P0 |
| M30 | Network loss/reconnect and PWA cached version | Explicit version, no stale incompatible write | P0 |
| M31 | Fresh-to-F200 continuous playthrough | Actual progression without injected stats; log walls/time/costs | P0 |
| M32 | Future Tier II claim/inheritance/repeat guardian | Blocked until implemented; exactly-once entitlement and donor consumption | P0 |
## Execution order
A smoke M01–07, M12; B save/recovery M08–11, M27–30 (isolated); C gameplay M13–15, M20–26; D offline M16–19; E long progression M31; F future feature M32. Stop immediately on save loss, wrong donor, duplicate reward, incompatible write or unrecoverable launch. Record reproducible steps and export fixture if safe. Do not clear production website data. P0 failure blocks promotion; P1 requires resolution or explicit documented acceptance. Browser/PWA installation alone is not release approval. Actual Safari/PWA storage sharing must be measured, not presumed.
## Evidence template
Candidate / URL / device / OS / browser or PWA / fixture / case / steps / expected / actual / status / evidence / issue / retest commit. All 32 cases currently NOT RUN (M32 blocked by implementation). No deployment or game changes. Next I12 alpha acceptance and handoff.
