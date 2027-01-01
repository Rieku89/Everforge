'use strict';
// Catalog shape only. It never mutates items, chooses a lineage from display text,
// computes combat or invents a missing Tier I hybrid tree.
const data=require('./runtime-registry.json'),families=data.families,byId=new Map(data.nodes.map(n=>[n.id,n]));
const Trial=require('./trial.cjs');
const whole=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
function familyInfo(name){return Object.hasOwn(families,name)?families[name]:null}
function variants(name){return familyInfo(name)?.variants||[]}
function variantInfo(name,id){return variants(name).find(v=>v.id===id)||null}
function generationOf(item){return item?.generation===undefined?1:item.generation}
function implementedWeapon(item){
 if(item?.cat!=='weapon')return false;
 const f=familyInfo(item.family);return !!f&&generationOf(item)===1&&whole(item.grade,0,data.implementedMaxGrade)&&(f.kind==='original'&&item.hybridTrial!==true||f.kind==='hybrid'&&item.hybridTrial===true&&Trial.isTrial(item.family)&&(item.grade===0?!item.identity:Trial.variants(item.family).some(v=>v.label===item.identity)))
}
function resolve(item){
 if(!implementedWeapon(item))return {status:'unsupported',node:null,generation:null};
 const generation=1,f=familyInfo(item.family),grade=item.grade;
 if(f.kind==='hybrid')return {status:'temporary-playtest',node:null,generation};
 // Pending or absent/ambiguous identity never inferred from saved names.
 if(grade>0&&!f.variants.some(v=>v.label===item.identity))return {status:'identity-unresolved',node:null,generation};
 const node=byId.get('weapon.'+item.family.toLowerCase()+'.'+(grade===0?'base':item.identity.toLowerCase())+'.g0'+grade);
 return node?{status:'resolved',node,generation}:{status:'identity-unresolved',node:null,generation};
}
function needsIdentityChoice(item){return implementedWeapon(item)&&familyInfo(item.family).kind==='original'&&item.grade>0&&(item.identity===undefined||item.identity===null||item.identity==='')}
function lineage(name,identity){const f=familyInfo(name);if(!f||f.kind!=='original'||!f.variants.some(v=>v.label===identity))return [];return data.nodes.filter(n=>n.family===name&&(n.grade===0||n.identity===identity)).sort((a,b)=>a.grade-b.grade)}
function tierLabel(g){return ['','Tier I','Tier II','Tier III','Tier IV'][g]||'Unknown tier'}
function statLabel(k){return k==='ABS'?'Weapon EXP':k}
function isCombatEnabled(name){return familyInfo(name)?.combatStatus==='implemented'}
module.exports={data,familyInfo,variants,variantInfo,generationOf,implementedWeapon,resolve,needsIdentityChoice,lineage,tierLabel,statLabel,isCombatEnabled};
