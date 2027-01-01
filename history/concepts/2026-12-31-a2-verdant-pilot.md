# Everforge checkpoint — A2 Verdant Hollow candidate (2026-12-31)

Branch: alpha/gameplay-first-2026-12-31 (draft PR #1). Parent A1: 247ef6b8db3198cb059db67d89ea1474607a3ac2. Main/production unchanged at v0.4.3; no release.

## Completed
Built a playable isolated version of Verdant Hollow from the real baseline engine, A1 pure topology/progression, and recovered bestiary source. Floors 1–200, two regions, 20 milestone encounters (including Thornback and Heartwood), 11 normals including three proposed creatures. Combat rewards, farming, equipment development, offline lifecycle and isolated storage implemented. Source, generated artifact and data, formulas, tests and changelog under alpha/verdant-pilot/.

168/168 baseline checks and 10 pilot suites pass. Synthetic 200-floor route completed; three fresh 60-minute scripted samples reached 21–26. No player data accessed. A1 compatibility/migration remains isolated. No live or artwork changes.

## Decisions made for pilot (not final)
Provisional rank variants, pressure taper, encounter pool/kill-count curve, inherited core reward, provisional creature templates, preserved temporary shop and baseline equipment gates. Prestige disabled only here. Separate pilot schema/key and single-tab scope prevent intentional live-save interference, not a claim of browser-wide crash/concurrency integrity. Actual browser/iPhone not tested. No acquisition matrix or final realm-wide balance decisions.

## Next
A2 follow-up: real browser smoke, multiple-tab locking, shared account/legacy migration and reward idempotency integration, fresh progression/pacing and equipment gate audit; then bounded Ironroot Mines (201–400) and cross-biome farming/portal validation. Do not make the pilot the production game or advance to equipment expansion on the assumption migration is solved. Artwork last.

