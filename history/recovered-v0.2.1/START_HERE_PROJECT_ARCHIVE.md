# Everforge development entry point
Read this file at the start of every development session. The included index.html is a reconstructed v0.2.1 candidate, NOT verified identical to live production. Never deploy it over production. Recover exact v0.2.1 source or reconstruct and verify it first.

## Release gates
1. Retrieve complete latest source and verify version/hash; stop if incomplete.
2. Read design/BIBLE.md, design/BALANCE.md, roadmap/NEXT.md and history/STATUS.md. Existing design files are historical v0.2 snapshots; distinguish approved, experimental and implemented mechanics.
3. Implement only approved scope; preserve pacing unless approved otherwise.
4. Test combat, offline lifecycle, synthesis, evolution, inventory, save import/export and migration, mobile controls. Record actual results; syntax checks alone are insufficient.
5. Archive full source, changelog, tests and save schema before deploying. Prefer private Git repository with version tags; maintain downloadable source snapshot too.
6. Deploy to existing Vercel project and production URL only after gates pass. Verify alias and version; retain rollback source. Report blockers and untested behavior.
7. Update checkpoint and roadmap. Never reset player progress without explicit permission.

## Mandatory cumulative version archive
Before any release, preserve the complete previous verified production source and its assets/configuration, plus the new candidate, in immutable version-specific archive entries. Retain all earlier snapshots, SHA-256 hashes, release status, deployment IDs and rollback instructions. Never label reconstructed or untested builds as verified production. If the previous exact source cannot be recovered, record the gap and stop production deployment until the release gates are satisfied. Verify archive integrity and source hashes before deployment; after deployment record the actual production version and retain the previous deployment for rollback. Back up player saves separately; source rollback does not roll back save data. Deliver one cumulative ZIP and updated entry protocol per release.
