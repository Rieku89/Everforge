from pathlib import Path
import re,json,hashlib,shutil
P=Path(__file__).parent
parent=P.parent/'acquisition-collection-playtest'
s=(parent/'index.html').read_text()
assert hashlib.sha1(b'blob '+str(len(s.encode())).encode()+b'\0'+s.encode()).hexdigest()=='62288a46dcd0acea98a9cee0f2b5e521458a2677'
def edit(a,b,n=1):
 global s
 assert s.count(a)==n,(s.count(a),a[:150])
 s=s.replace(a,b)
# Scope curve exclusively to expanded Realm I. Historical legacy table untouched.
a=s.index('const ExpandedTables=(()=>{')
b=s.index('return {MAX_FLOOR,mobs,pools,counts,bosses',a)
x=s[a:b]
old='const pressure=f=>f<=20?f-1:f<=200?19+(f-20)/4:f<=400?64+(f-200)/8:f<=800?89+(f-400)/25:105+(f-800)/30;'
new='''const oldPressure=f=>f<=20?f-1:f<=200?19+(f-20)/4:f<=400?64+(f-200)/8:f<=800?89+(f-400)/25:105+(f-800)/30;
const interpolate=(f,anchors)=>{for(let i=1;i<anchors.length;i++)if(f<=anchors[i][0]){const [a,v]=anchors[i-1],[b,w]=anchors[i];return v+(w-v)*(f-a)/(b-a)}return anchors.at(-1)[1]};
const pressure=f=>interpolate(f,[[1,0],[20,17],[100,31],[200,43],[400,55],[600,67],[800,77],[1000,85]]);
const encounterTarget=f=>Math.round(interpolate(f,[[1,8],[10,16],[20,20],[100,26],[200,34],[400,44],[600,52],[800,58],[1000,64]]));
const xpBoost=f=>interpolate(f,[[1,1],[20,1.15],[100,1.35],[200,1.65],[400,2],[600,2.25],[800,2.5],[1000,2.75]]);
const goldBoost=f=>interpolate(f,[[1,1],[100,1.1],[400,1.2],[1000,1.3]]);
for(let f=1;f<=MAX_FLOOR;f++){counts[f-1]=encounterTarget(f);const m=bosses[f];if(m){const diff=pressure(f)-oldPressure(f);m[1]=Math.max(1,Math.round(m[1]*1.065**diff));m[2]=Math.max(1,Math.round(m[2]*1.045**diff));m[3]=Math.round(m[3]*xpBoost(f));m[4]=Math.round(m[4]*goldBoost(f))}}
'''
assert x.count(old)==1;x=x.replace(old,new)
x=x.replace('Math.round(m[3]*1.02**Math.max(0,pressure(f)-19))','Math.round(m[3]*1.02**Math.max(0,oldPressure(f)-19)*xpBoost(f))')
x=x.replace('Math.round(m[4]*1.02**Math.max(0,pressure(f)-19))','Math.round(m[4]*1.02**Math.max(0,oldPressure(f)-19)*goldBoost(f))')
s=s[:a]+x+s[b:]
# New economy: ordinary item price paths unchanged; only primary weapon gates differ.
edit('function evolutionRequirements(i,j=0){','''// Economy tuning is independent of item identity and rarity caps.
const CORE_PRICE=450,POWDER_PRICE=1200;
function evolutionPrice(i){
 const g=i.grade,r=RarityTrial.get(g+1);
 if(g<4)return {gold:(i.cat==='weapon'?[250,2500,12000,80000]:[250,750,1500,5000])[g],cores:(i.cat==='weapon'?[1,1,2,4]:[0,1,2,4])[g]};
 if(!r)return {gold:0,cores:0};
 return i.cat==='armor'?{gold:[12000,30000,75000,180000][g-4],cores:[4,6,9,12][g-4]}:{gold:[400000,1000000,1900000,3000000][g-4],cores:r.cores};
}
function evolutionRequirements(i,j=0){''')
edit("row('Gold',s.gold,250)","row('Gold',s.gold,evolutionPrice(i).gold)")
edit("row('Gold',s.gold,750),row('Cores',s.cores,1)","row('Gold',s.gold,evolutionPrice(i).gold),row('Cores',s.cores,evolutionPrice(i).cores)")
edit("row('Gold',s.gold,g===2?1500:5000),row('Cores',s.cores,g===2?2:4)","row('Gold',s.gold,evolutionPrice(i).gold),row('Cores',s.cores,evolutionPrice(i).cores)")
edit("row('Gold',s.gold,r.gold),row('Cores',s.cores,r.cores)","row('Gold',s.gold,evolutionPrice(i).gold),row('Cores',s.cores,evolutionPrice(i).cores)")
edit("s.gold>=1500&&s.cores>=2&&gradeRequirementMet(i,60)","s.gold>=evolutionPrice(i).gold&&s.cores>=evolutionPrice(i).cores&&gradeRequirementMet(i,60)")
edit("s.gold>=5000&&s.cores>=4&&i.identity","s.gold>=evolutionPrice(i).gold&&s.cores>=evolutionPrice(i).cores&&i.identity")
edit("s.gold-=5000;s.cores-=4;i.grade=4","s.gold-=evolutionPrice(i).gold;s.cores-=evolutionPrice(i).cores;i.grade=4")
edit("s.gold-=1500;s.cores-=2;i.grade=3","s.gold-=evolutionPrice(i).gold;s.cores-=evolutionPrice(i).cores;i.grade=3")
edit("i.level<8||s.gold<750||!s.cores","i.level<8||s.gold<evolutionPrice(i).gold||s.cores<evolutionPrice(i).cores")
edit("s.gold-=750;s.cores--;i.grade=2","s.gold-=evolutionPrice(i).gold;s.cores-=evolutionPrice(i).cores;i.grade=2")
edit("i.grade||i.level<5||s.gold<250","i.grade||i.level<5||s.gold<evolutionPrice(i).gold")
edit("s.gold-=250;i.grade=1","s.gold-=evolutionPrice(i).gold;i.grade=1")
# Upper rarity checks and spend all share cost function (both armor and weapon).
edit("s.gold>=r.gold&&s.cores>=r.cores;","s.gold>=evolutionPrice(i).gold&&s.cores>=evolutionPrice(i).cores;",2)
edit("s.gold-=r.gold;s.cores-=r.cores;i.grade=r.grade","s.gold-=evolutionPrice(i).gold;s.cores-=evolutionPrice(i).cores;i.grade=r.grade",2)
edit("fmt(r.gold)+'g · '+fmt(r.cores)","fmt(evolutionPrice(i).gold)+'g · '+fmt(evolutionPrice(i).cores)")
# Preserve the existing unit and use of powders; gold purchase becomes a deliberate convenience.
edit("function buyPowder(n=1){let q=Math.min(quantity(n),Math.floor(s.gold/25));if(!q)return;s.gold-=25*q;","function buyPowder(n=1){let q=Math.min(quantity(n),Math.floor(s.gold/POWDER_PRICE));if(!q)return;s.gold-=POWDER_PRICE*q;")
edit("k==='Powder'?s.powders||0:coins()[k]||0,25,k==='Powder'","k==='Powder'?s.powders||0:coins()[k]||0,k==='Powder'?POWDER_PRICE:25,k==='Powder'")
# Core fallback remains available, still fixed units; keep price and help in sync.
print('core price occurrences',s.count("k==='Core'?150:12"),s.count("150g each"))
edit("k==='Core'?150:12","k==='Core'?CORE_PRICE:12",s.count("k==='Core'?150:12"))
edit("for 150g each.","for 450g each.")
edit("k==='Core'?(buy?150:30)","k==='Core'?(buy?CORE_PRICE:30)")
# Resource economy: 1.25-1.75 material yield on successful ordinary kills by section.
# Only expanded route; material signatures and core/parts/rare ingredient chances unchanged.
edit("matYield=(1+bonus('Materials')/100)*economyMult('harvest')","matYield=(1+bonus('Materials')/100)*economyMult('harvest')*(expanded()&&!e.boss?1+Math.min(.75,Math.max(0,(s.floor-100)/1200)):1)")
# Family tempo compensation preserves cadence and match/identity differences.
edit("*artifactDamage(e)*(1+masteryRate(w,'damage'))*companionDamage(e)*legacyDamage(w,e)","*Math.max(1,Math.pow(f.interval/1.2,.8))*artifactDamage(e)*(1+masteryRate(w,'damage'))*companionDamage(e)*legacyDamage(w,e)")
# Ordinary accessory economic stats retain all points, with smooth diminishing realized returns.
edit("function ringBonus(r,k){if(Slots.guardian(r))return effectiveStat(r,k)*(1+masteryRate(r,'economy'));return (effectiveStat(r,k)","function ringBonus(r,k){const damp=n=>n<=60?n:60+(n-60)*.35;if(Slots.guardian(r))return damp(effectiveStat(r,k)*(1+masteryRate(r,'economy')));return damp((effectiveStat(r,k)")
edit("*(1+masteryRate(r,'economy'))}function signatureValue(i)","*(1+masteryRate(r,'economy')))}function signatureValue(i)")
# Flat set bonuses scale with average rarity; percent/offline set benefits unchanged.
edit("function setEffects(s){const out={};for(const [id,count] of Object.entries(setMembership(s))){const r=setRules[id];if(!r)continue;const n=r.steps.reduce((n,v,j)=>n+(count>=[2,3,5][j]?v:0),0);for(const k of r.keys)out[k]=(out[k]||0)+n}return out}","""function setSteps(s,id){const r=setRules[id];if(!r)return [];const pieces=s.equipped.map(j=>s.items[j]).filter(i=>catalog(i)?.parentSet===id);const avg=pieces.length?pieces.reduce((n,i)=>n+i.grade,0)/pieces.length:0;const scale=r.keys.every(k=>['attack','defense','ward','recovery'].includes(k))?1+avg*avg/8:1;return r.steps.map(v=>Math.round(v*scale))}
function setEffects(s){const out={};for(const [id,count] of Object.entries(setMembership(s))){const r=setRules[id];if(!r)continue;const n=setSteps(s,id).reduce((n,v,j)=>n+(count>=[2,3,5][j]?v:0),0);for(const k of r.keys)out[k]=(out[k]||0)+n}return out}""")
edit('setMembership,setEffects,setRules,display','setMembership,setEffects,setSteps,setRules,display')
edit("+r.steps[j]+(r.unit.startsWith('%')", "+Slots.setSteps(s,id)[j]+(r.unit.startsWith('%')")
edit('Bonuses add together at 2, 3 and 5 pieces. Pilots and generic armor do not count.','Bonuses add together at 2, 3 and 5 pieces. Flat combat bonuses scale with equipped set rarity. Pilots and generic armor do not count.')
# Display the realized ordinary accessory effect and Tier II overlap clearly.
edit("Ordinary bonuses: '+accessoryKeys", "Ordinary bonuses (returns above 60% taper): '+accessoryKeys")
edit('Temporary Common–Unique progression after actual Realm I completion. Realm II floors and higher Tier II rarities are reserved.','Common–Unique trial after actual Realm I completion. Train a new Tier II weapon alongside Tier I; inheritance is optional. Realm II floors remain reserved.')
# Keep all save state/caps and all previous systems. New version for refresh.
edit("0.5.0-alpha.11","0.5.0-alpha.12",s.count("0.5.0-alpha.11"))
(P/'index.html').write_text(s)
for f in ['manifest.json','slots.css']:shutil.copy(parent/f,P/f)
shutil.copytree(parent/'assets',P/'assets',dirs_exist_ok=True)
v=json.loads((parent/'version.json').read_text());v['version']='0.5.0-alpha.12';(P/'version.json').write_text(json.dumps(v)+'\n')
