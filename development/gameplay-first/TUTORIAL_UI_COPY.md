# I10 — Tutorial and interface copy
2026-12-30. Proposed copy, not implemented. Authority phase-03c/index.html (f9be825f01ffec9c489a9131375940428f080a25), phase-02d README and phase-04a design. No unlock changes. Use contextual dismissible tips, persistent guide, no forced overlay during combat, no new save fields until reviewed.
## Onboarding triggers (proposed)
First weapon selection; first encounter; first level-up; second weapon equipped; first evolution eligible; first donor eligible; first cleared floor; first prestige eligible; first capped stat/level. Show only relevant tip, allow skip and revisit. Returning players can open guide without resetting progress.
## Guide and tooltips
| Topic | Player-facing copy |
|---|---|
| Sword | A balanced starting weapon. Develop its attributes and choose a discipline as it evolves. |
| Hammer | A slower, heavier weapon with a family advantage against Smash enemies. |
| Bracelet | A magical weapon with a family advantage against Exorcism enemies. |
| Primary / secondary | Equip up to two weapons. The combat strategy determines which fights; the other trains in reserve. |
| EXP split | The fighting weapon receives 80% of the base weapon EXP and the standby receives 20%. A lone weapon receives 100%. Individual bonuses apply afterward. |
| Synthesis | Spend synthesis points (SP) and materials to increase regular attributes, up to the item's current cap. |
| Evolution | Meet the displayed level, attribute and resource requirements to advance rarity. Level and ordinary EXP reset; earned attributes and mastery remain. |
| Discipline | Choose Smash, Beast or Exorcism at the first weapon evolution. This choice is permanent for that weapon. |
| Spectrumization | Permanently consume an unlocked, unequipped item at +5 or higher to recover eligible attributes and abilities as a crystal. Preview the yield first. |
| Crystal transfer | Apply compatible crystal attributes to another item in the same equipment category. Each SP funds up to eight points; unused transfer credit carries forward. Regular caps still apply. |
| Lock item | Protect an item from destructive donor actions. Unequip and unlock a donor before consuming it. |
| Ability | Learn compatible abilities, then activate them within the displayed slot limit. Pause to change active abilities. |
| Ability fusion | Combine compatible ability essence to learn or improve a rank. Lower-ranked essence contributes less progress. Preview before consuming a donor. |
| Absorb | Restore HP from damage dealt. |
| Heal | Recover additional HP after defeating an enemy. |
| Enduring | Extend offline combat capacity. |
| Refinement | After reaching a regular attribute cap, invest materials and gold to increase effective stats beyond that cap. Refined points do not satisfy regular evolution requirements. |
| Mastery | Earn mastery EXP from combat after reaching the item's level cap. Mastery stays with that item and cannot be transferred. |
| Manual | You choose the dungeon route. Weapon strategy remains a separate setting. |
| Push frontier | Attempt the next uncleared floor. |
| Farm cleared floor | Repeat regular encounters on an already cleared floor; bosses do not respawn here. |
| Auto Farm | Choose a goal and floor ceiling. The game selects eligible cleared floors using observed rates and safety checks. It may pause when no suitable route is available. |
| Adaptive Progression | Alternate training and frontier attempts within your chosen ceiling. Boss permission and safety checks can stop progression. |
| Farming goal | Choose what to optimize: gold, materials or eligible equipment EXP/mastery. Observed rates are estimates, not guarantees. |
| Floor ceiling | Automation cannot advance beyond this floor. |
| Boss permission | Allow Adaptive Progression to attempt bosses. Turning it off does not grant a boss clear. |
| Offline combat | When combat is running, simulate elapsed time up to your equipment-adjusted offline limit. Safety stops still apply. Paused combat does not earn combat rewards. |
| Prestige | After clearing floor 20 and at least five floors beyond your advance start, pause and exchange run progress for relics. Keep equipment, resources and lifetime progress. Review the new starting floor before confirming. |
| Artifacts | Permanent account upgrades that persist through prestige. |
| Export save | Save a copy of your progress outside this device. Keep it before testing a new version. |
## Destructive confirmations (draft)
Spectrumize [item]? This permanently consumes the donor. Show actual crystal yield and refund; Cancel / Spectrumize item.
Fuse [donor] into [recipient]? Show exact ability progress, remaining crystal contents and refund; Cancel / Confirm fusion.
Prestige? Show relic reward, new starting floor, reset run progress and retained equipment; Cancel / Prestige.
Import save? Replaces current progress if accepted. Export current save first. Show validation and compatibility outcome; Cancel / Import.
No success text until save transaction succeeds. On failure: “Change not saved. Your previous progress was retained.” only when rollback verified; otherwise explain recovery state accurately.
## Future-only guide (inactive)
Tier II: separate weapon generation, not rarity. First Hollow Monarch clear proposed chosen-family Common entitlement. Inheritance: one-time adjacent lower-generation donor sacrifice; preview awakened/dormant reserve and refund; no ordinary stat crystal from same donor. Legacy: one active-fighter signature, not ordinary ability. Guardian challenge: proposed five wins per additional entitlement, no normal rewards. Do not display as available until implemented and approved.
## UI copy conventions
Use +level, rarity, generation, discipline, regular/effective attributes, SP, EXP, mastery EXP consistently. Distinguish weapon strategy from dungeon policy. Avoid “best” for forecasts; show measured sample duration, goal and safety reason. Use action verbs and specific missing requirements. Keep one field per row on narrow screens; 44px touch targets; never rely on color alone. No new layout, strings, runtime, tests or deployment in this task. Next I11 mobile QA.
