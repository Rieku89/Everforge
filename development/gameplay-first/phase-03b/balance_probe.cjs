/* Hypothetical grade rows are injected into an isolated VM for measurements only.
   Does not generate playable source, deploy, add new evolution action, or load player saves.
   node balance_probe.cjs candidate.html grade_proposal.json */
const fs=require('node:fs'),vm=require('node:vm');
const raw=fs.readFileSync(process.argv[2],'utf8'),p=JSON.parse(fs.readFileSync(process.argv[3]));
const rows=p.future_grade_rules.map(r=>({...r,legacyNaturalAllowance:0}));
const marker='const EQUIPMENT_GRADES=Object.freeze({weapon:LEGACY_GRADE_RULES,armor:LEGACY_GRADE_RULES,accessory:LEGACY_GRADE_RULES});';
if(raw.split(marker).length!==2)throw Error('Grade contract marker mismatch');
const src=raw.replace(marker,'const EQUIPMENT_GRADES=Object.freeze({weapon:Object.freeze([...LEGACY_GRADE_RULES,...'+JSON.stringify(rows)+'].map(Object.freeze)),armor:LEGACY_GRADE_RULES,accessory:LEGACY_GRADE_RULES});').split('<script>')[1].split('</script>')[0];
if(raw.includes('"rarity":"Ethereal"'))throw Error('Proposal accidentally exists in runtime');
const prefix=src.slice(0,src.lastIndexOf('render();catchup(away);save();'));
let pass=0,fail=0;function check(n,ok){console.log((ok?'PASS ':'FAIL ')+n);ok?pass++:fail++}
function ctx(seed=71){
 const c=vm.createContext({console,Date,Blob,URL,localStorage:{getItem:()=>null,setItem(){}},confirm:()=>true,alert(){},setInterval(){},setTimeout(){},window:{addEventListener(){}},document:{hidden:false,addEventListener(){},getElementById(){return null}}});
 const ev=x=>vm.runInContext(x,c);ev(prefix);ev('render=()=>{};let seed='+seed+';Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}');
 return {ev,obj:x=>JSON.parse(ev('JSON.stringify('+x+')'))};
}
const families=['Sword','Hammer','Bracelet'],identities=['Smash','Beast','Exorcism'],floorByGrade={4:90,5:120,6:150,7:180,8:200};
const c=ctx();check('Only hypothetical weapon rows extended, armor and accessories remain 0–4',c.ev('gradeRulesFor("weapon").length===9&&gradeRulesFor("armor").length===5&&gradeRulesFor("accessory").length===5'));
for(let i=0;i<rows.length;i++){
 const g=rows[i],gate=p.future_evolution_gates[i],prev=c.obj('gradeRulesFor("weapon")['+(g.grade-1)+']');
 check(g.rarity+' proposed values monotonic and level/XP/SP finite',g.statCap>prev.statCap&&g.levelCap>prev.levelCap&&g.xpMultiplier>prev.xpMultiplier&&g.spPerLevel>prev.spPerLevel&&g.weaponHitBonus>prev.weaponHitBonus&&g.identityContribution>prev.identityContribution&&Object.values(g).filter(v=>typeof v==='number').every(Number.isFinite));
 check(g.rarity+' gate attainable within previous grade caps and floor range',gate.from===g.grade-1&&gate.to===g.grade&&gate.minLevel<=prev.levelCap&&gate.spec<=prev.statCap&&gate.weaponAttack<=prev.statCap&&gate.lifetimeFloor<=200&&gate.lifetimeFloor>(i?p.future_evolution_gates[i-1].lifetimeFloor:60));
 check(g.rarity+' ability and donor percentage ceilings stable',g.abilityRankCap===5&&g.abilitySlots===2&&g.donorRetention===.55);
 check(g.rarity+' faster grade not activated as evolution in test fixture',c.ev('!evolutionGate({cat:"weapon",grade:'+gate.from+'})'));
}
// Ledger of exact level XP and base Attack/specialization material/SP expenditure.
// Synthetic level awards; no runtime evolution; prior rules anchored to actual registry.
const oldGates=[{from:0,to:1,minLevel:5,weaponAttack:0,spec:12,gold:250,cores:1,lifetimeFloor:0},{from:1,to:2,minLevel:8,weaponAttack:0,spec:0,gold:750,cores:1,lifetimeFloor:0},{from:2,to:3,minLevel:15,weaponAttack:90,spec:60,gold:1500,cores:2,lifetimeFloor:0},{from:3,to:4,minLevel:20,weaponAttack:0,spec:100,gold:5000,cores:4,lifetimeFloor:60}];
let sp=0,attack=0,spec=0,totalXP=0,totalGold=0,totalCore=0,totalOre=0,totalSpecMats=0;
for(const gate of [...oldGates,...p.future_evolution_gates]){
 const g=c.obj('gradeRulesFor("weapon")['+gate.from+']');
 const xp=c.ev(`Array.from({length:${gate.minLevel}},(_,level)=>xp({cat:"weapon",grade:${gate.from},level})).reduce((a,b)=>a+b,0)`);
 attack=Math.min(g.statCap,attack+gate.minLevel);sp+=g.spPerLevel*gate.minLevel;
 let ore=Math.max(0,Math.ceil((gate.weaponAttack-attack)/2)),material=Math.max(0,Math.ceil((gate.spec-spec)/3));
 check('Grade '+gate.from+'→'+gate.to+' gate funded by earned SP without donors',sp>=ore+material&&attack+ore*2<=g.statCap+1&&spec+material*3<=g.statCap+2);
 sp-=ore+material;attack=Math.min(g.statCap,attack+ore*2);spec=Math.min(g.statCap,spec+material*3);
 totalXP+=xp;totalGold+=gate.gold;totalCore+=gate.cores;totalOre+=ore;totalSpecMats+=material;
 console.log('LEDGER '+JSON.stringify({from:gate.from,to:gate.to,levelXP:xp,earnedSP:g.spPerLevel*gate.minLevel,ore,specMats:material,spRemaining:sp,attack,spec,gateGold:gate.gold,cores:gate.cores,lifetimeFloor:gate.lifetimeFloor}));
}
console.log('LEDGER TOTAL '+JSON.stringify({totalXP,totalGold,totalCore,totalOre,totalSpecMats,unusedSP:sp,merchantMaterialsGold:12*(totalOre+totalSpecMats),merchantCoreGold:150*totalCore}));
function fixture(k,grade,floor,profile,seed=71){
 let t=ctx(seed);
 let f=families[k],identity=identities[k]; // matched archetype set (all nine combos measured separately below)
 t.ev(`s=fresh(${JSON.stringify(f)});s.chosen=true;s.prestige.count=1;s.prestige.lifetime=${floor};s.cleared=${floor};s.floor=${floor};s.mode='farm';
  for(let k of Object.keys(artifactDefs))s.prestige.artifacts[k]=Math.min(${profile.art},artifactDefs[k].cap);
  s.items=[Object.assign(item("Prototype weapon","weapon",${JSON.stringify(f)}),{grade:${grade},identity:${JSON.stringify(identity)},traits:{2:0,3:1,4:2},abilities:{Absorb:5,Heal:5},active:["Absorb","Heal"],mastery:{rank:${profile.mastery},xp:0},natural:{}}),
    Object.assign(item("Iron Torso","armor"),{grade:4,identity:"Heavy",part:"Torso",traits:{2:0,3:2,4:2},abilities:{Fortification:5,Ward:5},active:["Fortification","Ward"],mastery:{rank:${profile.mastery},xp:0}}),
    Object.assign(item("Silkweave Legs","armor"),{grade:4,identity:"Light",part:"Legs",traits:{2:1,3:2,4:2},abilities:{Fortification:5,Ward:5},active:["Fortification","Ward"],mastery:{rank:${profile.mastery},xp:0}}),
    Object.assign(item("Merchant Ring","accessory"),{grade:4,identity:"Gold",traits:{2:0,3:0,4:0},abilities:{Fortune:5},active:["Fortune"],mastery:{rank:${profile.mastery},xp:0}})];
  s.equipped=[0,1,2,3];for(let i of s.items){i.level=levelCap(i);i.sp=0;for(let [k,m] of Object.entries(mats))if(allowed(i,m[0])){i.stats[m[0]]=i.cat==="weapon"&&m[0]!=="Attack"&&m[0]!==i.identity?Math.floor(cap(i)*${profile.nonSpec}):cap(i);if(${profile.ref})(i.refinement||={})[m[0]]=${profile.ref}}}
  s.hp=vit();s.running=true;`);
 return t;
}
const profiles=[{label:"moderate",art:25,ref:10,mastery:10,nonSpec:.5},{label:"developed",art:100,ref:20,mastery:25,nonSpec:1}];
// At each intended gate, profile all 9 family/identity combinations, then run actual farm samples
// for each family (three illustrative lineages). Current 200-floor encounter curves are unchanged.
for(let grade=4;grade<=8;grade++){
 const floor=floorByGrade[grade];
 for(const profile of profiles){
  let forecast=[];
  for(let k=0;k<3;k++){
   const t=fixture(k,grade,floor,profile);
   for(const id of identities){
    t.ev('s.items[0].identity='+JSON.stringify(id));
    // Preserve budget profile concentration on the specialization chosen for this forecast.
    t.ev(`for(let k of Object.keys(s.items[0].stats))s.items[0].stats[k]=k==="Attack"||k===s.items[0].identity?cap(s.items[0]):Math.floor(cap(s.items[0])*${profile.nonSpec});`);
    const x=t.obj(`(()=>{let w=s.items[0],rs=pools[s.floor-1].map(j=>{let m=mobs[j],hp=regularHP(s.floor,m);return forecast(w,{name:m[0],hp,max:hp,atk:regularATK(s.floor,m),boss:false})});let b=bosses[s.floor],bf=b?forecast(w,{name:b[0],hp:b[1],max:b[1],atk:b[2],boss:true}):null;
     return {dps:Math.round(rs.reduce((n,r)=>n+r.dps,0)/rs.length),worstNet:Math.round(Math.min(...rs.map(r=>r.net))),normalSurvive:rs.every(r=>r.survive),bossSec:bf?Math.round(bf.time):null,bossSurvive:bf?bf.survive:null,bossNet:bf?Math.round(bf.net):null}})()`);
    forecast.push({family:families[k],identity:id,...x});
   }
  }
  check('Grade '+grade+' '+profile.label+' at F'+floor+' nine finite combat forecasts',forecast.length===9&&forecast.every(x=>Number.isFinite(x.dps)&&x.dps>0&&Number.isFinite(x.worstNet)));
  console.log('FORECAST '+JSON.stringify({grade,floor,profile:profile.label,results:forecast}));
  for(let k=0;k<3;k++){
   let t=fixture(k,grade,floor,profile);const o=t.obj(`(()=>{let original=s.floor,hp=vit();for(let j=0;j<3000&&s.running;j++)tick(.2);let r=s.efficiency.floors[original]||emptyEff();return {floor:original,endFloor:s.floor,hp:Math.round(s.hp),maxHP:Math.round(hp),kills:r.kills,defeats:r.defeats,ms:r.ms,goldHour:Math.round(effRate(r.gold,r.ms)),primaryMasteryHour:Math.round(effRate(r.primaryMastery,r.ms)),materialsHour:Math.round(effRate(effMaterialTotal(r),r.ms)),qualified:effStable(r),running:s.running}})()`);
   console.log('FARM '+JSON.stringify({grade,profile:profile.label,family:families[k],identity:identities[k],...o}));
   check('Grade '+grade+' '+profile.label+' '+families[k]+' F'+floor+' simulation finite, no invalid floor/HP/gold',o.endFloor>=1&&o.endFloor<=200&&o.hp>=0&&Number.isFinite(o.goldHour)&&Number.isFinite(o.primaryMasteryHour)&&t.ev('Number.isFinite(s.gold+s.hp)&&s.hp<=vit()+1e-6'));
   // Actual isolated boss encounter, not a whole-floor clear; pre-set normal count for coverage.
   t=fixture(k,grade,floor,profile,71);
   const b=t.obj(`(()=>{let original=s.floor;s.cleared=original-1;s.prestige.lifetime=original-1;s.mode="push";s.count=requiredEncounters(original);s.enemy=null;s.wait=0;let j=0;
    for(;j<6000&&s.running&&s.floor===original&&s.mode==="push";j++)tick(.2);
    return {outcome:s.cleared>=original?"cleared":s.mode==="farm"?"defeated":"timeout",seconds:j/5,cleared:s.cleared,endFloor:s.floor,kills:s.kills,hp:Math.round(s.hp),maxHP:Math.round(vit()),cores:s.cores}})()`);
   console.log('BOSS '+JSON.stringify({grade,profile:profile.label,family:families[k],identity:identities[k],floor,...b}));
   check('Grade '+grade+' '+profile.label+' '+families[k]+' F'+floor+' actual isolated boss integrity',b.endFloor>=1&&b.endFloor<=200&&b.hp>=0&&b.hp<=b.maxHP+1&&(b.outcome!=="cleared"||b.cleared===floor&&b.kills===1&&b.cores===1)&&(b.outcome==="cleared"||b.cleared===floor-1&&b.kills===0));
  }
 }
}
console.log('Summary: '+pass+' passed, '+fail+' failed.');process.exitCode=fail?1:0;
