'use strict';
const assert=require('node:assert/strict'),A=require('./reserve.cjs'),L=require('./legacy.cjs'),S=require('./sandbox.cjs'),P=require('./fixture-policy.json'),X=require('../growth-spectrum-foundation/spectrum.cjs'),R=require('../equipment-foundation/registry.cjs'),Live=require('./live-preflight.cjs'),Runtime=require('../growth-spectrum-foundation/harness.cjs');
let n=0;
function test(name,fn){fn();n++;console.log('PASS '+name)}
function w(id,g,family='Sword',grade=4,stats={Attack:100,Beast:80},locked=false){
 const identity=grade?R.variants(family)[0].label:null;
 return {fixture:true,id:'fixture-'+id,cat:'weapon',generation:g,family,grade,identity,level:0,locked,stats,natural:{Attack:Math.min(10,stats.Attack||0)},abilities:{Wisdom:3},masteryRank:40,refinement:{Attack:20},inheritance:null,legacy:null};
}
const initial=()=>S.start([w('a',1,'Sword',4,{Attack:101,Beast:81,Flame:3}),w('b',2,'Hammer',0,{Attack:40,Smash:20}),w('c',3,'Lance',0,{Attack:60,Beast:10}),w('d',4,'Bracelet',0,{Attack:10})],P,{equipped:['fixture-b'],activeWeaponId:'fixture-b'});
function event(s,receipt,kind,data={}){return {receipt,kind,expectedHash:S.digest(s),...data}}
function inheritance(s,donorId,recipientId,choice,receipt){
 const preview=S.preview(s,donorId,recipientId,choice,P);
 return {preview,event:event(s,receipt,'inherit',{donorId,recipientId,choice,previewHash:S.digest(preview)})};
}
function transfer(s,d,r,k,receipt){return S.commit(s,inheritance(s,d,r,k,receipt).event,P)}
test('confirmed 65% ordinary / 40% inherited, floor separately; natural already included once; no refinement, mastery or abilities transferred',()=>{
 const donor=w('math',2,'Hammer',4,{Attack:101,Smash:63,Flame:1});donor.inheritance={total:{Attack:52,Smash:49,Beast:21}};
 donor.natural.Attack=10;donor.refinement.Attack=99999;donor.masteryRank=99999;
 assert.deepEqual(A.budget(donor,P),{ordinary:{Attack:65,Smash:40},ancestral:{Attack:20,Beast:8,Smash:19},total:{Attack:85,Beast:8,Smash:59}});
 const b=A.budget({...donor,refinement:{Attack:0},masteryRank:0,abilities:{}},P);assert.deepEqual(b,A.budget(donor,P))
});
test('first transfer consumes only lower Tier donor, preserves ordinary recipient stats and dedicated slot; no change to raw input',()=>{
 const s=initial(),before=JSON.stringify(s),q=inheritance(s,'fixture-a','fixture-b','donor-signature','inherit-1');
 assert.deepEqual(q.preview.total,{Attack:65,Flame:1,Beast:52});assert.deepEqual(q.preview.recipientReserve.awakened,{Attack:6,Beast:5});
 assert.equal(q.preview.selectedLegacy.sourceFamily,'Sword');assert.equal(q.preview.selectedLegacy.potencyUnits,500);assert.equal(q.preview.selectedLegacyPreview.activePotencyUnits,50);
 const n=S.commit(s,q.event,P),r=n.inventory.find(i=>i.id==='fixture-b');assert.equal(JSON.stringify(s),before);assert.equal(n.inventory.length,3);assert.deepEqual(n.spentDonorIds,['fixture-a']);assert.deepEqual(r.stats,{Attack:40,Smash:20});assert.deepEqual(r.abilities,{Wisdom:3});assert.equal(r.masteryRank,40);assert.deepEqual(r.refinement,{Attack:20});assert.equal(r.identity,null);assert.equal(r.legacy.signatureId,L.signature('Sword','Smash'));assert.equal(r.inheritance.history.length,1);
 assert.equal(S.activeContribution(n,P).activePotencyUnits,50);assert.equal(q.preview.refundPolicy,'unresolved-not-modeled')
});
test('all 16 Tier pairs: strictly lower only, same/higher/self refused, recipient can develop before absorption',()=>{
 for(let a=1;a<=4;a++)for(let b=1;b<=4;b++){
  const s=S.start([w('low',a,'Lance',4),w('high',b,'Bow',6)],P);
  if(a<b){const q=S.preview(s,'fixture-low','fixture-high','none',P);assert(q.consumesDonor);assert.equal(q.total.Attack,65)}
  else assert.throws(()=>S.preview(s,'fixture-low','fixture-high','none',P),/strictly lower/);
 }
 assert.throws(()=>S.preview(initial(),'fixture-a','fixture-a','none',P))
});
test('donor protection, one-time absorption, stale preview, running state, duplicate receipts, invalid slot selection all fail without mutation',()=>{
 const s=initial(),q=inheritance(s,'fixture-a','fixture-b','none','one'),n=S.commit(s,q.event,P),before=JSON.stringify(n);
 assert.throws(()=>S.commit(n,q.event,P),/replayed/);
 assert.throws(()=>S.preview(n,'fixture-c','fixture-b','none',P));assert.throws(()=>S.preview(n,'fixture-a','fixture-b','none',P),/not found/);
 const multi=S.start([w('a',1),w('e',1,'Scythe'),w('b',2)],P);const t=transfer(multi,'fixture-a','fixture-b','none','a');
 assert.throws(()=>S.preview(t,'fixture-e','fixture-b','none',P),/already used/);
 const locked=S.start([w('a',1,'Sword',4,undefined,true),w('b',2)],P);assert.throws(()=>S.preview(locked,'fixture-a','fixture-b','none',P),/locked/);
 const targetLocked=S.start([w('a',1),w('b',2,'Hammer',4,undefined,true)],P);assert.throws(()=>S.preview(targetLocked,'fixture-a','fixture-b','none',P),/Recipient locked/);
 const equipped=S.start([w('a',1),w('b',2)],P,{equipped:['fixture-a'],activeWeaponId:'fixture-a'});assert.throws(()=>S.preview(equipped,'fixture-a','fixture-b','none',P),/equipped/);
 const running=S.commit(s,event(s,'running','pause',{paused:false}),P);assert.throws(()=>S.preview(running,'fixture-a','fixture-b','none',P),/Pause/);
 assert.throws(()=>S.commit(running,q.event,P),/Stale/);assert.throws(()=>S.commit(s,{...q.event,previewHash:'bad'},P),/Preview changed/);
 assert.throws(()=>S.preview(s,'fixture-a','fixture-b','carry-ancestor',P),/Invalid legacy choice/);
 assert.equal(JSON.stringify(n),before)
});
test('awakening conserves ordinary/reserve and monotonic availability over all nine rarities, levels, reset and prestige',()=>{
 const s=transfer(initial(),'fixture-a','fixture-b','donor-signature','inherit');const early=S.commit(s,event(s,'early-prestige','prestige-fixture'),P);assert.deepEqual(early.inventory,s.inventory);assert.deepEqual(S.inspection(early,'fixture-b',P).stats.dormant,{Attack:59,Flame:1,Beast:47});let x=s,prev=0;
 for(let grade=0;grade<=8;grade++){
  for(let level=0;level<=P.levelCaps[grade];level++){
   if(level)x=S.commit(x,event(x,'level-'+grade+'-'+level,'level-fixture',{weaponId:'fixture-b',level}),P);
   const r=S.inspection(x,'fixture-b',P),sum=r.stats.awakened.Attack||0;assert(sum>=prev);prev=sum;
   for(const [k,v] of Object.entries(r.stats.total))assert.equal((r.stats.awakened[k]||0)+(r.stats.dormant[k]||0),v);
   assert.equal(r.stats.ordinary.Attack,40);assert.equal(r.legacy.activePotencyUnits+r.legacy.dormantPotencyUnits,r.legacy.potencyUnits)
  }
  if(grade<8)x=S.commit(x,event(x,'grade-'+grade,'rarity-fixture',{weaponId:'fixture-b',grade:grade+1,...(grade===0?{identity:'Beast'}:{})}),P)
 }
 const end=S.inspection(x,'fixture-b',P);assert.equal(end.stats.awakened.Attack,65);assert.deepEqual(end.stats.dormant,{});assert.equal(end.legacy.activePotencyUnits,500);assert.equal(end.identity,'Beast');
 const p=S.commit(x,event(x,'prestige','prestige-fixture'),P);assert.deepEqual(p.inventory,x.inventory);assert.equal(p.prestigeCount,1)
});
test('ancestral 40% includes fully dormant portion, cross-family carry vs new signature; separate slot, no potency escalation and lineage persists',()=>{
 let s=transfer(initial(),'fixture-a','fixture-b','donor-signature','a-to-b');
 const b=S.inspection(s,'fixture-b',P);assert.equal(b.stats.awakened.Attack,6);assert.equal(b.stats.dormant.Attack,59);
 // Carry prior Sword signature to a higher Common Lance; use full inherited total, not just awake.
 s=S.commit(s,event(s,'unequip-b','equip',{equipped:['fixture-c'],activeWeaponId:'fixture-c'}),P);
 const q=S.preview(s,'fixture-b','fixture-c','carry-ancestor',P);
 assert.deepEqual(q.ordinary,{Attack:26,Smash:13});assert.deepEqual(q.ancestral,{Attack:26,Beast:20});assert.deepEqual(q.total,{Attack:52,Beast:20,Smash:13});
 s=transfer(s,'fixture-b','fixture-c','carry-ancestor','b-to-c');
 let r=S.inspection(s,'fixture-c',P);assert.equal(r.history.length,2);assert.equal(r.legacy.sourceFamily,'Sword');assert.equal(r.legacy.potencyUnits,500);assert.equal(r.legacy.sourceWeaponId,'fixture-a');
 // Develop successor to a lineage identity. Both its new signature and original legacy are choices.
 s=S.commit(s,event(s,'c-level','level-fixture',{weaponId:'fixture-c',level:10}),P);
 s=S.commit(s,event(s,'c-rarity','rarity-fixture',{weaponId:'fixture-c',grade:1,identity:R.variants('Lance')[1].label}),P);
 s=S.commit(s,event(s,'unequip-c','equip',{equipped:['fixture-d'],activeWeaponId:'fixture-d'}),P);
 const carry=S.preview(s,'fixture-c','fixture-d','carry-ancestor',P),fresh=S.preview(s,'fixture-c','fixture-d','donor-signature',P);
 assert.equal(carry.selectedLegacy.sourceFamily,'Sword');assert.equal(fresh.selectedLegacy.sourceFamily,'Lance');assert.equal(fresh.selectedLegacy.potencyUnits,200);
 assert.deepEqual(carry.total,fresh.total);
 const d=transfer(s,'fixture-c','fixture-d','donor-signature','c-to-d'),z=S.inspection(d,'fixture-d',P);
 assert.equal(z.history.length,3);assert.equal(z.history[0].selectedLegacy.sourceFamily,'Sword');assert.equal(z.legacy.sourceFamily,'Lance');assert.equal(z.legacy.potencyUnits,200);assert.equal(d.spentDonorIds.length,3)
});
test('all 18 family identity signatures unique, donor grade determines symbolic potency, normal ability namespace blocked',()=>{
 const ids=[];
 for(const family of ['Sword','Hammer','Bracelet','Lance','Scythe','Bow'])for(const v of R.variants(family)){
  const i={...w(family+'-temp',1,family,8),identity:v.label},id=L.signature(family,v.label);ids.push(id);
  assert.equal(L.choices(i,P).find(x=>x.id==='donor-signature').slot.potencyUnits,900);assert(!L.normalAbilityId(id));
 }
 assert.equal(new Set(ids).size,18);assert.equal(L.signature('Lance','Exorcism'),null);assert.equal(L.choices(w('common',1,'Sword',0),P).length,1)
});
test('only fighting weapon contributes; inactive equipped legacy does not stack, no effect if no active weapon',()=>{
 const s=S.start([w('a',1,'Sword'),w('b',2,'Hammer'),w('c',1,'Lance'),w('d',2,'Bow')],P);
 let x=transfer(s,'fixture-a','fixture-b','donor-signature','a-b');x=transfer(x,'fixture-c','fixture-d','donor-signature','c-d');
 x=S.commit(x,event(x,'equip-two','equip',{equipped:['fixture-b','fixture-d'],activeWeaponId:'fixture-b'}),P);
 const b=S.activeContribution(x,P);assert.equal(b.sourceFamily,'Sword');assert.deepEqual(S.activeInheritedStats(x,P),S.inspection(x,'fixture-b',P).stats.awakened);
 x=S.commit(x,event(x,'choose-d','active',{activeWeaponId:'fixture-d'}),P);assert.equal(S.activeContribution(x,P).sourceFamily,'Lance');assert.deepEqual(S.activeInheritedStats(x,P),S.inspection(x,'fixture-d',P).stats.awakened);
 assert.throws(()=>S.commit(x,event(x,'bad-active','active',{activeWeaponId:'fixture-a'}),P));
 x=S.commit(x,event(x,'clear-active','active',{activeWeaponId:null}),P);assert.equal(S.activeContribution(x,P),null);assert.deepEqual(S.activeInheritedStats(x,P),{})
});
test('serialize/replay original fixture events; altered preview, receipt, source data and unapproved policy fail closed',()=>{
 const s=initial(),q=inheritance(s,'fixture-a','fixture-b','donor-signature','a-b');const n=S.commit(s,q.event,P);
 const ev=event(n,'level','level-fixture',{weaponId:'fixture-b',level:5}),end=S.commit(n,ev,P);
 const raw=JSON.stringify({initial:s,events:[q.event,ev]});const r=JSON.parse(raw);assert.deepEqual(S.replay(r.initial,r.events,P),end);
 const corrupt=JSON.parse(raw);corrupt.events[0].choice='none';assert.throws(()=>S.replay(corrupt.initial,corrupt.events,P),/Preview changed/);
 assert.throws(()=>S.replay(s,[q.event,q.event],P));assert.throws(()=>S.start([w('a',1)],{...P,mode:'live'}));
 assert.throws(()=>S.start([w('a',1)],{...P,awakeningBasisPoints:P.awakeningBasisPoints.map((x,j)=>j===1?[0,1000]:x)}));
 const tampered=structuredClone(end);tampered.inventory.find(i=>i.id==='fixture-b').inheritance.total.Attack++;assert.throws(()=>S.validate(tampered,P),/lineage tail/);
 assert.throws(()=>S.start([{id:'actual',cat:'weapon'}],P));
});
test('prior spectrum extraction and ordinary fusion exclude separate inherited and legacy data; real save cannot be sandboxed',()=>{
 const s=transfer(initial(),'fixture-a','fixture-b','donor-signature','inherit'),i=s.inventory.find(i=>i.id==='fixture-b');
 const normal=X.extraction(i,()=>true,.55),without=X.extraction({...i,inheritance:null,legacy:null},()=>true,.55);assert.deepEqual(normal,without);
 // Exercise existing game crystal/ability-plan functions with an isolated synthetic object; never save it.
 const c=Runtime.context();c.ev("choose('Sword');s.running=false;save()");
 c.ev('globalThis.fixture='+JSON.stringify({...i,grade:4,level:10,natural:{Attack:10},stats:{Attack:40},generation:2}));
 const crystal=JSON.parse(c.ev('JSON.stringify(crystalFrom(fixture))'));assert.equal(crystal.stats.Attack,19);assert(!('inheritance' in crystal));assert(!('legacy' in crystal));assert.deepEqual(crystal.abilities,{Wisdom:3});
 assert.equal(c.ev('abilityPlan(s.items[0],fixture.legacy.signatureId,1)'),null);
 const live=c.snapshot(),before=JSON.stringify(live),report=Live.inspect(live);assert.equal(report.grantEnabled,false);assert.equal(report.higherGenerationAvailable,false);assert.equal(JSON.stringify(live),before);assert.throws(()=>S.start(live.items,P));assert.throws(()=>Live.inspect(s))
});
test('exact integer math at safe boundaries and malformed fixture data fail closed',()=>{const n=Number.MAX_SAFE_INTEGER;assert.equal(A.floorRatio(n,65,100),Number(BigInt(n)*65n/100n));assert.throws(()=>A.safeAdd(n,1));assert.throws(()=>A.stats({Attack:-1}));assert.throws(()=>A.stats({Ward:10}));assert.throws(()=>A.stats({Attack:1.5}));assert.throws(()=>A.stats({Attack:Infinity}));const s=initial();const q=inheritance(s,'fixture-a','fixture-b','none','one');assert.equal(q.preview.ordinary.Attack,65);assert.equal(q.preview.ancestral.Attack,undefined)});
console.log('TOTAL '+n+' inheritance/legacy fixture suites passed; no actual player item modified');
