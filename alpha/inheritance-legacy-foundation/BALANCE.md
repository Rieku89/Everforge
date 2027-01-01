# A4c/d fixture math — not final balance
User explicitly confirmed use of 65% ordinary developed stats plus 40% existing inherited reserve (including dormant), donor consumed, refinement/mastery not transferred, and temporary awakening and potency fixtures only.

For each eligible attribute k:
- Ordinary = floor(ordinary developed donor stat[k] × 65/100), natural/synthesis already included exactly once.
- Ancestral = floor(donor inherited **total** reserve[k] × 40/100), not just awake.
- Recipient reserve total = ordinary + ancestral, kept outside ordinary stats. Exact safe integer multiplication and independent rounding; no double count or inherited spectrumization. No transfer of normal abilities, refinement or mastery in this fixture. Refinement refund for this operation and final normal-ability recovery remain unresolved; no material economy simulated. Existing spectrumization refund/ordinary ability fusion unchanged.
- Strictly lower donor Tier, one-time recipient absorption, donor family and recipient family independent for fixture; any lower Tier accepted (not necessarily adjacent), no minimum donor level selected, no cost/new currency. These gap/family/minimum/gate decisions must be confirmed before actual acquisition activation. Higher Tier may be developed before absorption. Recipient ordinary caps not changed; inheritance allowance is separately modeled, final cap relationship unverified.

## Temporary awakening schedule
| Rarity | at +0 | at level cap | cap used in fixture |
|---|---:|---:|---:|
| Common | 10% | 20% | 10 |
| Uncommon | 20% | 30% | 15 |
| Rare | 30% | 40% | 20 |
| Superior | 40% | 50% | 25 |
| Unique | 50% | 60% | 30 |
| Ethereal | 60% | 70% | 35 |
| Mythical | 70% | 80% | 40 |
| Legendary | 80% | 90% | 45 |
| Deity | 90% | 100% | 50 |

Basis points linearly interpolated by level within each rarity band, rounded down; per attribute awake=floor(total × allowanceBP/10000), dormant=total−awake. New rarity starts at previous cap allowance, so supported fixture evolution reset cannot relock already awake attributes. Total fixed until transfer to successor. Fixture prestige leaves item unchanged. No actual combat bonus or ordinary stat cap change.
Example from reproducible lineage simulation: Tier I Attack 100 / Beast 80 → Tier II reserve Attack 65 / Beast 52; +0 Common awakens 6 / 5 and holds 59 / 47 dormant. Tier II ordinary Attack40 / Smash20 then transferred onward adds ordinary Attack26 / Smash13 plus ancestral Attack26 / Beast20. Tier III reserve Attack52 / Beast20 / Smash13. Tier IV reserve Attack59 / Beast14 / Smash5; at Deity +50 all awake. Not a natural progression or power balance simulation.

## Symbolic legacy slot
Each of six family × three identities has a unique test namespace signature, not a new named skill or copied original lore. Common has no permanent signature until an identity exists; may carry prior ancestor. Optional choice of donor signature, inherited legacy, or none. New symbolic potency = (donor grade + 1) × 100 (100–900 units; Common signature unavailable). Existing ancestor potency/source grade/family/ID unchanged when carried. Effective preview = floor(potency units × recipient awakeningBP / 10000); remainder dormant. Units are arbitrary test quantities, **not attack %, actual damage or ordinary ability ranks**. Only active fighting weapon contributes, no stacking. Signature not transferable via normal ability fusion or spectrum; existing normal abilities unaffected. No final legacy effects, rarity strength, activation, ability count, final cap or UI presentation committed.
