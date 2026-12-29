# v0.4.4a mechanical boundary
All gameplay numbers below are current v0.4.3, not proposed adjustments. Base attack and interval: Sword 12/1.2s; Hammer 20/2s; Bracelet 10/1.5s (plus flat +5 in hitBase); family matchup against monsters with Smash or Exorcism class: matching Hammer/Smash or Bracelet/Exorcism 1.2, otherwise 0.85; other monsters 1.0. Each identity adds +10% per grade to its matching specialization contribution (not whole damage); +10/20/30/40% grades1–4. Identity remains independent from family matchup. Attack interval affected by armor Speed and mastery per existing implementation.
| Grade | Base stat cap | Level cap | Ability rank cap | Donor retention |
|---|---:|---:|---:|---:|
| Common | 30 | 10 | I | 35% |
| Uncommon | 60 | 15 | II | 40% |
| Rare | 110 | 20 | III | 45% |
| Superior | 180 | 25 | IV | 50% |
| Unique | 280 | 30 | V | 55% |
| Ethereal, Mythical, Legendary, Deity | TBD | TBD | TBD | TBD |
Retention applied by existing donorYield formula (not total effective stats). Common weapon one ability slot; evolved two. Exact current requirements: Common→Uncommon +5, specialization base stat 12, 250 gold, one core. Uncommon→Rare +8, 750 gold, one core, identity. Rare→Superior +15, 1500 gold, two cores, base specialty60 and base Attack90, prior trait ready. Superior→Unique +20, lifetime floor60, 5000 gold, four cores, base specialty100 and prior traits ready. Evolution resets ordinary level and XP, preserves mastery rank and progress, other existing growth rules unchanged. Choose an optional eligible ability upgrade and a trait when applicable. Rare traits Wraithbane/Soulwarden/Spiritreaver, Superior Grave Sentinel/Soul Devourer/Phantom Judge, Unique Eternal Warden/Requiem/Soul Sovereign; exactly existing traits, no altered effects. See v0.4.2 and v0.4.3 BALANCE.md for mastery/refinement/relic/efficiency. No extrapolation: numerical design for future grades must be approved separately with simulation of artifact stack, mastery and donor economy.
