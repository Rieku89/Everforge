# Detailed archive index and recovery gaps
Design branch only. Read main START_HERE.md before implementation.
- [Master index](README.md)
- [Presentation overview](CHECKPOINT-2026-12-30.md)
- [Player animation](PLAYER_ANIMATION.md)
- [Mobile interface](MOBILE_INTERFACE.md)
- [Environment and exploration music](environment_music_registry.json): 50 environment identities and 10 track metadata records; full art and arrangement briefs pending.
- [Boss and interface music](boss_interface_music_registry.json): 24 track metadata records; boss metadata requires original brief reconciliation, no audio assets.
- [Bestiary](consolidated_bestiary_registry.json): 56 source-linked records and 73 proposed identities; expansion original IDs and mechanical fields pending; Amalgamation held.
- [Artwork](creature_artwork_briefs.json): 57 condensed briefs, two retain decisions; exact palettes and asset mapping pending. 70 previously embedded images not uploaded by this archive.
- [Animation](creature_animation_registry.json): 16 families, 129 slots, 21 provisional primary assignments, original detailed assignments pending.
- [Defeat](creature_defeat_registry.json): 10 families, 129 slots, individual assignments pending.
- [Boss presentation](boss_encounter_registry.json): 20 linked slots, individual choreography pending.
- [Sound effects](SOUND_EFFECTS.md): six phases, 740 preliminary clips; no actual clip manifest or audio.
## Next
Recover original records where available, otherwise explicitly propose replacements for review. Reconcile archive IDs, tier mapping, names and floor assignments with authoritative source. Audit v0.4.4 candidate and existing farming mechanics before implementing Verdant Hollow pilot. Preserve production URL and saves. No runtime changes, release or deployment from archive. All presentation performance and device tests pending.
