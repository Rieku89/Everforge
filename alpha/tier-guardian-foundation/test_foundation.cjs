'use strict';
const assert=require('node:assert/strict'),G=require('./progression.cjs'),D=require('./guardians.cjs'),P=require('../world/progression.cjs'),W=require('../world/world.cjs');
let n=0;function test(name,f){f();n++;console.log('PASS '+name)}
test('750 nodes, 30 roots, 90 branches, all 720 evolution edges have exact root, family, grade and generation',()=>{
 const all=G.all();assert.equal(all.length,750);assert.equal(all.filter(n=>!n.parentId).length,30);
 assert.deepEqual([1,2,3,4].map(g=>G.rootChoices(g).length),[3,9,9,9]);
 let edges=0;for(const node of all){const path=G.pathTo(node.id);assert.equal(path.length,node.grade+1);assert.equal(path[0].id,node.rootId);if(node.parentId){const p=G.evolutionPreview(node.parentId,node.id);assert(p.eligible);assert.equal(p.actionable,node.generation===1&&node.grade<=4);edges++}assert.equal(G.next(node.id).length,node.grade===0?3:node.grade===8?0:1)}
 assert.equal(edges,720);assert.equal(all.filter(n=>n.grade===8).length,90)
});
test('branch switch and skipped grades rejected; Deity is grade 8, not a Tier',()=>{
 for(const root of G.rootChoices(2)){
  const [a,b]=G.next(root.id);assert.equal(G.evolutionPreview(a.id,G.next(b.id)[0].id).reason,'permanent-branch');assert.equal(G.evolutionPreview(root.id,G.next(a.id)[0].id).reason,'one-rarity-step-required');
  const high=G.all().find(n=>n.rootId===root.id&&n.grade===8);assert.equal(high.generation,2);assert.equal(high.rarity,'Deity');assert.equal(G.next(high.id).length,0)
 }
 const a=G.rootChoices(1)[0],b=G.rootChoices(2)[0];assert.equal(G.evolutionPreview(a.id,b.id).reason,'generation-acquisition-is-not-evolution');assert.equal(G.generationPreview(a.id,b.id).actionable,false);assert.equal(G.generationPreview(a.id,G.next(b.id)[0].id).eligible,false)
});
test('20 guardians and source known Realm I identities; no fabricated Realm II–IV names, floors or special gear drops',()=>{
 assert.equal(D.guardians.length,20);assert.equal(D.guardians.filter(g=>g.actualPlayable).length,5);assert.equal(D.guardians.filter(g=>g.kind==='realm-guardian').length,4);
 assert.deepEqual(D.guardians.slice(0,5).map(g=>g.name),['Heartwood Guardian','Crystal Excavator','Cinder Tyrant','Frostveil Sovereign','Hollow Monarch']);
 assert(D.guardians.slice(5).every(g=>g.name===null&&!g.actualPlayable));assert.equal(D.special[1].observedGuardianId,null);assert.equal(D.special[0].observedGuardianId,'expanded-floor-0400')
});
test('legacy permit is not a guardian clear; actual clear and retroactive evidence independent of route',()=>{
 const w=P.createWorld(200);assert.deepEqual(D.preflight(w).clearedGuardianIds,[]);assert.equal(D.preflight(w).grantEnabled,false);
 let x=P.createWorld();for(let f=1;f<=1000;f++){x=P.clearFloor(x,{floor:f,milestone:W.getMilestone(f)},1000).state}
 assert.equal(D.preflight(x).clearedGuardianIds.length,5);assert.equal(D.preflight(x).restoreEnabled,false);
 const l={...x,legacyLifetime:200,route:'legacy'};assert.deepEqual(D.preflight(l).clearedGuardianIds,D.preflight(x).clearedGuardianIds)
});
const world=(()=>{let x=P.createWorld();for(let f=1;f<=1000;f++)x=P.clearFloor(x,{floor:f,milestone:W.getMilestone(f)},1000).state;return x})();
const a=G.rootChoices(2,'Sword')[0],alt=G.rootChoices(2,'Sword')[1],b=G.rootChoices(2,'Hammer')[0];
const rule={guardianId:'expanded-floor-1000',generation:2,rootIds:[a.id,alt.id,b.id],fragmentsPerRepeat:2,restoreCost:3},policy={mode:'synthetic-fixture-only',rules:[rule]};
const first={kind:'first-choice',receipt:'first',guardianId:rule.guardianId,generation:2,rootId:a.id};
const repeat=(receipt,rootId=a.id)=>({...first,kind:'repeat-fragments',receipt,rootId,trustedTestRepeat:true});
const restore={...first,kind:'restore',receipt:'restore'};
test('sandbox only: retroactive common root of selected family; persistence by deterministic replay',()=>{
 const s=D.sandbox(world,policy,[first]);assert.equal(s.grants.length,1);assert.equal(s.grants[0].grade,0);assert.equal(s.claimed[2],'Sword');assert.deepEqual(D.sandbox(world,policy,JSON.parse(JSON.stringify([first]))),s)
});
test('sandbox only: duplicate, wrong family, insufficient and cross-root fragments refuse without mutation',()=>{
 assert.throws(()=>D.sandbox(world,policy,[first,first]));assert.throws(()=>D.sandbox(world,policy,[first,{...first,receipt:'second',rootId:b.id}]));
 assert.throws(()=>D.sandbox(world,policy,[first,repeat('wrong-family',b.id)]));assert.throws(()=>D.sandbox(world,policy,[first,repeat('alt',alt.id),restore]));
 assert.throws(()=>D.sandbox(world,policy,[first,repeat('r1'),restore]));
 const events=[first,repeat('r1'),repeat('r2'),restore];const before=JSON.stringify(events),s=D.sandbox(world,policy,events);assert.equal(s.fragments[a.id],1);assert.equal(s.grants.length,2);assert.equal(s.grants[1].kind,'restored');assert.equal(JSON.stringify(events),before);assert.throws(()=>D.sandbox(world,policy,[...events,restore]));
});
test('sandbox fails closed for absent policy, unavailable guardian, legacy permit, untrusted repeat and higher-rarity root',()=>{
 assert.throws(()=>D.sandbox(world,null,[]));assert.throws(()=>D.sandbox(P.createWorld(200),policy,[first]));
 assert.throws(()=>D.sandbox(world,{...policy,rules:[{...rule,guardianId:'expanded-floor-2000'}]},[]));
 assert.throws(()=>D.sandbox(world,{...policy,rules:[{...rule,rootIds:[G.next(a.id)[0].id]}]},[]));
 assert.throws(()=>D.sandbox(world,policy,[first,{...repeat('fake'),trustedTestRepeat:false}]))
});
console.log('TOTAL '+n+' structural/fixture suites passed; no live guardian reward policy or acquisition enabled');
