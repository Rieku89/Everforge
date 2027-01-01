'use strict';
// Structural preflight only. Does not award gear, change account or alter combat.
// Real guardian evidence is derived from actual expanded clear prefixes, never a legacy permit.
const W=require('../world/world.cjs'),P=require('../world/progression.cjs'),E=require('../realm-one-complete/encounters.cjs'),G=require('./progression.cjs');
const guardians=Object.freeze(W.biomes.map(b=>Object.freeze({id:'expanded-floor-'+String(b.last).padStart(4,'0'),floor:b.last,realm:b.realm,biome:b.name,biomeId:b.id,kind:W.getMilestone(b.last),actualPlayable:b.last<=E.CAP,name:b.last<=E.CAP?E.bosses[b.last][0]:null})));
const gd=new Map(guardians.map(g=>[g.id,g]));
const special=Object.freeze([
 Object.freeze({id:'G-W01',name:"Excavator's Maul",family:'Hammer',guardianName:'Crystal Excavator',biome:'Ironroot Mines',observedGuardianId:'expanded-floor-0400',potential:'complete weapon drop / optional refinement',status:'design-only'}),
 Object.freeze({id:'G-W02',name:'Tempest Needle',family:'Lance',guardianName:'Eye of the Tempest',biome:'Stormvault',observedGuardianId:null,potential:'component assembly / optional refinement',status:'design-only'}),
 Object.freeze({id:'G-W03',name:"Monarch's Oath",family:'Sword',guardianName:'Hollow Monarch',biome:'Hollow Citadel',observedGuardianId:'expanded-floor-1000',potential:'future legendary advancement / guardian challenge',status:'design-only'})
]);
function evidence(world){
 P.assertWorld(world);
 return guardians.map(g=>({...g,actuallyCleared:g.actualPlayable&&(world.clearedThrough[g.biomeId]||0)===200,acquisitionPolicy:'unassigned'}));
}
function preflight(world){
 const rows=evidence(world);return {status:'preflight-only',guardians:rows,clearedGuardianIds:rows.filter(g=>g.actuallyCleared).map(g=>g.id),special,rootChoices:[2,3,4].map(g=>({generation:g,roots:G.rootChoices(g).map(n=>({id:n.id,family:n.family,name:n.name,region:n.region})),policy:null})),grantEnabled:false,restoreEnabled:false};
}
// A deterministic sandbox ledger for testing transaction/replay mechanics with an
// explicitly supplied fixture. Never use these tokens or costs in the actual game.
function sandbox(world,policy,events=[]){
 if(policy?.mode!=='synthetic-fixture-only'||!Array.isArray(policy.rules)||!policy.rules.length||!Array.isArray(events))throw Error('Explicit synthetic policy required');
 const ev=evidence(world),cleared=new Set(ev.filter(g=>g.actuallyCleared).map(g=>g.id)),rules=new Map;
 for(const r of policy.rules){
  if(!gd.get(r.guardianId)?.actualPlayable||!Number.isInteger(r.generation)||r.generation<2||r.generation>4||rules.has(r.generation)||!Array.isArray(r.rootIds)||!r.rootIds.length||new Set(r.rootIds).size!==r.rootIds.length||
     !r.rootIds.every(id=>{const n=G.get(id);return n?.grade===0&&n.generation===r.generation})||
     !Number.isSafeInteger(r.fragmentsPerRepeat)||r.fragmentsPerRepeat<1||!Number.isSafeInteger(r.restoreCost)||r.restoreCost<1)throw Error('Invalid fixture policy');
  rules.set(r.generation,r);
 }
 const receipts=new Set,claims=new Map,fragments=new Map,grants=[];
 const fail=m=>{throw Error(m)};
 for(const e of events){
  if(!e||typeof e.receipt!=='string'||!e.receipt||receipts.has(e.receipt))fail('Invalid/replayed receipt');
  const r=rules.get(e.generation),n=G.get(e.rootId);
  if(!r||!cleared.has(r.guardianId)||!n||!r.rootIds.includes(n.id))fail('Not eligible');
  const choice=claims.get(r.generation);
  if(e.kind==='first-choice'){
   if(choice||e.guardianId!==r.guardianId)fail('Choice already claimed or wrong guardian');
   claims.set(r.generation,n.family);grants.push({receipt:e.receipt,rootId:n.id,grade:0,generation:r.generation,kind:'first-choice',testOnly:true});
  }else if(e.kind==='repeat-fragments'){
   // receipt comes from trusted repeat-combat simulator, not a button or a floor number.
   if(!choice||choice!==n.family||e.guardianId!==r.guardianId||e.trustedTestRepeat!==true)fail('Ineligible repeat');
   const balance=(fragments.get(n.id)||0)+r.fragmentsPerRepeat;if(!Number.isSafeInteger(balance))fail('Overflow');fragments.set(n.id,balance);
  }else if(e.kind==='restore'){
   if(!choice||choice!==n.family||(fragments.get(n.id)||0)<r.restoreCost)fail('Insufficient matching fragments');
   fragments.set(n.id,fragments.get(n.id)-r.restoreCost);grants.push({receipt:e.receipt,rootId:n.id,grade:0,generation:r.generation,kind:'restored',testOnly:true});
  }else fail('Unsupported event');
  receipts.add(e.receipt);
 }
 return {status:'synthetic-fixture-only',claimed:Object.fromEntries(claims),fragments:Object.fromEntries(fragments),grants,receipts:[...receipts]};
}
module.exports={guardians,special,evidence,preflight,sandbox};
