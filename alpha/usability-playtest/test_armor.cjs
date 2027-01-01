'use strict';
const assert=require('node:assert/strict'),{context,KEY,seed,legacyFixture}=require('./harness.cjs'),Old=require('../donor-training-foundation/harness.cjs'),S=require('../armor-slot-foundation/slots.cjs');
const plain=v=>JSON.parse(JSON.stringify(v)),setNames=['head','hands','feet'],config=S.data.pilots,bySlot=slot=>Object.values(config).filter(x=>x.slot===slot).map(x=>x.id);
const allIds=Object.keys(config),head=bySlot('head'),hands=bySlot('hands'),feet=bySlot('feet');
let n=0;
async function test(name,fn){await fn();console.log('PASS '+name);n++}
function setup(c,f=35){
 c.ev(`choose('Sword');s.running=false;s.gold=10000;s.materials={Leather:100,Plating:100,Fabric:100,Fiber:100};s.pilotWorld.clearedThrough={'r01-b01':${f}};s.pilotWorld.position={floor:${Math.max(1,f)},mode:${f?'"farm"':'"push"'}};syncPosition();save()`);
}
const acq=(c,id)=>c.ev(`acquirePilot(${JSON.stringify(id)})`);
function index(c,id){return c.snapshot().items.findIndex(i=>i.gearCatalogId===id)}
const equip=(c,id)=>c.ev('equipPilot('+index(c,id)+')');
const importRaw=(c,obj)=>{c.ev('globalThis.raw='+JSON.stringify(JSON.stringify(obj)));return c.ev('importSave({text:()=>Promise.resolve(raw)})')};
const calc=c=>plain(c.ev("({def:defense(false),ward:defense(true),cap:capSeconds(),recover:recovery(weapons()[0],{}),interval:attackInterval(weapons()[0]),vit:vit(),incoming:incomingFactor(false),speed:Slots.effect(s,'SpeedPct')})"));
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`);
(async()=>{
await test('recovered 13-slot registry, 27 sets / 135 stable piece IDs, five unique slots per set, nine available and exact approved display aliases; no active set bonus',()=>{
 assert.equal(S.data.slots.length,13);assert.equal(S.data.slots.filter(x=>x.released).length,8);assert.equal(S.data.sets.length,27);assert.equal(S.data.pieces.length,135);assert.equal(Object.keys(config).length,9);
 for(const q of S.data.sets){assert.equal(q.bonusActive,false);assert.equal(q.members.length,5);assert.equal(new Set(q.members.map(id=>S.data.pieces.find(x=>x.id===id).slot)).size,5)}
 assert.equal(config['EF-ARM-L-T1-02-HANDS'].displayName,'Silverstitch Gloves');
 assert.equal(config['EF-ARM-H-T1-01-HEAD'].name,'Bastion Helm');
 for(const x of [...head,...hands])assert.equal(config[x].source,'recovered-06b');
 for(const x of feet)assert.equal(config[x].source,'temporary-boots')
});
await test('actual lifetime gate F15/F25/F35, reserved accessory slots locked, no portal or displayed floor shortcut, existing ring and starter slots unchanged',()=>{
 for(const [slot,f] of [['head',15],['hands',25],['feet',35]]){
  const c=context();setup(c,f-1);const id=bySlot(slot)[0],before=c.snapshot();assert.equal(acq(c,id),false);assert.equal(c.snapshot().gold,before.gold);assert.equal(c.ev(`Slots.gate(s,'armor-${slot}')`),false);
  c.ev(`s.pilotWorld.clearedThrough['r01-b01']=${f};syncPosition();save()`);assert(acq(c,id));assert.equal(c.snapshot().items.at(-1).gearCatalogId,id)
 }
 const c=context();setup(c,19);assert.equal(c.ev("Slots.gate(s,'accessory-ring-1')"),false);c.ev("s.pilotWorld.clearedThrough['r01-b01']=20;syncPosition();save();buyRing()");assert.equal(c.snapshot().items.at(-1).name,'Copper Ring');assert(c.ev("Slots.gate(s,'accessory-ring-1')"));assert(!c.ev("Slots.gate(s,'accessory-ring-2')"))
});
await test('all nine exact cost/material debits, fresh IDs, repeated purchases, same-slot replacement, independent slots, user-controlled unequip, no purchase while running',()=>{
 const c=context();setup(c);for(const id of allIds){const a=c.snapshot(),p=config[id];assert(acq(c,id));const b=c.snapshot();assert.equal(b.gold,a.gold-p.gold);for(const [k,m] of Object.entries(p.materials))assert.equal(b.materials[k],a.materials[k]-m);assert.equal(b.items.at(-1).armorInstance,b.armorSlots.nextId-1);assert(equip(c,id))}
 let s=c.snapshot();assert.equal(s.equipped.length,6);assert.deepEqual(s.equipped.slice(0,3),[0,1,2]);assert.equal(new Set(s.items.filter(x=>x.armorInstance).map(x=>x.armorInstance)).size,9);assert(acq(c,head[0]));assert.equal(c.snapshot().items.at(-1).armorInstance,10);
 const idx=c.snapshot().items.length-1;assert(c.ev(`equipPilot(${idx})`));assert.equal(c.snapshot().equipped.length,6);assert(c.ev(`unequipPilot(${idx})`));assert.equal(c.snapshot().equipped.length,5);
 c.ev('s.running=true;save()');let before=c.snapshot();assert.equal(acq(c,head[0]),false);assert.equal(c.ev(`equipPilot(${idx})`),false);assert.equal(c.snapshot().gold,before.gold);assert.equal(c.snapshot().items.length,before.items.length)
});
await test('all 128 combined head/hands/feet states at +0/+10: exact bounded defense, Ward, offline minutes, recovery and speed; no extra HP or trait modifiers',()=>{
 const c=context();setup(c);const base=calc(c);for(const id of allIds)assert(acq(c,id));
 const indices=Object.fromEntries(allIds.map(id=>[id,index(c,id)]));
 for(const L of [0,10])for(const a of [null,...head])for(const b of [null,...hands])for(const d of [null,...feet]){
  const ids=[a,b,d].filter(Boolean),list=[0,1,2,...ids.map(id=>indices[id])];c.ev(`s.equipped=${JSON.stringify(list)};for(const i of s.items.filter(Slots.isPilot)){i.level=${L};i.xp=0}Account.validate(s)`);
  const actual=calc(c),exp={};for(const id of ids)for(const [k,[v,z,q]] of Object.entries(config[id].effects))exp[k]=(exp[k]||0)+v+z*Math.floor(L/q);
  close(actual.def,base.def+(exp.Defense||0));close(actual.ward,base.ward+(exp.Ward||0));close(actual.cap,base.cap+(exp.Endurance||0)*60);close(actual.recover,base.recover+(exp.Recovery||0));close(actual.interval,base.interval/(1+(exp.SpeedPct||0)/100));close(actual.vit,base.vit);close(actual.incoming,base.incoming)
 }
 for(const id of allIds)for(let l=0;l<=10;l++){const e=S.effects({gearCatalogId:id,level:l});for(const [k,[v,z,q]] of Object.entries(config[id].effects))assert.equal(e[k],v+z*Math.floor(l/q))}
});
await test('actual tick damage uses bounded physical and magic effects; real reward HP recovery applies once with HP cap',()=>{
 const a=context(),b=context();setup(a);setup(b);for(const id of [head[2],hands[2],feet[1]]){assert(acq(b,id));assert(equip(b,id))}
 for(const c of [a,b])c.ev("s.hp=100;s.running=true;spawn();s.enemy.atk=50;s.enemy.magic=false;s.enemyClock=2;s.clock=0;tick(.2)");
 assert(b.snapshot().hp>a.snapshot().hp); // heavy helm + gauntlet
 // Freeguard + Silverstitch for magic.
 b.ev('s.running=false;save()');assert(acq(b,head[1]));assert(equip(b,head[1]));assert(acq(b,hands[0]));assert(equip(b,hands[0]));
 for(const c of [a,b])c.ev("s.hp=100;s.running=true;spawn();s.enemy.atk=50;s.enemy.magic=true;s.enemyClock=2;s.clock=0;tick(.2)");
 assert(b.snapshot().hp>a.snapshot().hp);
 // Medium glove and medium boot: extra fixed kill recovery; actual reward path.
 b.ev('s.running=false;save()');assert(acq(b,hands[1]));assert(equip(b,hands[1]));
 for(const c of [a,b])c.ev("s.hp=50;s.running=true;spawn();s.enemy.hp=0;reward();save()");
 close(b.snapshot().hp-a.snapshot().hp,2);assert.equal(b.snapshot().kills,a.snapshot().kills)
});
await test('real EXP, cap overflow discarded, no mastery/SP/refinement/abilities/evolution/transfer/donor use, powder max bounded; old gear preserved',()=>{
 const c=context();setup(c);const id=head[0];assert(acq(c,id));assert(equip(c,id));const j=index(c,id);
 c.ev("s.running=true;spawn();s.enemy.xp=100;s.enemy.hp=0;reward();save()");let s=c.snapshot();assert.equal(s.items[j].level,1);assert.equal(s.items[j].xp,0);assert.equal(s.items[j].sp,0);
 c.ev(`s.running=false;s.selected=${j};s.powders=20;save()`);assert.equal(c.ev("powderPilot('max')"),true);s=c.snapshot();assert.equal(s.items[j].level,10);assert.equal(s.powders,11);assert.equal(s.items[j].sp,0);assert.equal(s.items[j].mastery,undefined);
 c.ev("s.running=true;spawn();s.enemy.xp=10000;s.enemy.hp=0;reward();s.running=false;save()");assert.equal(c.snapshot().items[j].xp,0);assert(c.ev(`unequipPilot(${j})`));let before=c.snapshot();
 assert(c.ev(`donorBlock(${j})`).includes('Pilot'));c.ev(`s.selected=${j};evolve(0);synth('Leather');refine('Leather');teach('Ward');selectIdentity(1);spectrum(${j});sellGear(${j});save()`);assert.deepEqual(c.snapshot().items[j],before.items[j]);assert.equal(c.snapshot().gold,before.gold);assert(c.html().includes('no rarity evolution, SP, synthesis, mastery'))
});
await test('active donor queue protects slot transitions, preserves exact loadout and pilot progress; presets valid and unequipped item can be restored',()=>{
 const c=context();setup(c);for(const id of [head[0],hands[1],feet[2]]){assert(acq(c,id));assert(equip(c,id))}
 c.ev("preset('Guardian',false);buyWeapon('Hammer');s.selected=s.items.length-1;trainingDraftKind='level';trainingDraftTarget=1;addTraining();setAllocation('slot',0);save()");
 let before=c.snapshot();assert(c.ev('startTraining()'));assert(!c.ev(`unequipPilot(${index(c,head[0])})`));assert(!acq(c,head[1]));c.ev('preset("Guardian",true);spawn();s.enemy.xp=200;s.enemy.hp=0;reward();save()');
 const s=c.snapshot();assert.equal(s.donorTraining.stopReason,'Queue complete');assert.deepEqual(s.equipped,before.equipped);assert(s.items[index(c,head[0])].xp>0);assert.equal(s.items[index(c,head[0])].sp,0);
 assert(c.ev(`unequipPilot(${index(c,head[0])})`));c.ev("preset('Guardian',true)");assert.deepEqual(c.snapshot().equipped,before.equipped)
});
await test('online/offline seeded actual combat reward path parity with all three pilot slots, no duplicated catchup',()=>{
 const a=context();setup(a);for(const id of [head[0],hands[1],feet[0]]){assert(acq(a,id));assert(equip(a,id))}
 a.ev('s.running=true;save()');const raw=JSON.stringify(a.snapshot());const b=context({raw,now:a.snapshot().savedAt});seed(a,111);seed(b,111);
 a.ev('for(let j=0;j<600;j++)tick(.2);save()');b.advanceTime(120000);b.ev('catchup(s.savedAt)');
 const u=a.snapshot(),v=b.snapshot();for(const k of ['items','equipped','gold','kills','hp','cores','materials','floor'])assert.deepEqual(u[k],v[k],k);const count=v.kills;b.ev('catchup(s.savedAt)');assert.equal(b.snapshot().kills,count)
});
await test('exact v30008 prior import with active donor queue and fallback preserved; current reload; malformed IDs/slot/gate/preset/stats refused; legacy original bytes unchanged',async()=>{
 const prior=Old.context();setup(prior);prior.ev("buyWeapon('Hammer');s.selected=s.items.length-1;trainingDraftKind='level';trainingDraftTarget=5;addTraining();startTraining();save()");
 const old=prior.snapshot(),c=context({boot:true});assert(await importRaw(c,old));const x=c.snapshot();assert.deepEqual(x.items,old.items);assert.deepEqual(x.equipped,old.equipped);assert.deepEqual(x.donorTraining,old.donorTraining);assert.deepEqual(x.armorSlots,S.defaults());assert.equal(x.version,30011);
 assert(c.ev('stopTraining()'));assert(acq(c,head[0]));assert(equip(c,head[0]));assert(acq(c,head[1]));const valid=c.snapshot();const j=index(c,head[0]),k=index(c,head[1]),withItem=(i,extra)=>valid.items.map((v,z)=>z===i?{...v,...extra}:v);
 const bads=[
  {...valid,equipmentSchema:1,equipmentSlotSchema:3},{...valid,version:30008},{...valid,armorSlots:{schema:1,nextId:1}},{...valid,items:withItem(k,{armorInstance:valid.items[j].armorInstance})},
  {...valid,items:withItem(j,{gearCatalogId:'FAKE'})},{...valid,items:withItem(j,{slotType:'hands'})},{...valid,items:withItem(j,{stats:{Defense:999}})},
  {...valid,items:withItem(j,{grade:1})},{...valid,items:withItem(j,{xp:99999})},{...valid,items:withItem(j,{mastery:{rank:1,xp:0}})},
  {...valid,equipped:[...valid.equipped,k]},{...valid,presets:{Assault:[...valid.equipped,k]}},
  {...valid,pilotWorld:{...valid.pilotWorld,clearedThrough:{'r01-b01':14}}}
 ];
 for(const bad of bads)assert.equal(await importRaw(c,bad),false);
 assert.deepEqual(c.snapshot().items,valid.items);const r=context({raw:JSON.stringify(c.snapshot()),boot:true,now:c.snapshot().savedAt});assert.deepEqual(r.snapshot().items,valid.items);assert.deepEqual(r.snapshot().equipped,valid.equipped);
 const l=context(),raw=legacyFixture(36,35);l.ev('globalThis.raw='+JSON.stringify(raw));assert(await l.ev('importSave({text:()=>Promise.resolve(raw)})'));assert.equal(l.snapshot().alphaOrigin.originalExport,raw);assert.equal(l.storage.get('everforge01'),'PRODUCTION SENTINEL');assert(acq(l,head[0]));assert(equip(l,head[0]));const foreign={...JSON.parse(raw),equipmentSchema:1,equipmentSlotSchema:3};assert.equal(await importRaw(l,foreign),false)
});
await test('failed acquisition/equip/unequip/powder checkpoint preserves prior committed inventory, costs, levels and slot state',()=>{
 for(const op of ['acquire','equip','unequip','powder']){
  const c=context();setup(c);if(op!=='acquire')assert(acq(c,head[0]));if(op==='unequip')assert(equip(c,head[0]));if(op==='powder')c.ev('s.powders=3;save()');
  const before=c.snapshot(),raw=c.storage.get(KEY);c.fail(true);
  const ok=op==='acquire'?acq(c,head[0]):op==='equip'?equip(c,head[0]):op==='unequip'?c.ev(`unequipPilot(${index(c,head[0])})`):c.ev('powderPilot(1)');
  assert.equal(ok,false);assert.equal(c.storage.get(KEY),raw);let after=c.snapshot();for(const k of ['items','equipped','gold','materials','armorSlots','powders'])assert.deepEqual(after[k],before[k]);assert(c.ev('storageBlocked'))
 }
});
console.log('TOTAL '+n+' armor/slot integration suites passed')
})().catch(e=>{console.error(e);process.exitCode=1});
