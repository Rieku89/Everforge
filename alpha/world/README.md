# Alpha A1 — world topology foundation

A playable-alpha development component, NOT a release and NOT connected to the live game.
Run `node alpha/world/test_world.cjs` from the repository root.

The approved direction recorded in the recovered design is four realms, five biomes per realm, 200 floors per biome, two 100-floor regions and exactly one encounter classification per floor (highest milestone wins). This module supplies stable coordinate IDs and bounds, not combat stats or reward schedules. Region names remain preliminary. A realm guardian is also the biome endpoint; it does not create a second encounter. Regular means no milestone boss, not one enemy per floor.

## Next integration gate
The current production runtime maps floors 1–200 across ten biomes with 20 floors each, and its optional prestige restarts the run at an advanced floor. A direct change from 200 to 4000 would silently move existing players and break runtime arrays and numeric economy curves. Example: old floor 200 is Shattered Expanse; proposed floor 200 is Verdant Hollow. The legacy lookup is therefore separate and no migration is performed here.

Implement a backward-compatible world-state adapter in an isolated alpha candidate: preserve full old save and legacy locations/gear/telemetry; design a deterministic, reversible mapping with the user before enabling traversal. Keep prior legacy cleared achievements and optional prestige behavior independent of permanent realm unlocks; no automatic realm reset. Ensure migration idempotence, failure atomicity, original save export, and rollback instructions. Combat enemy/reward/encounter data, portal unlock and boss first-clear policy then need dedicated data and validation; never generate unapproved power curves. See roadmap/PLAYABLE_ALPHA.md.

No code in releases/ is modified. No new save keys, rewards, enemy implementations or runtime features are shipped.

The next adapter substep is started: `legacy-preflight.cjs` safely inspects a current legacy JSON export without modifying it or assigning an alpha destination. `node alpha/world/test_legacy_preflight.cjs` exercises synthetic migration edge cases. A final migration policy, runtime integration, and full compatibility validation remain required.
