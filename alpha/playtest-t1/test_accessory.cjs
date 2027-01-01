'use strict';
const assert=require('node:assert/strict'),{context,seed,KEY}=require('./harness.cjs'),Old=require('../armor-slot-foundation/harness.cjs'),reg=require('../accessory-foundation/accessory-registry.json');
const plain=x=>JSON.parse(JSON.stringify(x));
function setup(c,f=20){c.ev(`choose('Sword');s.running=false;s.gold=1000;s.pilotWorld.clearedThrough={'r01-b01':${f}};s.pilotWorld.position={floor:${Math.max(1,f)},mode:'farm'};syncPosition();save()`)}
const imp=(c,obj)=>{c.ev('globalThis.raw='+JSON.stringify(JSON.stringify(obj)));return c.ev('importSave({text:()=>Promise.resolve(raw)})')};
let n=0;
async function test(label,fn){await fn();console.log('PASS '+label);n++}
(async()=>{
await test('54 historic designs, 54 unique signatures, exact aliases; inspect is read-only and locked by design',()=>{
 const c=context();setup(c);const before=c.snapshot();assert.equal(reg.entries.length,54);assert.equal(new Set(reg.entries.map(a=>a.signature.id)).size,54);assert(reg.entries.every(a=>!a.acquisitionEnabled&&!a.signature.acquisitionEnabled));assert.equal(reg.entries.find(a=>a.id==='EF-ACC-R-T1-04').displayName,'Jasper Ring');
 assert(!c.ev('accessoryCatalogUI()').includes('Ducat'));c.ev("toggleAccessoryCatalog();inspectAccessory('EF-ACC-R-T1-01')");assert(c.ev('accessoryCatalogUI()').includes('Guild Bronze'));assert(c.ev('accessoryCatalogUI()').includes('not obtainable'));
 for(let t=1;t<=3;t++)for(const cat of ['ring','amulet','cloak','talisman','brooch']){c.ev(`filterAccessoryCatalog(${t},'${cat}')`);const h=c.ev('accessoryCatalogUI()');for(const a of reg.entries.filter(a=>a.generation===t&&a.category===cat))assert(h.includes(((require('./tier-i-display.json').accessories[a.id]?.name||a.displayName)).replaceAll("'",'&#39;'))||h.includes(require('./tier-i-display.json').accessories[a.id]?.name||a.displayName)||h.includes(a.id))}
 assert.deepEqual(c.snapshot(),before)
});
await test('actual F20 clear grants existing Copper Ring once; F19 gate blocks, farming F20 does not duplicate',()=>{
 const c=context();setup(c,19);assert.equal(c.ev('buyRing()'),false);c.ev("s.pilotWorld.position={floor:20,mode:'push'};syncPosition();s.count=requiredEncounters(20);spawn();s.enemy.hp=0;reward();save()");let s=c.snapshot();assert.equal(s.items.filter(i=>i.cat==='accessory').length,1);assert(s.equipped.includes(s.items.findIndex(i=>i.cat==='accessory')));assert(c.ev("Slots.gate(s,'accessory-ring-1')"));c.ev('farm(20);spawn();s.enemy.hp=0;reward();save()');assert.equal(c.snapshot().items.filter(i=>i.cat==='accessory').length,1)
});
await test('100-gold price and insufficient funds; replace only Ring I; invalid indices and reserved slots cannot equip',()=>{
 const c=context();setup(c);assert(c.ev('buyRing()'));assert.equal(c.snapshot().gold,900);const j=c.snapshot().items.length-1;assert(c.ev('equipRing('+j+')'));assert(c.ev('buyRing()'));const k=c.snapshot().items.length-1;assert(c.ev('equipRing('+k+')'));assert(!c.snapshot().equipped.includes(j));assert(c.snapshot().equipped.includes(k));assert.equal(c.snapshot().items.filter(i=>i.cat==='accessory').length,2);assert.equal(c.snapshot().equipped.filter(i=>c.snapshot().items[i].cat==='accessory').length,1);assert(!c.ev('equipRing(0)'));assert(!c.ev('equipRing(9999)'));c.ev('s.gold=99;save()');assert(!c.ev('buyRing()'));assert.equal(c.snapshot().gold,99);for(const id of ['accessory-ring-2','accessory-amulet','accessory-cloak','accessory-talisman','accessory-brooch'])assert(!c.ev(`Slots.gate(s,'${id}')`))
});
await test('all five existing rarities and three identities retain exact bonus and combat EXP against parent',()=>{
 const a=Old.context(),b=context();setup(a);setup(b);for(const c of [a,b])c.ev('buyRing();equipRing(s.items.length-1)');
 for(let g=0;g<5;g++)for(const key of ['Gold','Materials','ABS']){for(const c of [a,b])c.ev(`Object.assign(gear().find(i=>i.cat==='accessory'),{grade:${g},identity:'${key}',stats:{Gold:17,Materials:23,ABS:29},traits:{2:0,3:1,4:2},mastery:{rank:4,xp:0}});spawn()`);const calc=c=>plain(c.ev("({bonus:accessoryKeys.map(k=>bonus(k)),xp:combatExperience(weapons()[0],s.enemy),ringXP:combatExperience(gear().find(i=>i.cat==='accessory'),s.enemy)})"));if(g===0&&key==='Gold'){seed(a,55);seed(b,55)}else{a.ev('rngSeed='+ (55+g));b.ev('rngSeed='+ (55+g))};a.ev('spawn()');b.ev('spawn()');assert.deepEqual(calc(a),calc(b));}
});
await test('donor queue protects Ring I equip and preserves fallback; purchases do not equip',()=>{
 const c=context();setup(c);c.ev("buyRing();equipRing(s.items.length-1);buyRing();buyWeapon('Hammer');s.selected=s.items.length-1;trainingDraftKind='level';trainingDraftTarget=5;addTraining();save()");assert(c.ev('startTraining()'));const before=c.snapshot();const j=before.items.findLastIndex(i=>i.cat==='accessory');assert(!c.ev('equipRing('+j+')'));assert.deepEqual(c.snapshot().equipped,before.equipped);assert(c.ev('buyRing()'));assert.deepEqual(c.snapshot().equipped,before.equipped)
});
await test('failed purchase and equip do not charge, lose gear, or overwrite last good save',()=>{
 for(const action of ['buyRing()','equipRing(s.items.length-1)']){const c=context();setup(c);c.ev('buyRing()');const before=c.snapshot(),raw=c.storage.get(KEY);c.fail(true);assert(!c.ev(action));const after=c.snapshot();for(const k of ['gold','items','equipped'])assert.deepEqual(after[k],before[k]);assert.equal(c.storage.get(KEY),raw)}
});
await test('explicit v30009 import retains armor slot and training state, item data, gold, equipped indices; duplicate slot and fake catalog gear rejected',async()=>{
 const a=Old.context();setup(a,35);a.ev("buyRing();equipRing(s.items.length-1);buyRing();s.materials={Leather:100,Plating:100,Fabric:100,Fiber:100};acquirePilot('EF-ARM-L-T1-01-HEAD');equipPilot(s.items.length-1);save()");const old=a.snapshot(),c=context({boot:true});assert(await imp(c,old));const v=c.snapshot();assert.equal(v.version,30010);for(const k of ['armorSlots','items','gold','donorTraining','equipped','pilotWorld'])assert.deepEqual(v[k],old[k]);const other=v.items.findLastIndex(i=>i.cat==='accessory');const bad={...v,equipped:[...v.equipped,other]};assert(!await imp(c,bad));const fake=plain(v);fake.items[other].gearCatalogId=reg.entries[0].id;assert(!await imp(c,fake));assert.deepEqual(c.snapshot().items,v.items);const reload=context({raw:JSON.stringify(v),boot:true,now:v.savedAt});assert.deepEqual(reload.snapshot().items,v.items)
});
console.log('TOTAL '+n+' accessory suites passed')
})().catch(e=>{console.error(e);process.exitCode=1});
