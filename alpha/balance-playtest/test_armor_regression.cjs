'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto');
function load(file, raw=null){
 const html=fs.readFileSync(file,'utf8'),src=html.split('<script type="text/plain" id="alphaGame">')[1].split('</script>')[0];
 let markup='',scrolls=0;
 const KEY='everforge-alpha-accessory-a5c-v1',storage=new Map(raw?[[KEY,raw]]:[]);
 const c=vm.createContext({console,crypto:webcrypto,TextEncoder,AlphaSession:{locked:true,verifiedRaw:raw},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},Date,Blob,URL,confirm:()=>true,alert:()=>{},setInterval(){},setTimeout(){},location:{protocol:'file:',reload(){}},window:{addEventListener(){},scrollTo(){scrolls++}},document:{hidden:false,addEventListener(){},activeElement:null,createElement(t){if(t==='template')return {set innerHTML(v){markup=v},content:{childNodes:[]}};return {}},getElementById(){return {childNodes:[]}}}});
 const ev=s=>vm.runInContext(s,c);
 ev(src.slice(0,src.lastIndexOf('render();catchup(away);save();')));
 return {ev,markup:()=>markup,scrolls:()=>scrolls,raw:()=>storage.get(KEY),backup:()=>storage.get(KEY+'-pre-prestige-30016')};
}
const parent=load('../companion-playtest/index.html');
parent.ev("choose('Sword');s.gold=1234;s.materials.Ore=19;s.items[0].stats.Attack=12;s.running=true;save()");
const old=parent.raw(),migrated=load('index.html',old),same=JSON.parse(migrated.ev('JSON.stringify(s)'));
assert.deepEqual(same,{...JSON.parse(old),version:30018});
migrated.ev('save()');assert.equal(migrated.backup(),old);assert.equal(JSON.parse(migrated.raw()).version,30018);
console.log('PASS alpha.9 → alpha.11 exact state migration (except schema); running flag and raw rollback backup preserved.');
const c=load('index.html');c.ev("choose('Sword');s.gold=100000000;s.cores=100000;s.materials={Leather:10000,Plating:10000,Fabric:10000,Fiber:10000};save();setTab('merchant');changeShopSection('Tier I armor')");
assert.match(c.markup(),/Tier I armor/);
assert.match(c.markup(),/Unlock at lifetime floor 15/);
assert.equal(c.ev("buyCatalogArmor('EF-ARM-L-T1-01-HEAD')"),false);
assert.equal(c.ev("buyCatalogArmor('EF-ARM-L-T1-01-HANDS')"),false);
assert.equal(c.ev("buyCatalogArmor('EF-ARM-L-T1-01-FEET')"),false);
assert.equal(c.ev("buyCatalogArmor('EF-ARM-L-T2-01-TORSO')"),false);
assert.equal(c.ev("buyCatalogArmor('__proto__')"),false);
assert.equal(c.ev("s.running=true;buyCatalogArmor('EF-ARM-L-T1-01-TORSO')"),false);
c.ev("s.running=false;s.gold=99");
assert.equal(c.ev("buyCatalogArmor('EF-ARM-L-T1-01-TORSO')"),false);
c.ev("s.gold=100000000;s.pilotWorld.clearedThrough={'r01-b01':60};s.pilotWorld.position={floor:61,mode:'push'};syncPosition();save()");
const ids=JSON.parse(c.ev("JSON.stringify(Slots.data.pieces.filter(p=>p.generation===1).map(p=>p.id))"));
assert.equal(ids.length,45);assert.equal(new Set(ids).size,45);
let transitions=0;
for(const id of ids){
 const before=c.ev('s.gold');
 assert.equal(c.ev("buyCatalogArmor("+JSON.stringify(id)+")"),true,id);
 assert.equal(c.ev('s.gold'),before-100);
 const idx=c.ev('s.selected'),j=c.ev('Slots.catalogClassIndex(s.items[s.selected])');
 assert.equal(c.ev('Slots.slotFor(s.items[s.selected])').startsWith('armor-'),true);
 assert.equal(c.ev('equipCatalogArmor('+idx+')'),true);
 assert.equal(c.ev("Object.values(Slots.loadout(s,s.equipped)).filter(k=>k===s.selected).length"),1);
 c.ev("s.items[s.selected].level=5;s.items[s.selected].xp=0");
 assert.equal(c.ev('evolve('+((j+1)%3)+')'),false);
 assert.equal(c.ev('s.items[s.selected].grade'),0);
 for(let g=0;g<8;g++){
  c.ev("s.items[s.selected].level="+[5,8,15,20,30,35,40,45][g]+";s.items[s.selected].xp=0;"+(g>=2?"s.items[s.selected].stats[requirement(s.items[s.selected])]="+[0,0,60,100,150,230,330,480][g]+";":""));
  c.ev("setTab('equipment');setDetail('Evolution')");
  assert.match(c.markup(),/Next evolution/);
  if(g<4)c.ev('evolve('+(g===0?j:0)+')');
  else {const before=c.ev('s.gold'),cores=c.ev('s.cores'),r=JSON.parse(c.ev('JSON.stringify({...RarityTrial.get('+ (g+1) +'),...evolutionPrice(s.items[s.selected])})'));
    c.ev("s.items[s.selected].sp=13;s.items[s.selected].mastery={rank:0,xp:0};delete s.items[s.selected].mastery");
    assert.equal(c.ev("s.running=true;advanceArmorTrial()"),false);c.ev('s.running=false');
    assert.equal(c.ev('advanceArmorTrial()'),true,id+' rare '+g);assert.equal(c.ev('s.gold'),before-r.gold);assert.equal(c.ev('s.cores'),cores-r.cores);assert.equal(c.ev('s.items[s.selected].sp'),13);
    assert.equal(c.ev('cap(s.items[s.selected])'),r.statCap);assert.equal(c.ev('levelCap(s.items[s.selected])'),r.levelCap);
  }
  assert.equal(c.ev('s.items[s.selected].grade'),g+1,id+' grade '+g);
  assert.equal(c.ev('s.items[s.selected].armorDesignId'),id);
  assert.equal(c.ev('s.items[s.selected].identity'),c.ev('Slots.catalogClass(s.items[s.selected])'));
  assert.equal(c.ev('itemLabel(s.items[s.selected])'),c.ev('armorFormTitle(s.items[s.selected].armorDesignId,s.items[s.selected].grade,s.items[s.selected].name)'));
  assert.equal(c.ev('storageBlocked'),false,id+' storage');
  transitions++;
 }
 assert(c.ev('save()'));
}
assert.equal(transitions,360);
assert.equal(c.ev("Collection.count(s.gearCollection,'t1-armor')"),405);
console.log("PASS all 405 armor forms recorded by real acquisition/evolution transactions");
assert.equal(c.ev("Object.values(Slots.loadout(s,s.equipped)).length"),6);
const memberships=JSON.parse(c.ev("JSON.stringify(Slots.membership(s))"));assert.equal(Object.values(memberships).flat().length,5);assert.equal(Object.values(memberships)[0].length,5);
assert.equal(c.ev("s.items.filter(x=>x.armorDesignId!==undefined).length"),45);
console.log('PASS all 45 Common pieces purchase, full fixed classes and slot mapping, 360 evolution transitions, 5-piece membership and save validation.');
// Existing pilots remain separate, retain gate, cap, stats and effect; replacing one does not delete it.
c.ev("s.running=false;save()");
assert.equal(c.ev("acquirePilot('EF-ARM-L-T1-01-HEAD')"),true);
const pilot=c.ev('s.selected');
assert.equal(c.ev('Slots.isPilot(s.items[s.selected])'),true);
assert.equal(c.ev('equipPilot('+pilot+')'),true);
assert.equal(c.ev("Slots.loadout(s,s.equipped)['armor-head']"),pilot);
const fullHead=c.ev("s.items.findIndex(i=>i.armorDesignId==='EF-ARM-L-T1-01-HEAD')");
assert.equal(c.ev("equipCatalogArmor("+fullHead+")"),true);
assert.equal(c.ev("Slots.loadout(s,s.equipped)['armor-head']"),fullHead);
assert.equal(c.ev("Slots.isPilot(s.items["+pilot+"])"),true);
assert.equal(c.ev("unequipCatalogArmor("+fullHead+")"),true);
assert.equal(c.ev("Slots.loadout(s,s.equipped)['armor-head']"),undefined);
assert.equal(c.ev("equipCatalogArmor("+fullHead+")"),true);
c.ev("s.selected="+fullHead+";bagView=false;setDetail('Synthesis');s.items[s.selected].sp=5;s.items[s.selected].stats.Ward=0");
const sp=c.ev('s.items[s.selected].sp'),mat=c.ev('s.materials.Fabric');c.ev("synth('Fabric',1)");
assert.equal(c.ev('s.items[s.selected].sp'),sp-1);assert.equal(c.ev('s.materials.Fabric'),mat-1);
assert.equal(c.ev("s.items[s.selected].stats.Ward"),3);
c.ev("const sample=s.items[s.selected];sample.level=0;sample.xp=0;gain(sample,xp(sample),true)");
assert.equal(c.ev("s.items[s.selected].level"),1);
assert(c.ev('save()'));
const raw=c.raw(),reloaded=load('index.html',raw);
assert.deepEqual(JSON.parse(reloaded.ev('JSON.stringify(s)')),JSON.parse(raw));
console.log('PASS old pilots preserved, ordinary head equip/unequip, synthesis and EXP, complete schema-30018 reload.');
// Reject wrong identity, unsupported piece/part, premature equip, pilot-field alias and duplicates.
for(const injection of [
 "x.items.find(i=>i.armorDesignId).identity='Medium'",
 "x.items.find(i=>i.armorDesignId).armorDesignId='EF-ARM-L-T2-01-HEAD'",
 "x.items.find(i=>i.armorDesignId).part='Feet'",
 "x.items.find(i=>i.armorDesignId).gearCatalogId='EF-ARM-L-T1-01-HEAD'",
 "x.equipped.push(x.equipped[1])",
 "x.pilotWorld.clearedThrough={'r01-b01':0}"
]){
 assert.throws(()=>reloaded.ev("(()=>{const x=JSON.parse(JSON.stringify(s));"+injection+";Account.validate(x)})()"));
}
console.log('PASS invalid ID, classification, part, duplicate-slot/loadout and gate corruption rejected.');
const t=load('index.html');
t.ev("choose('Sword');s.gold=100000;s.cores=100;s.materials={Leather:100,Plating:100,Fabric:100,Fiber:100};s.pilotWorld.clearedThrough={'r01-b01':60};s.pilotWorld.position={floor:61,mode:'push'};syncPosition();save()");
for(const slot of ['HEAD','HANDS','FEET']){
 const id='EF-ARM-M-T1-01-'+slot;
 assert.equal(t.ev("buyCatalogArmor("+JSON.stringify(id)+")"),true);
 const j=t.ev('s.selected');assert.equal(t.ev('equipCatalogArmor('+j+')'),true);
 t.ev("s.selected="+j+";s.items[s.selected].sp=10;s.items[s.selected].level=5;s.items[s.selected].stats.Ward=cap(s.items[s.selected])");
 const res=t.ev("refine('Fabric',1)");assert.equal(res,true);
 t.ev("coins().Ward=1;teach('Ward')");assert.equal(t.ev('s.items[s.selected].abilities.Ward'),1);
 assert.equal(t.ev('s.items[s.selected].active.includes("Ward")'),true);
 t.ev("s.items[s.selected].level=levelCap(s.items[s.selected]);s.items[s.selected].xp=0;gain(s.items[s.selected],1,true)");
 assert(t.ev('masteryRank(s.items[s.selected])+masteryXP(s.items[s.selected])')>0);
 assert.equal(t.ev('storageBlocked'),false);
 assert.equal(t.ev('unequipCatalogArmor('+j+')'),true);
 t.ev("s.items["+j+"].stats.Ward=15;s.items["+j+"].level=5;spectrum("+j+")");
 assert(!t.ev("s.items.some(i=>i.armorDesignId==="+JSON.stringify(id)+")"));
 assert.equal(t.ev('storageBlocked'),false);
}
assert(t.ev('save()'));
console.log('PASS ordinary refinement, armor ability, mastery, and spectrum consumption on all three previously bounded slots.');
// Independent matching-piece bonus counts, all nine sets; mixed rarity and substitutions.
const b=load('index.html');b.ev("choose('Sword');s.gold=99999;s.cores=999;s.pilotWorld.clearedThrough={'r01-b01':60};s.pilotWorld.position={floor:61,mode:'push'};syncPosition();save()");
const sets=JSON.parse(b.ev("JSON.stringify(Slots.data.sets.filter(q=>q.generation===1))"));
for(const set of sets)for(const id of set.members)assert.equal(b.ev("buyCatalogArmor("+JSON.stringify(id)+")"),true);
const index=id=>b.ev("s.items.findIndex(i=>i.armorDesignId==="+JSON.stringify(id)+")");
for(const set of sets){
 b.ev("s.equipped=[0];save()");
 const rules=JSON.parse(b.ev("JSON.stringify(Slots.setRules["+JSON.stringify(set.id)+"])"));
 for(let n=0;n<=5;n++){
  if(n){assert.equal(b.ev("equipCatalogArmor("+index(set.members[n-1])+")"),true);}
  const want=rules.steps.reduce((a,v,j)=>a+(n>=[2,3,5][j]?v:0),0);
  assert.equal(b.ev("Slots.setMembership(s)["+JSON.stringify(set.id)+"]||0"),n);
  for(const key of rules.keys)assert.equal(b.ev("setBonus("+JSON.stringify(key)+")"),want);
 }
 const id=set.id;const v=b.ev("JSON.stringify(Slots.setEffects(s))");
 assert(b.ev("save()"));
 const reload=load('index.html',b.raw());assert.equal(reload.ev("JSON.stringify(Slots.setEffects(s))"),v);
 const rule=JSON.parse(b.ev("JSON.stringify(Slots.setRules["+JSON.stringify(id)+"])"));
 const expr={offline:"capSeconds()",ward:"defense(true)",defense:"defense(false)",recovery:"recovery(s.items[0],{name:'Wolf'})",attack:"hitBase(s.items[0],{name:'Wolf',hp:100,max:100,boss:false})",xpPct:"combatExperience(s.items[0],{name:'Wolf',xp:100})",beastPct:"setLootPct('Fang',{name:'Wolf'},true)",mineralPct:"setLootPct('Ore',{name:'Wolf'},true)"};
 for(const key of rule.keys){const actual=b.ev(expr[key]);b.ev("var prevRule=Slots.setRules["+JSON.stringify(id)+"];delete Slots.setRules["+JSON.stringify(id)+"]");const noBonus=b.ev(expr[key]);b.ev("Slots.setRules["+JSON.stringify(id)+"]=prevRule");assert(actual>noBonus,id+' '+key+' gameplay hook');}
 assert.equal(b.ev("unequipCatalogArmor("+index(set.members[4])+")"),true);
 assert.equal(b.ev("Slots.setMembership(s)["+JSON.stringify(set.id)+"]"),4);
 for(const key of rules.keys)assert.equal(b.ev("setBonus("+JSON.stringify(key)+")"),rules.steps[0]+rules.steps[1]);
}
// Mixed 3+2 sets and replacement of same slot (no duplicate counting).
b.ev("s.equipped=[0];save()");
const A=sets[0],B=sets[1];for(const id of [...A.members.slice(0,3),...B.members.slice(3)])assert(b.ev("equipCatalogArmor("+index(id)+")"));
assert.equal(b.ev("Slots.setMembership(s)["+JSON.stringify(A.id)+"]"),3);
assert.equal(b.ev("Slots.setMembership(s)["+JSON.stringify(B.id)+"]"),2);
assert(b.ev("equipCatalogArmor("+index(B.members[0])+")"));
assert.equal(b.ev("Slots.setMembership(s)["+JSON.stringify(A.id)+"]"),2);
assert.equal(b.ev("Slots.setMembership(s)["+JSON.stringify(B.id)+"]"),3);
b.ev("setTab('equipment');switchGear('Equipped')");
assert.equal((b.markup().match(/data-slot="/g)||[]).length,13);
assert.match(b.markup(),/shape-head/);assert.match(b.markup(),/shape-torso/);assert.match(b.markup(),/shape-legs/);assert.match(b.markup(),/shape-hands/);assert.match(b.markup(),/shape-feet/);assert.match(b.markup(),/Matching set bonuses/);
assert.match(b.markup(),/Ring II/);assert.match(b.markup(),/2 pc:/);
assert(b.ev("acquirePilot('EF-ARM-L-T1-01-HEAD')"));assert(b.ev("equipPilot(s.selected)"));
assert.equal(b.ev("Slots.setMembership(s)["+JSON.stringify(B.id)+"]"),2);
assert.equal(b.ev("setLootPct('Fang',{name:'Wolf'},false)"),0);
console.log('PASS every set at 0–5 pieces, gameplay hook integration, mixed sets, replacement, reload, pilot exclusion and all 13 fixed slots.');
// Direct advance guards for unsupported generic armor, invalid resource and wrong class attributes.
const g=load('index.html');g.ev("choose('Sword');s.gold=1000000;s.cores=100;s.pilotWorld.clearedThrough={'r01-b01':60};s.pilotWorld.position={floor:61,mode:'push'};syncPosition();save();buyCatalogArmor('EF-ARM-L-T1-01-TORSO');let it=s.items[s.selected];it.grade=4;it.identity='Light';it.traits={2:0,3:0,4:0};it.level=30;it.stats={Defense:200,Ward:149};save()");
assert.equal(g.ev('advanceArmorTrial()'),false);g.ev('it.stats.Ward=150;it.level=29');assert.equal(g.ev('advanceArmorTrial()'),false);g.ev('it.level=30;s.cores=3');assert.equal(g.ev('advanceArmorTrial()'),false);g.ev('s.cores=4;s.gold=11999');assert.equal(g.ev('advanceArmorTrial()'),false);g.ev('s.gold=12000');assert.equal(g.ev('advanceArmorTrial()'),true);
assert.equal(g.ev('s.gold'),0);assert.equal(g.ev('s.cores'),0);
g.ev('s.selected=1');assert.equal(g.ev('advanceArmorTrial()'),false);
assert.throws(()=>g.ev("(()=>{const x=JSON.parse(JSON.stringify(s));x.items[1].grade=5;Account.validate(x)})()"));
console.log('PASS upper-grade gate rejects incomplete requirements, insufficient resources and legacy gear.');
