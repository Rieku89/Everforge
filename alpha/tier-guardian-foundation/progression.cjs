'use strict';
// Pure, read-only catalog progression. This module never mutates combat items or saves.
const R=require('../equipment-foundation/registry.cjs');
const tier1=require('../equipment-foundation/tier-1.json');
const higher=[2,3,4].flatMap(g=>require('../equipment-foundation/tier-'+g+'.json').roots);
const grades=Object.freeze([...R.data.grades]);
const nodes=new Map,children=new Map,roots=new Map;
function add(v){
 if(nodes.has(v.id)||!Number.isInteger(v.grade)||grades[v.grade]!==v.rarity)throw new Error('Invalid/duplicate catalog node');
 const n=Object.freeze(v);nodes.set(n.id,n);if(n.parentId){if(!children.has(n.parentId))children.set(n.parentId,[]);children.get(n.parentId).push(n)}
 else roots.set(n.id,n);return n;
}
for(const n of tier1.nodes){
 const common=n.grade===0?n.id:'weapon.'+n.family.toLowerCase()+'.base.g00';
 add({id:n.id,rootId:common,generation:1,family:n.family,variant:n.identity? n.identity.toLowerCase():null,grade:n.grade,rarity:n.rarity,parentId:n.parent_id,name:n.display_name_proposed,region:null,status:n.registryStatus,numericStatus:n.grade<=4?'existing-runtime-grade':'unverified',acquisitionStatus:n.grade===0?'existing-starter-or-merchant':'evolution'});
}
for(const r of higher){
 const base={rootId:r.common.id,generation:r.generation,family:r.family,region:r.region,status:r.status,numericStatus:'unverified',acquisitionStatus:'guardian-policy-unassigned'};
 add({...base,...r.common,variant:null});
 for(const b of r.branches)for(const n of b.forms)add({...base,...n,variant:b.variantId,acquisitionStatus:'evolution'});
}
for(const n of nodes.values())if(n.parentId){
 const p=nodes.get(n.parentId);
 if(!p||p.generation!==n.generation||p.family!==n.family||p.rootId!==n.rootId||p.grade+1!==n.grade||(p.grade>0&&p.variant!==n.variant))throw new Error('Invalid lineage '+n.id);
}
const get=id=>nodes.get(id)||null;
const next=id=>[...(children.get(id)||[])];
const rootChoices=(generation,family)=>[...roots.values()].filter(n=>n.generation===generation&&(!family||n.family===family));
function pathTo(id){
 let n=get(id);const path=[];while(n){path.unshift(n);n=n.parentId?get(n.parentId):null}return path;
}
function evolutionPreview(from,to){
 const a=get(from),b=get(to);if(!a||!b)return {eligible:false,reason:'unknown-node'};
 if(a.generation!==b.generation)return {eligible:false,reason:'generation-acquisition-is-not-evolution'};
 if(a.rootId!==b.rootId||a.family!==b.family)return {eligible:false,reason:'different-lineage'};
 if(a.grade+1!==b.grade)return {eligible:false,reason:'one-rarity-step-required'};
 if(b.parentId!==a.id)return {eligible:false,reason:'permanent-branch'};
 return {eligible:true,reason:null,numericStatus:b.numericStatus,actionable:b.generation===1&&b.grade<=4,trialEligible:b.generation===1&&b.grade>4,requirementSource:b.generation===1&&b.grade<=4?'existing-runtime-authoritative':b.generation===1?'temporary-rarity-trial-only':'unverified-do-not-enable'};
}
function generationPreview(from,to){
 const a=get(from),b=get(to);if(!a||!b)return {eligible:false,reason:'unknown-node'};
 if(b.grade!==0)return {eligible:false,reason:'new-generation-common-root-required'};
 if(b.generation<=a.generation)return {eligible:false,reason:'not-higher-generation'};
 return {eligible:true,actionable:false,reason:'requires-independent-guardian-acquisition',inheritanceRequired:false,sourceGeneration:a.generation,targetGeneration:b.generation};
}
module.exports={grades,get,next,pathTo,rootChoices,evolutionPreview,generationPreview,all:()=>[...nodes.values()]};
