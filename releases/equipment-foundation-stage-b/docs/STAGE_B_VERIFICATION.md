# Everforge Equipment Foundation — Stage B checkpoint
Date: 2026-12-29 (America/Denver). Status: isolated candidate hosted and Chrome QA passed; Stage B verification remains open, production promotion NOT authorized.

## Source and hosting evidence
- Retrieved authoritative Rieku89/Everforge START_HERE.md and verified main at 5659d1e6fe6496a4dbccefe3425cd09ce185687c before work. Production v0.4.3 recorded baseline index Git blob 91e3e25909c2760597fab563370988ea9dc6015b, SHA-256 9605de43c00965cfb7c965898d8ed390e9d4bd6105f3ac66afcab60755d6e0bc.
- Review branch: review/equipment-foundation-stage-b; immutable candidate commit 8528fb3c8bfa4abef8d56d2ecd053fe7116dc311 (22 verified blobs; release directory releases/equipment-foundation-stage-b/). Candidate index Git blob de5ac9f62388c197b80deef021f0d0fe0674908d, SHA-256 864584648796ffde7aebb8f4ba3cfeff82e97e24f3e39c0aec772ea098d05de6, SHA-1 1fb92f660eb87c0bd35210dbfc137c4797765f8f. Exact Stage A candidate; no gameplay changes or new production release number in Stage B. Unpromoted Weapon Atelier remains excluded.
- Isolated Vercel preview deployment dpl_9VCbWCR7Nw9wonUcqnyK8QPo7tW4, READY, target null (preview), no production aliases. Host: https://everforge-5g42ukycb-hernajt89-6947.vercel.app/ ; protected access requires an authenticated or temporary share URL (do not store share token in source/checkpoints). QA at /qa.html, synthetic fixture at /qa-fixture.json. All ten deployment source-file SHA-1 UIDs match local source, including exact stage A candidate, baseline rollback probe, runtime assets, version/manifest, runner and fixture. The first API submission with explicit "preview" target failed validation (400); omitted target successfully created nonproduction preview.
- Rechecked live alternate URL: deployment dpl_HLVLuNBZTTg9DpvbgG9gMRK2WQyS remains production with both everforge-rpg.vercel.app and everforge-rpg-hernajt89-6947.vercel.app. Neither aliased to preview. Production code, actual player saves and permanent URL not accessed for mutation. No production promotion or rollback. No main changes intended.
- Review branch stores design, balance, changelog, schema, tests, Stage A checkpoint, baseline/adapted/new/static logs and QA files. This Stage B record is intended as a branch-only documentation follow-up. Never promote entire preview directory: legacy probe, synthetic data and QA runner are review-only.

## Local Stage A inherited evidence
168/168 baseline, 168/168 adapted regression (one intentional recovery expectation change plus adapter), 115/115 Foundation assertions, 164 unique static handlers parse, 46 source fixtures. These are prior local results, not a new re-run. No balance formulas changed.

## Observed live browser results
Cloud Chrome 156.0.0.0/Linux x86_64, secure context, actual navigator.locks available. 13/13 runner checks passed:
1. Fresh account does not overwrite until actual starter button selected.
2. Legacy File input migration and exact verified pre-import backup.
3. Actual bag selection and spectrum button consumes only targeted stable item ID.
4. Export button creates actual JSON Blob and File input import restores identity; synthetic DataTransfer File, not OS-level picker.
5. Actual browser Web Locks reject second same-origin document and prevent attempted blocked writer save.
6. Lock handoff on closing first document; reload preserves IDs.
7. Responsive save controls at 320x640.
8. Responsive save controls at 390x844.
9. Responsive save controls at 844x390.
10. Responsive save controls at 1310x790.
11. Injected QuotaExceededError on main storage write rolls back equipment purchase without changing stored state or count.
12. Controlled isolated same-origin v0.4.3 downgrade and re-upgrade preserves original IDs, assigns ID to newly purchased legacy item.
13. Corrupt raw state remains unchanged until explicit restore; exact raw export retained.
Additional separate browser tabs (not iframes): candidate displayed synthetic floor 101, 9,900 gold, six items. Second tab correctly displayed save recovery/another-tab warning. Closed first tab and clicked reload in second; same floor, resources and six items appeared. This does not prove crash, OS background or PWA lock release.
Runner leaves ending synthetic fixture in its isolated browser context (despite runner introduction saying creates/removes accounts); refuses to run with existing account. It uses no real player data. Use clean preview context for repeated harness. Browser result UI explicitly notes limits, no physical iPhone, OS-level picker/download or separate tab certification *within runner* (separate-tab manual evidence recorded above).

## Gates still open — do not promote
- Actual iPhone Safari and home screen PWA: usable exclusive writer, second tab/PWA interaction, touch, portrait/landscape, sleep/resume and offline catchup, real OS export/download and file import, recovery and responsiveness. Physical iPhone is mandatory per readiness review; desktop Chrome is not substitute.
- Actual OS-level picker/download; private browsing, real storage quota/backup readback, full crash/visibility/fault matrix and mixed old-runtime interference drills remain open. Synthetic quota exception does not establish device storage limits. Test high-volume inventory and large legitimate saves, compare startup/migration/export/catchup performance to baseline on device; no new gameplay bag limit.
- Review remaining fixture combinations, actual browser console/error/performance checks and rollback/release packaging; no assumption of universal arbitrary-save compatibility. Old v0.4.3 does not cooperate with new Web Locks: close every old game tab and PWA before upgrade/downgrade; no cross-device merge or anti-cheat guarantee. Fail closed without reliable Web Locks.
- Before Stage C: exact eligible production payload (exclude QA/legacy fixture files), release version authorization, source main release merging plan, all gates passed, verified rollback snapshot and external player export under user's control. Production promotion needs separate explicit approval; prefer roll-forward preserving progress. Preserve live production aliases.
- User device smoke test: open temporary protected candidate URL in Safari (no production save import), select starter, play briefly, pause, export preview-only save to Files and import same file, rotate, background/resume, open candidate second tab and verify warning; close first tab and reload. Test PWA in separate isolated preview install only if needed and distinguish clearly from production; do not replace production icon. Report any failure; preview progress not transferred automatically. QA synthetic fixture optional but never run QA against actual player save.

## Decision log
Review-only directory and separate branch preserve authoritative production main. No balance, combat, economy, inheritance, training or storyline implementation changes; only hosting and QA support. Temporary share access solely for protected preview/testing; no token saved. Candidate retains "LOCAL" and old displayed version as intentional nonrelease markers. Existing preproduction decisions in Stage A remain provisional. Physical/mobile gates not waived.
