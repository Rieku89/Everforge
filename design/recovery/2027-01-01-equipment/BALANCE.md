# Provisional cumulative pilot balance — 06B.2
One helmet and one pair of gloves may contribute. L integer 0..10. Existing head effects unchanged.
| Slot | Existing catalog item | Weight | Physical defense | Magic defense | Offline minutes | Recovery HP/kill |
|---|---|---|---:|---:|---:|---:|
| Head | Wayfarer Hood | light | 0 | 0 | 10 + L | 0 |
| Head | Freeguard Helm | medium | 4 + floor(L/2) | 4 + floor(L/2) | 0 | 0 |
| Head | Bastion Helm | heavy | 8 + L | 0 | 0 | 0 |
| Hands | Veilweaver Gloves | light | 0 | 3 + floor(L/2) | 0 | 0 |
| Hands | Saltmarsh Grips | medium | 0 | 0 | 0 | 1 + floor(L/5) |
| Hands | Bastion Gauntlets | heavy | 4 + floor(L/2) | 0 | 0 | 0 |
Add only the respective effects to existing defense(magic), capSeconds() (minutes × 60 seconds) and recovery(w,e). No multiplier or change to weapon hit damage, attack speed, vitality, income, materials, prestige, player HP cap, shield/counter/trait or other armor effects. The existing kill-recovery calculation and forecast include Saltmarsh's fixed +1..3 HP once, with existing maximum-HP clamping; no out-of-combat regeneration or new ability. Damage follows existing incoming = attack × 100/(100+defense) × incomingFactor, so the flat defense contribution has diminishing returns.
Maximum **per-effect** additions across the two slots: physical 27 (Bastion Helm + Bastion Gauntlets), magic 17 (Freeguard Helm + Veilweaver Gloves), offline 20 minutes (Wayfarer), recovery 3 (Saltmarsh). These maxima cannot all be achieved simultaneously. Existing torso/legs retain grade, stats, identity, trait, ability, mastery and legacy passive budgets unchanged. No shared multiplier or extra +15 minutes, no set synergy. Six pieces are independent role choices until full set design. Actual 32 combinations (4 head states × 4 hands states × levels +0/+10) checked against exact expected totals; real fightStep checked physical and magic mitigation, reward checked HP and ordinary loot. Xp per eligible armor piece = ordinary armor allocation (40% encounter XP, existing multipliers); threshold round(40 × (L+1)^1.35); no weapon budget dilution. Level cap +10 with XP overflow discarded; SP 0, powder +1 while paused.
The limited cumulative budget is a starting envelope, not game balance approval. Need natural F25 progression, long offline cap boundary, full legacy/expanded gear stack, costs across natural play, and physical-device tests. Boots must be evaluated against the existing combined maximum and may require revisiting provisional amounts without losing item progress.
