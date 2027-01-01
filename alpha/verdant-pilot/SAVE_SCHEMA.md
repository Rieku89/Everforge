# A2 — isolated candidate save contract

- Storage key: `everforge-alpha-verdant-a2-v1`; version 30001, pilotSchema 1. Never reads or writes production key. Production code/key/data unchanged.
- Uses baseline single-account structure plus `pilotWorld` (A1 independent expanded-route progression), with synchronized cleared/floor/mode and lifetime, no legacy-route value. Floor bound 1–200. No optional prestige in pilot; prestige count remains zero.
- First-clear baseline reward and world transition committed as one serialized state. On failed persistence the transaction restores the memory snapshot, pauses, and refuses further automatic saves. Ordinary combat still autosaves at baseline cadence; interruption can lose unsaved regular combat.
- Offline replay requires savedAt equality, applies baseline idle cap and actual ticking; one snapshot/commit for whole batch. Failed persistence rolls back memory and blocks overwrite. Only tested against storage mock; a browser tab crash, quota behavior, lifecycle events and real multi-tab concurrency remain unverified.
- Pilot import rejects live/legacy schema and mismatched world/account; corrupted persisted data fails closed. Pilot export filename is distinct; no production backup buttons. The normal export/reset operate on pilot only. Never import pilot data into production.
- No shared-account migration, legacy rewards mapping, Web Locks or cross-tab serializability in this candidate: single test tab only. A1 migration envelope and exact input backup remain separate and unchanged; integrate them before any migration.

