# Phase 1B — Armor rules recovery and decision checkpoint (2027-01-01)

Status: verified design recovery / decisions required, NOT an implementation or release. Baseline alpha.5 remains live, schema 30012; no changes to production, player data or formulas. Owner requires all meaningful progression systems to be connected before one comprehensive balancing pass.

## Evidence
- Alpha.5 [README](../../alpha/armor-progression-playtest/README.md) and [BALANCE](../../alpha/armor-progression-playtest/BALANCE.md): 45 identities and Common–Unique ordinary development, class-fixed catalog pieces, no set synergy; nine limited legacy pilots remain distinct.
- Historical consolidated branch: `development/gameplay-first/phase-05c/future-equipment-catalog.json` (blob f6befa21e3d874ecf8c4edfecfded95a073109e0) defines 27 sets and 135 pieces, original stable IDs, purpose and acquisition modes; Tier I subset below. `development/gameplay-first/EQUIPMENT_NAME_REGISTRY.md`, `APPROVED_BATCH_ROADMAP.md` and `phase-05c/BALANCE.md` explicitly mark 2/3/5 candidate thresholds, individual roles and specific effects as provisional. `EQUIPMENT_EXPANSION_CATALOG.md` prohibits applying weapon inheritance formulas to armor.
- `design/reconstruction/2027-01-01/tier-i/CATALOG.json` on consolidated branch: approved Jan 1 visual names, nine grades, 405 intended forms. No armor-specific advanced-grade mechanical authorization. `alpha/tier-guardian-foundation/BALANCE.md` documents temporary higher-grade WEAPON fixtures only. Prior discussion recovery confirms these are not approved for armor.
- User approved armor visual redesigns preserving existing mechanics; no specific higher-armor rarity gates/formulas or set effect values recovered. A5a/b explicitly had membership only.

## Verified Tier I roles (not exact effects)
| Stable set ID | Approved name | Historical purpose |
|---|---|---|
| EF-ARM-L-T1-01 | The Drover | Expedition/offline duration |
| EF-ARM-L-T1-02 | Silverstitch | Magic defense |
| EF-ARM-L-T1-03 | The Kilnman | Equipment training |
| EF-ARM-M-T1-01 | Ironwood | Hunting/creature material gathering |
| EF-ARM-M-T1-02 | Freeguard | Adaptability / mixed encounters |
| EF-ARM-M-T1-03 | The Saltmarsh | Recovery between fights / attrition |
| EF-ARM-H-T1-01 | The Riveter | Physical defense |
| EF-ARM-H-T1-02 | Bloodstone | Aggression |
| EF-ARM-H-T1-03 | Deepdelver | Mineral/construct resource farming |

## Proposed implementation contract (requires owner confirmation)
- Named armor pieces advance independently, same Tier and set ID, Unique → Ethereal → Mythical → Legendary → Deity. Do not change Common–Unique requirements or existing class identity. Extend the ordinary armor progression paths only; no weapon-specific Attack or discipline gate, no new trait, inheritance or currency. For temporary testing only, consider reusing the already approved weapon trial's grade cap, level cap, XP multiplier, gold/core schedule and discipline-total threshold mapped to the existing armor class attribute (Ward, Endurance, Defense), not the weapon Attack check. Retain armor-specific formulas; confirm exact adapter and existing growth/retention interactions before implementing. Old pilots remain bounded and legacy ordinary armor unchanged unless separately authorized.
- Optional cumulative 2/3/5 matching-set milestones, each counted by distinct equipped named piece/slot of the same stable set; independent of rarity, weapon family/discipline and equipped mixed weights. Same-slot replacement and unequip recompute immediately; no inventory, duplicate, appearance or inactive preset bonus. Maintain partial/mixed-set viability. Each set's effects are grounded in its recovered purpose; use bounded temporary role-based effects in existing gameplay hooks once approved (e.g. duration, magic mitigation, weapon/equipment EXP, creature materials, balanced protection, recovery, physical mitigation, offense, mineral materials). Do not invent exact original formulas or names. Confirm whether to use provisional active values prior to the final audit or keep activation pending. Distinguish creature vs mineral sources in the acquisition pass if existing loot metadata cannot establish this distinction.
- Functional validation required: every higher-grade piece path, correct names/IDs, cap and resource guards, pause and locking, preserve all old items/saves, set membership and mixed/duplicate/unequip behavior, online/offline effects, browser purchase/equip/evolution and safe rollback. No enemy/XP/economy rebalance or Realm I pacing calculation in this stage.

## Decision gate
Owner approval required for provisional armor-specific higher-grade fixture and activation contract of set bonuses. This checkpoint is design-only; alpha.5 remains production. Accessory recovery can proceed independently if owner prefers deferring unresolved decisions.
