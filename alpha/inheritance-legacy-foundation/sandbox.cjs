'use strict';
// Separate fixture inventory; never import a live game save or grant actual items.
const crypto=require('node:crypto'),R=require('../equipment-foundation/registry.cjs'),A=require('./reserve.cjs'),L=require('./legacy.cjs');
const clone=o=>JSON.parse(JSON.stringify(o));
const fixtureId=id=>typeof id==='string'&&/^fixture-[a-zA-Z0-9-]+$/.test(id);
function canonical(x){if(Array.isArray(x))return x.map(canonical);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])]));return x}
function digest(x){return crypto.createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex')}
function unique(a){return Array.isArray(a)&&new Set(a).size===a.length}
function requireOkay(ok,msg){if(!ok)throw Error(msg)}
function validateWeapon(i,p){
 requireOkay(i?.fixture===true&&fixtureId(i.id)&&i.cat==='weapon'&&R.familyInfo(i.family)&&A.whole(i.generation,1,4)&&A.whole(i.grade,0,8)&&A.whole(i.level,0,p.levelCaps[i.grade])&&typeof i.locked==='boolean','Invalid fixture weapon');
 requireOkay(i.grade===0?i.identity===null:R.variants(i.family).some(v=>v.label===i.identity),'Invalid permanent identity');
 A.stats(i.stats);A.stats(i.natural);requireOkay(Object.entries(i.natural).every(([k,v])=>v<=(i.stats[k]||0)),'Natural points exceed ordinary stats');
 requireOkay(A.record(i.abilities)&&Object.entries(i.abilities).every(([k,v])=>L.normalAbilityId(k)&&A.whole(v,1,5)),'Invalid ordinary ability');
 requireOkay(A.record(i.refinement)&&Object.values(i.refinement).every(v=>A.whole(v))&&A.whole(i.masteryRank),'Invalid refinement/mastery fixture');
 if(i.inheritance!==null){
  const h=i.inheritance;requireOkay(A.record(h)&&typeof h.receipt==='string'&&fixtureId(h.donorId)&&Array.isArray(h.history)&&h.history.length>0,'Invalid inheritance record');
  A.stats(h.total);const last=h.history.at(-1);
  requireOkay(last.receipt===h.receipt&&last.donorId===h.donorId&&last.recipientId===i.id&&last.recipientGeneration===i.generation&&digest(last.total)===digest(h.total),'Invalid lineage tail');
  let prev=null;const seen=new Set;
  for(const entry of h.history){
   requireOkay(fixtureId(entry.donorId)&&fixtureId(entry.recipientId)&&A.whole(entry.donorGeneration,1,3)&&A.whole(entry.recipientGeneration,2,4)&&entry.donorGeneration<entry.recipientGeneration&&typeof entry.receipt==='string'&&!seen.has(entry.receipt),'Invalid ancestry chain');
   if(prev)requireOkay(prev.recipientId===entry.donorId&&prev.recipientGeneration===entry.donorGeneration,'Broken ancestry chain');
   A.stats(entry.total);seen.add(entry.receipt);prev=entry
  }
 }else requireOkay(i.legacy===null,'Legacy without one-time inheritance');
 if(i.legacy!==null){L.validateSlot(i.legacy,p);requireOkay(i.inheritance.history.some(e=>e.donorId===i.legacy.sourceWeaponId&&e.donorGeneration===i.legacy.sourceGeneration),'Legacy source missing from lineage history')}
 return i;
}
function validate(s,p){
 A.validatePolicy(p);
 requireOkay(s?.fixture===true&&s.schema===1&&s.policyHash===digest(p)&&A.whole(s.revision)&&typeof s.paused==='boolean'&&A.whole(s.prestigeCount)&&Array.isArray(s.inventory)&&unique(s.inventory.map(i=>i.id))&&unique(s.equipped)&&unique(s.spentDonorIds)&&unique(s.receipts),'Not a valid fixture sandbox');
 for(const i of s.inventory)validateWeapon(i,p);
 requireOkay(s.equipped.every(id=>s.inventory.some(i=>i.id===id))&& (s.activeWeaponId===null||s.equipped.includes(s.activeWeaponId)),'Invalid equipment or active weapon');
 requireOkay(s.spentDonorIds.every(id=>fixtureId(id)&&!s.inventory.some(i=>i.id===id))&&s.receipts.every(id=>typeof id==='string'&&id.length>0),'Invalid consumed donor record');
 for(const i of s.inventory)if(i.inheritance)for(const e of i.inheritance.history)requireOkay(s.spentDonorIds.includes(e.donorId)&&s.receipts.includes(e.receipt),'Uncommitted ancestry');
 return s;
}
function start(inventory,p,{equipped=[],activeWeaponId=null}={}){
 A.validatePolicy(p);
 requireOkay(inventory.every(i=>i.inheritance===null&&i.legacy===null),'Initial fixture cannot inject inherited state');
 return validate({fixture:true,schema:1,policyHash:digest(p),revision:0,paused:true,prestigeCount:0,inventory:clone(inventory),equipped:[...equipped],activeWeaponId,spentDonorIds:[],receipts:[]},p)
}
function weapon(s,id){const i=s.inventory.find(i=>i.id===id);if(!i)throw Error('Weapon not found');return i}
function preview(s,donorId,recipientId,choice,p){
 validate(s,p);
 requireOkay(s.paused,'Pause before inheritance');
 const d=weapon(s,donorId),r=weapon(s,recipientId);
 requireOkay(d.id!==r.id&&d.generation<r.generation,'Donor must be strictly lower Tier');
 requireOkay(!d.locked&&!s.equipped.includes(d.id),'Donor locked or equipped');
 requireOkay(!r.locked,'Recipient locked');
 requireOkay(r.inheritance===null&&r.legacy===null,'Recipient inheritance already used');
 const plan=A.budget(d,p),slot=L.pick(d,choice,p);
 requireOkay(Object.keys(plan.total).length||slot,'No transferable attributes or legacy');
 return {fixture:true,stateHash:digest(s),donorId,recipientId,choice,consumesDonor:true,ordinary:plan.ordinary,ancestral:plan.ancestral,total:plan.total,
  recipientReserve:A.partition(plan.total,r.grade,r.level,p),legacyChoices:L.choices(d,p),selectedLegacy:slot,selectedLegacyPreview:slot?L.view({...r,legacy:slot},p):null,
  ordinaryAbilitiesTransferred:false,refinementTransferred:false,masteryTransferred:false,refundPolicy:'unresolved-not-modeled'};
}
function commit(s,event,p){
 validate(s,p);
 requireOkay(A.record(event)&&typeof event.receipt==='string'&&event.receipt.length>0&&!s.receipts.includes(event.receipt),'Invalid or replayed receipt');
 requireOkay(event.expectedHash===digest(s),'Stale fixture checkpoint');
 const n=clone(s);n.receipts.push(event.receipt);n.revision=A.safeAdd(n.revision,1);
 if(event.kind==='inherit'){
  const q=preview(s,event.donorId,event.recipientId,event.choice,p);
  requireOkay(event.previewHash===digest(q),'Preview changed or missing');
  const d=weapon(n,event.donorId),r=weapon(n,event.recipientId);
  const entry={receipt:event.receipt,donorId:d.id,recipientId:r.id,donorGeneration:d.generation,recipientGeneration:r.generation,donorFamily:d.family,donorIdentity:d.identity,donorGrade:d.grade,choice:event.choice,total:clone(q.total),ordinary:clone(q.ordinary),ancestral:clone(q.ancestral),selectedLegacy:q.selectedLegacy?clone(q.selectedLegacy):null};
  r.inheritance={receipt:event.receipt,donorId:d.id,total:clone(q.total),history:[...(d.inheritance?.history||[]),entry]};r.legacy=q.selectedLegacy?clone(q.selectedLegacy):null;
  n.inventory=n.inventory.filter(i=>i.id!==d.id);n.spentDonorIds.push(d.id);
 }else if(event.kind==='level-fixture'){
  const i=weapon(n,event.weaponId);requireOkay(A.whole(event.level,i.level,p.levelCaps[i.grade]),'Invalid fixture level advance');i.level=event.level
 }else if(event.kind==='rarity-fixture'){
  const i=weapon(n,event.weaponId);requireOkay(i.grade<8&&event.grade===i.grade+1&&i.level===p.levelCaps[i.grade],'Invalid fixture rarity advance');
  if(i.grade===0){requireOkay(R.variants(i.family).some(v=>v.label===event.identity),'Choose a valid permanent identity');i.identity=event.identity}
  else requireOkay(event.identity===undefined||event.identity===i.identity,'Cannot change permanent branch');
  i.grade=event.grade;i.level=0;
 }else if(event.kind==='pause') {requireOkay(typeof event.paused==='boolean','Invalid pause state');n.paused=event.paused
 }else if(event.kind==='equip'){
  requireOkay(n.paused&&unique(event.equipped)&&event.equipped.every(id=>n.inventory.some(i=>i.id===id))&&(event.activeWeaponId===null||event.equipped.includes(event.activeWeaponId)),'Invalid equip fixture');n.equipped=[...event.equipped];n.activeWeaponId=event.activeWeaponId
 }else if(event.kind==='active'){
  requireOkay(event.activeWeaponId===null||n.equipped.includes(event.activeWeaponId),'Active weapon must be equipped');n.activeWeaponId=event.activeWeaponId
 }else if(event.kind==='prestige-fixture'){
  requireOkay(n.paused,'Pause before fixture prestige');n.prestigeCount=A.safeAdd(n.prestigeCount,1)
 }else throw Error('Unknown fixture event');
 return validate(n,p)
}
function replay(initial,events,p){
 validate(initial,p);requireOkay(initial.revision===0&&initial.receipts.length===0,'Need original fixture state');
 return events.reduce((s,e)=>commit(s,e,p),clone(initial))
}
function inspection(s,id,p){
 validate(s,p);const i=weapon(s,id);
 return {id:i.id,generation:i.generation,grade:i.grade,level:i.level,identity:i.identity,inheritanceUsed:i.inheritance!==null,stats:A.view(i,p),legacy:L.view(i,p),history:clone(i.inheritance?.history||[])}
}
function activeContribution(s,p){validate(s,p);return L.activeContribution(s,p)}
function activeInheritedStats(s,p){validate(s,p);const i=s.inventory.find(x=>x.id===s.activeWeaponId);if(!i||!s.equipped.includes(i.id))return {};return A.view(i,p).awakened}
module.exports={start,validate,preview,commit,replay,inspection,activeContribution,activeInheritedStats,digest};
