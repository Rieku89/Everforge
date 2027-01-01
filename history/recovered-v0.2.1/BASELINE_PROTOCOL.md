# Everforge v0.1
Open index.html in a modern browser. Choose a weapon before the first kill, start combat, select equipment to synthesize and evolve. Export saves regularly. Local storage depends on browser/file permissions. No offline simulation yet.
Read design/BIBLE.md and design/BALANCE.md before changing mechanics. The HTML is the current executable source; data are embedded for portability. Keep approved rules distinct from prototype approximations. Run tests before releases. Never overwrite old saves without migration.

## v0.1.1 checkpoint
Stable DOM reconciliation, tabbed panels, disabled unavailable actions, immediate save on floor selection, guard against resetting active push progress. Existing save schema retained. Export old save and import into new build. Browser tests blocked by environment policy; engine smoke tests pass. Next: user boss feedback, browser interaction verification, offline progression.

## v0.2 checkpoint
User playtest: first biome under an hour, all initial gear evolved; farming control unclear. Added explicit farm action, merchant sales, mandatory starter selection for new saves, weapon purchase and primary/secondary roles, floors 21–40 and Rare placeholder evolution. Active ABS split 80/20 temporarily; primary alone attacks. Offline, ability effects, and full balance simulation remain pending. Import legacy JSON; existing progress retained. New content numbers provisional. Browser interaction not tested.
