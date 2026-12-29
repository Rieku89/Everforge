# v0.4.0 formulas
Let F be current run cleared frontier, B lifetime highest cleared floor, S current run start, L artifact level, A number of discovered artifacts.
- Actual clears in run = max(0,F-S+1). Eligible when F>=20, actual clears>=5, combat paused, chosen weapon.
- Relic award = floor(100 * 1.08^(F-20) * (1 + 0.1*ChronicleLevel^0.8)). No currency overflow above MAX_SAFE_INTEGER. Example F=52 and Chronicle absent: 1173 relics (formula authoritative; UI calculates exactly).
- Next start = max(1,min(100,F-4,floor(B*(0.50+0.01*CompassLevel)))) (Compass cap 40: 90% baseline fraction). Frontier on restart = start-1; five actual floors must be cleared.
- Discovery = ceil(50*1.35^A), first at level 1, unique discovery pool; no duplicates. Upgrade L→L+1 = ceil(10*(L+1)^1.5). Max buys only affordable ranks within cap. The uncapped-in-design damage/relic/healing artifact levels have a high technical limit of 100000.
- Shared damage multiplier = 1 + 0.005 * sum of all discovered artifact levels. Weapon damage multiplier = shared * (1 + 0.02*BladeLevel^0.8) * (boss ? 1 + 0.03*GatekeeperLevel^0.8 : 1); used by hitBase, DPS and forecast.
- Lantern cap 50; regular encounters = max(1,ceil(base*(1-0.005*LanternLevel))). Boss encounter still required. Hourglass cap 72; adds 300 seconds per level to existing offline cap (up to six extra hours).
- Heart adds max HP * min(0.10,0.0015*HeartLevel^0.8) per kill; existing recovery remains.
- Legacy gear/ability/XP formulas unchanged, including 35/40/45/50/55% donor extraction, natural stat adjustment, 8 transferred stat points per SP and zero-SP ranked ability transfer. First-clear boss rewards tied to lifetime. Repeat boss uses regular floor ability-coin probability; other normal drops/XP/gold unchanged.
- These are initial tuning values; compare actual relics/hour, floor reached/run, survivability, gold/mat accumulation and artifact efficiency in playtesting. Until v0.4.1 equipment economy remains unchanged; currency artifact buffs deferred.
