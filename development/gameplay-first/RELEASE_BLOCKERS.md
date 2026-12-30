# I03 — Bug and release blocker inventory (2026-12-30)
Evidence: development START_HERE.md, phase-03c/README.md, phase-04a/README.md, MASTER_STATUS.md and DECISION_LEDGER.md. Baseline exact 03C blob f9be825f01ffec9c489a9131375940428f080a25; production v0.4.3. No fresh tests or player save access. Priorities are proposed triage, not confirmed incidents. P0 save/integrity; P1 gameplay/release; P2 balance/usability; P3 presentation.
| ID | Priority | Classification | Issue | Owner phase / effort | Closure evidence |
|---|---|---|---|---|---|
| B01 | P0 | Confirmed architectural gap | Positional gear/crystal references; stale selection risk | 04B High | Stable instance IDs, preserve order, remap all references, reject stale intents |
| B02 | P0 | Confirmed architectural gap | No exclusive writer; best-effort raw snapshot guard cannot guarantee concurrent safety | 04B High | Real cooperating-tab race tests, lock release, stale writer denial |
| B03 | P0 | Known compatibility limitation | Old uncooperative clients can overwrite; advanced crystal-only saves may be misread | 04B/C High | Explicit compatibility policy, close old clients, backup/export and rollback rehearsal; disclose residual limitation |
| B04 | P0 | Untested | Real storage quota and failed primary/backup writes | 04B/11 High | Browser quota/failure tests; durable old snapshot, no consumed donor or resources |
| B05 | P0 | Known recovery limitation | Advanced-only import/new device may lack compatible backup | 04B/C High | Honest recovery UI, export current, never fabricate backup, reject unsafe downgrade |
| B06 | P0 | Potential risk | Spectrum and ordinary crystal transfer lack explicit pause requirement | 04B High | Audit active combat/intent boundaries; preserve existing valid behavior unless safety change approved |
| B07 | P0 | Future prerequisite | Tier2 entitlement/item incompatible with old v2 clients | 04C High | Approved v3 migration, idempotent first claim, backup-first commit/readback |
| B08 | P0 | Future prerequisite | Donor double consumption, inherited stat laundering, stale provenance | 04D High | Exact stable ID/epoch, atomic failure tests, raw debit and reserve invariants |
| B09 | P1 | Untested | Actual iPhone Safari and standalone PWA layout/touch/lifecycle | 11 High; manual checklist Instant | Physical-device screenshots/results, background/resume, navigation, save export/import |
| B10 | P1 | Untested | Continuous fresh-to-F200 progression | 04F/11 High | Multiple lineages, actual earned resources, no fixture-funded shortcuts, progression timing |
| B11 | P1 | Integration risk | Older Stage B bridge predates 01–03C | 04B High | Merge architecture, not runtime replacement; rerun all relevant 2196 prior assertions |
| B12 | P1 | Future prerequisite | Guardian repeat reward duplication and dungeon-state contamination | 04E High | Isolated challenge state, defeat/cancel/reload tests, no normal rewards |
| B13 | P1 | Untested | Actual browser automation/offline parity and lifecycle | 04B/11 High | Real background/suspend/reload, no replay, manual override, boss retry |
| B14 | P1 | Release gate | Hosted source parity, aliases, rollback compatibility | 11 High | Immutable candidate hash, hosted smoke, both aliases, compatible backup rehearsal |
| B15 | P2 | Observed balance concern | Merchant buying outperforms direct drops in late synthetic routes | 10 High | Real route efficiency and economy comparison; approval before changes |
| B16 | P2 | Observed historical concern | Early sustain/family scaling; historical normalization tests not confirmed active | 05/10 High | Verify current formula, equivalent investment and real builds |
| B17 | P2 | Proposed balance risk | T2 Common much weaker than T1 Ethereal in 04A forecasts | 04F High | Approved package then actual sequential training, donor tradeoffs, no mandatory sacrifice |
| B18 | P2 | Known data discrepancy | Bestiary 129 vs 130 proposed total | I07 Instant | Reconcile exact IDs; no invented entry |
| B19 | P2 | Untested | Mobile narrow-screen automation CSS static checks only | I11/11 Instant checklist, High fixes | Actual touch/layout at narrow and landscape sizes |
| B20 | P3 | Deferred presentation | v0.4.4 Weapon Atelier hosted browser smoke incomplete | 12–19 High as needed | Preserve 39 masters; test eventual integrated alpha presentation |
## Historical fixes — do not reopen without regression evidence
- 01A/B transactional mutation rollback and import backup-first; 296 checks recorded.
- 01C boot recovery, lifecycle accounting and stale-tab best-effort guard; 517 checks recorded. B02 remains distinct.
- 02D malformed automation payload fails closed, integrated online/offline engine tests; 659 checks recorded. B13/B19 remain distinct.
- 03A ambiguous cross-family legacy substring migration observed; 03B exact family-aware recovery implemented; 03C preserves valid identity. No confirmed player impact.
- 03C advanced promotion and validation/backup rules; 2196 overlapping assertions recorded, all synthetic/VM. Not a release pass.
## Sequencing and gates
04B first: B01/B02/B04/B06/B11 and compatibility review B03/B05. 04C/D/E only after prerequisites and explicit numerical approval. I11 prepares physical test checklist, I12 acceptance criteria. No production promotion while P0/P1 gates remain open. P2 issues require documented assessment and approval where mechanics change; P3 deferred until playable alpha. Unfinished features are not defects merely because absent. No test results invented; no deployment or runtime changes. Next I04 original weapon catalog.

## 04B evidence update
B01 ID/epoch/projection, B02 cooperating-lock integration, B04 verified write/readback and injected failure rollback, B06 pause boundaries, B11 integration checked in VM candidate (38 new + 2,196 adapted historic checks). Not physical closure: actual race/lock handoff, real quota/private mode and crash, Safari/PWA/BFCache, OS picker, source hosting and large-save performance remain open. B03/B05 old-client interference and missing compatible backup remain documented limits; no guarantee against uncooperative older runtime. No Tier2 root v3 or donor inheritance implementation. See phase-04b/README.md and testing logs; prior B01 design issue replaced by implemented candidate plus remaining real-browser validation.

## Phase 04F additional gates
Development-only Tier II numeric values provisional, not production-balanced. Full-cap forecast Common/Uncommon/Rare/Superior/Unique is ~22/40/62/85/117% of T1 Deity, same-rarity up to ~9x; compare equal-time investment, active/standby rates, optional inheritance, resonance, actual floor advancement, all three families, core economy and long-term repeat signature acquisition. Need genuine continuous fresh-to-F200 progression, mobile Gear/Tier II tab, battle/recovery behavior in Safari/PWA and real browser locks/quota/import/export. v3 incompatible with production v2: export current and restore verified pre-tier backup if downgrading. No merge/deploy until gates closed.
