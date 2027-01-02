'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto');
function load(file, raw=null){
 const html=fs.readFileSync(file,'utf8'),src=html.split('<script type="text/plain" id="alphaGame">')[1].split('</script>')[0];
 let markup='',scrolls=0;
 const KEY='everforge-alpha-accessory-a5c-v1',storage=new Map(raw?[[KEY,raw]]:[]);
 const c=vm.createContext({console,crypto:webcrypto,TextEncoder,AlphaSession:{locked:true,verifiedRaw:raw},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},Date,Blob,URL,confirm:()=>true,alert:()=>{},setInterval(){},setTimeout(){},location:{protocol:'file:',reload(){}},window:{addEventListener(){},scrollTo(){scrolls++}},document:{hidden:false,addEventListener(){},activeElement:null,createElement(t){if(t==='template')return {set innerHTML(v){markup=v},content:{childNodes:[]}};return {}},getElementById(){return {childNodes:[]}}}});
 const ev=s=>vm.runInContext(s,c);
 ev(src.slice(0,src.lastIndexOf('render();catchup(away);save();')));
 return {ev,markup:()=>markup,scrolls:()=>scrolls,raw:()=>storage.get(KEY),backup:()=>storage.get(KEY+'-pre-armor-30011')};
}
const parent=load('../combat-tab-playtest/index.html');
parent.ev("choose('Sword');s.gold=1234;s.materials.Ore=19;s.items[0].stats.Attack=12;s.running=true;save()");
const old=parent.raw(),migrated=load('index.html',old),same=JSON.parse(migrated.ev('JSON.stringify(s)'));
assert.deepEqual(same,{...JSON.parse(old),version:30012});
migrated.ev('save()');assert.equal(migrated.backup(),old);assert.equal(JSON.parse(migrated.raw()).version,30012);
console.log('PASS alpha.4 → alpha.5 exact state migration (except schema); running flag and raw rollback backup preserved.');
const c=load('index.html');c.ev("choose('Sword');s.gold=1000000;s.cores=10000;s.materials={Leather:10000,Plating:10000,Fabric:10000,Fiber:10000};save();setTab('merchant');changeShopSection('Tier I armor')");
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
c.ev("s.gold=1000000;s.pilotWorld.clearedThrough={'r01-b01':60};s.pilotWorld.position={floor:61,mode:'push'};syncPosition();save()");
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
 for(let g=0;g<4;g++){
  c.ev("s.items[s.selected].level="+[5,8,15,20][g]+";s.items[s.selected].xp=0;"+(g>=2?"s.items[s.selected].stats[requirement(s.items[s.selected])]="+[0,0,60,100][g]+";":""));
  c.ev("setTab('equipment');setDetail('Evolution')");
  assert.match(c.markup(),/Next evolution/);
  c.ev('evolve('+(g===0?j:0)+')');
  assert.equal(c.ev('s.items[s.selected].grade'),g+1,id+' grade '+g);
  assert.equal(c.ev('s.items[s.selected].armorDesignId'),id);
  assert.equal(c.ev('s.items[s.selected].identity'),c.ev('Slots.catalogClass(s.items[s.selected])'));
  assert.equal(c.ev('itemLabel(s.items[s.selected])'),c.ev('armorFormTitle(s.items[s.selected].armorDesignId,s.items[s.selected].grade,s.items[s.selected].name)'));
  assert.equal(c.ev('storageBlocked'),false,id+' storage');
  transitions++;
 }
 assert(c.ev('save()'));
}
assert.equal(transitions,180);
assert.equal(c.ev("Object.values(Slots.loadout(s,s.equipped)).length"),6);
const memberships=JSON.parse(c.ev("JSON.stringify(Slots.membership(s))"));assert.equal(Object.values(memberships).flat().length,5);assert.equal(Object.values(memberships)[0].length,5);
assert.equal(c.ev("s.items.filter(x=>x.armorDesignId!==undefined).length"),45);
console.log('PASS all 45 Common pieces purchase, full fixed classes and slot mapping, 180 evolution transitions, 5-piece membership and save validation.');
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
console.log('PASS old pilots preserved, ordinary head equip/unequip, synthesis and EXP, complete schema-30012 reload.');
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
