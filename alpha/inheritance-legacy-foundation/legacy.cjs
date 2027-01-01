'use strict';
const R=require('../equipment-foundation/registry.cjs'),A=require('./reserve.cjs');
function signature(family,identity){
 const v=R.variants(family).find(x=>x.label===identity);
 return v?'fixture-signature:'+family.toLowerCase()+':'+v.id:null;
}
function validateSlot(slot,p){
 if(!slot||!R.familyInfo(slot.sourceFamily)||signature(slot.sourceFamily,slot.sourceIdentity)!==slot.signatureId||!A.whole(slot.sourceGrade,1,8)||
 slot.potencyUnits!==p.legacyPotencyUnitsByDonorGrade[slot.sourceGrade]||!A.whole(slot.sourceGeneration,1,4)||
 typeof slot.sourceWeaponId!=='string'||!slot.sourceWeaponId.startsWith('fixture-'))throw Error('Invalid legacy slot');
 return slot;
}
function choices(donor,p){
 A.validatePolicy(p);
 const list=[{id:'none',slot:null}];
 const id=signature(donor.family,donor.identity);
 if(id&&donor.grade>0)list.push({id:'donor-signature',slot:{signatureId:id,sourceFamily:donor.family,sourceIdentity:donor.identity,sourceGrade:donor.grade,sourceGeneration:donor.generation,sourceWeaponId:donor.id,potencyUnits:p.legacyPotencyUnitsByDonorGrade[donor.grade]}});
 if(donor.legacy)list.push({id:'carry-ancestor',slot:{...validateSlot(donor.legacy,p)}});
 return list;
}
function pick(donor,choice,p){
 const v=choices(donor,p).find(x=>x.id===choice);if(!v)throw Error('Invalid legacy choice');
 return v.slot?{...v.slot}:null;
}
function view(i,p){
 if(!i.legacy)return null;
 const slot=validateSlot(i.legacy,p),allowance=A.allowance(i.grade,i.level,p);
 return {...slot,allowanceBasisPoints:allowance,activePotencyUnits:A.floorRatio(slot.potencyUnits,allowance,10000),dormantPotencyUnits:slot.potencyUnits-A.floorRatio(slot.potencyUnits,allowance,10000)};
}
function activeContribution(state,p){
 // Combat caller would supply actual fighting weapon, not merely the first equipped item.
 const i=state.inventory.find(x=>x.id===state.activeWeaponId);
 if(!i||!state.equipped.includes(i.id))return null;
 return view(i,p);
}
// Symbolic fixture signature IDs are deliberately NOT ordinary learned abilities.
function normalAbilityId(id){return typeof id==='string'&&id.length>0&&!id.startsWith('fixture-signature:')}
module.exports={signature,validateSlot,choices,pick,view,activeContribution,normalAbilityId};
