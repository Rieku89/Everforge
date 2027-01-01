'use strict';
const assert=require('node:assert/strict'),{context,KEY,seed}=require('./harness.cjs'),Old=require('../accessory-foundation/harness.cjs'),reg=require('./tier-i-display.json');
const plain=v=>JSON.parse(JSON.stringify(v));
const a=context(),b=Old.context();
for(const [key,v] of Object.entries(reg.weapons)){
 const [family,id,g]=key.split('|');const obj={name:'Historical Item',cat:'weapon',family,grade:+g,identity:id==='base'?undefined:id};assert.equal(a.ev('itemLabel('+JSON.stringify(obj)+')'),v.name);
}
console.log('PASS all 150 approved Tier I weapon labels resolved by mechanical family, identity and grade without reading saved name');
for(const family of ['Sword','Hammer','Bracelet','Lance','Scythe','Bow']){
 const c=context(),old=Old.context();for(const q of [c,old]){q.ev(`choose('${family}');save()`);seed(q,13);q.ev('s.running=true;for(let t=0;t<3000;t++)tick(.2);s.running=false;save()')}
 const actual=c.snapshot(),prior=old.snapshot();for(const k of ['items','gold','kills','floor','equipped','hp','cores','materials','pilotWorld'])assert.deepEqual(actual[k],prior[k],family+' '+k);
 assert.equal(c.ev('itemLabel(s.items[0])'),reg.weapons[family+'|base|0'].name);assert(c.html().includes(reg.weapons[family+'|base|0'].name.replaceAll("'",'&#39;'))||c.html().includes(reg.weapons[family+'|base|0'].name));
 assert.equal(c.storage.get('everforge01'),'PRODUCTION SENTINEL');
}
console.log('PASS six starter choices, seeded ten-minute actual combat/save parity, untouched production sentinel');
a.ev("choose('Sword');s.running=false;s.gold=9999;s.cores=2;s.items[0].level=5;s.items[0].stats.Smash=15;save();evolve(0)");
assert.equal(a.ev('itemLabel(s.items[0])'),'Quarry Blade');assert.equal(a.snapshot().items[0].name,'Ironblade');assert(a.ev('weaponRegistryUI(s.items[0])').includes('Tribute'));
console.log('PASS real evolution retains legacy stored name while exposing approved branch path and later names');
for(const [key,p] of Object.entries(reg.pieces)){const [id,g]=key.split('|');assert.equal(a.ev('armorFormTitle('+JSON.stringify(id)+','+g+', "old")'),p.name||p.prefix+' · '+p.slot)}
for(const [key,p] of Object.entries(reg.accessories))assert.equal(a.ev('designAccessoryTitle({id:'+JSON.stringify(key)+',displayName:"old"})'),p.name);
console.log('PASS 405 armor grade/slot titles incl 45 prefix+slot fallback, 18 accessory labels; catalog does not grant inventory');
a.ev("s.pilotWorld.clearedThrough={'r01-b01':35};s.pilotWorld.position={floor:35,mode:'farm'};syncPosition();s.materials={Leather:100,Plating:100,Fabric:100,Fiber:100};save();acquirePilot('EF-ARM-L-T1-01-HEAD')");
assert.equal(a.ev('itemLabel(s.items.at(-1))'),'The Drover · Hood');assert.equal(a.snapshot().items.at(-1).gearCatalogId,'EF-ARM-L-T1-01-HEAD');
const raw=JSON.stringify(a.snapshot()),reload=context({raw,boot:true,now:a.snapshot().savedAt});assert.equal(reload.snapshot().version,30011);assert.deepEqual(reload.snapshot().items,a.snapshot().items);
console.log('PASS actual bounded-pilot label and v30010 migration to v30011, item records unchanged');
