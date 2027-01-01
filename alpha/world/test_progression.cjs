'use strict';
const assert=require('node:assert/strict');
const P=require('./progression.cjs');
const {WORLD,biomes,getFloor,getLegacyFloor,getMilestone}=require('./world.cjs');
let tests=0;
function test(name,f){f();tests++;console.log('PASS '+name)}
const event=f=>({floor:f,milestone:getMilestone(f)});
test('fresh world opens only first biome, with no clears or legacy route',()=>{
 const s=P.createWorld();assert.deepEqual(s.position,{floor:1,mode:'push'});
 assert.equal(P.portals(s,4000).filter(p=>p.canTravel).length,1);
 assert.deepEqual(s.clearedThrough,{});assert.throws(()=>P.returnLegacy(s),RangeError);
});
test('every legacy lifetime (0..200) preserves biome access without inventing expanded clears',()=>{
 for(let lifetime=0;lifetime<=200;lifetime++){
  const s=P.createWorld(lifetime);const ps=P.portals(s,4000);
  assert.equal(s.route,'legacy');assert.equal(s.position,null);assert.deepEqual(s.clearedThrough,{});
  const n=Math.min(10,Math.floor(lifetime/20)+1);
  assert.equal(ps.filter(p=>p.canTravel).length,n);
  for(let i=0;i<n;i++){assert.equal(ps[i].name,getLegacyFloor(i*20+1).biome);assert.equal(ps[i].clearedThrough,0);assert.equal(ps[i].legacyPermit,true)}
  assert(ps.slice(n).every(p=>!p.access&&!p.legacyPermit));
 }
});
test('legacy port permits are restricted to available content and do not grant farming',()=>{
 let s=P.createWorld(200);
 assert.equal(P.portals(s,1000).filter(p=>p.canTravel).length,5);
 assert.throws(()=>P.enterBiome(s,biomes[5].id,1000),RangeError);
 assert.throws(()=>P.travel(s,801,'farm',1000),RangeError);
 assert.throws(()=>P.travel(s,802,'push',1000),RangeError);
 let a=P.enterBiome(s,biomes[4].id,1000);
 assert.deepEqual(a.position,{floor:801,mode:'push'});
 assert.equal(s.route,'legacy');assert.deepEqual(s.clearedThrough,{});
 let b=P.returnLegacy(a);assert.equal(b.route,'legacy');assert.deepEqual(b.position,a.position);
});
test('push/farm boundary checks, trusted milestone type and immutable transition',()=>{
 const s=P.createWorld();const snapshot=JSON.stringify(s);
 assert.throws(()=>P.clearFloor(s,event(2),4000),RangeError);
 assert.throws(()=>P.clearFloor(s,{floor:1,milestone:'realm-guardian'},4000),RangeError);
 assert.throws(()=>P.clearFloor(P.createWorld(50),event(1),4000),RangeError);
 assert.throws(()=>P.travel(s,201,'push',4000),RangeError);
 assert.throws(()=>P.travel(s,1,'farm',4000),RangeError);
 const r=P.clearFloor(s,event(1),4000);
 assert.equal(JSON.stringify(s),snapshot);
 assert.deepEqual(r.state.position,{floor:2,mode:'push'});
 assert.equal(r.firstClear.id,'expanded-floor-0001');
 const repeat=P.clearFloor(r.state,event(1),4000);assert.equal(repeat.firstClear,null);assert.equal(repeat.alreadyCleared,true);
 const farm=P.travel(r.state,1,'farm',4000);assert.deepEqual(farm.position,{floor:1,mode:'farm'});
 assert.throws(()=>P.clearFloor(farm,event(2),4000),RangeError);
 assert.deepEqual(P.enterBiome(farm,biomes[0].id,4000).position,{floor:2,mode:'push'});
});
test('all 4000 floors advance with exact milestone counts, unique first-clear events, next portal unlocks',()=>{
 let s=P.createWorld();const counts={},seen=new Set();
 for(let f=1;f<=WORLD.maxFloor;f++){
  assert.deepEqual(s.position,{floor:f,mode:'push'});
  const r=P.clearFloor(s,event(f),WORLD.maxFloor);
  const e=r.firstClear;assert.equal(e.floor,f);assert.equal(e.biomeId,getFloor(f).biomeId);assert(!seen.has(e.id));seen.add(e.id);
  counts[e.milestone]=(counts[e.milestone]||0)+1;s=r.state;
  if(f%200===0&&f<4000)assert(P.portals(s,4000)[f/200].canTravel);
 }
 assert.equal(seen.size,4000);assert.deepEqual(counts,{regular:3600,miniboss:320,elite:40,'major-boss':20,'biome-guardian':16,'realm-guardian':4});
 assert.equal(Object.keys(s.clearedThrough).length,20);assert(Object.values(s.clearedThrough).every(n=>n===200));
 assert.deepEqual(s.position,{floor:4000,mode:'farm'});
 for(let f=1;f<=4000;f++)assert.equal(P.clearFloor(s,event(f),4000).firstClear,null);
 assert.equal(P.portals(s,4000).filter(p=>p.canTravel).length,20);
});
test('playable content cap holds completed floor, permits later continuation without resetting',()=>{
 let s=P.createWorld();for(let f=1;f<=200;f++)s=P.clearFloor(s,event(f),200).state;
 assert.deepEqual(s.position,{floor:200,mode:'farm'});
 assert.equal(P.portals(s,200)[1].access,true);assert.equal(P.portals(s,200)[1].canTravel,false);
 assert.throws(()=>P.enterBiome(s,biomes[1].id,200),RangeError);
 s=P.enterBiome(s,biomes[1].id,400);assert.deepEqual(s.position,{floor:201,mode:'push'});
 assert.equal(s.clearedThrough[biomes[0].id],200);
});
test('non-boundary content cap and later expansion within same biome',()=>{
 let s=P.createWorld();for(let f=1;f<=73;f++)s=P.clearFloor(s,event(f),73).state;
 assert.deepEqual(s.position,{floor:73,mode:'farm'});
 assert.deepEqual(P.enterBiome(s,biomes[0].id,73).position,{floor:73,mode:'farm'});
 assert.deepEqual(P.enterBiome(s,biomes[0].id,74).position,{floor:74,mode:'push'});
});
test('grandfathered out-of-order biome progress stays independent; completed successor is not re-cleared',()=>{
 let s=P.createWorld(200);s=P.enterBiome(s,biomes[1].id,400);
 for(let f=201;f<=400;f++)s=P.clearFloor(s,event(f),400).state;
 assert.equal(s.clearedThrough[biomes[0].id],undefined);
 s=P.enterBiome(s,biomes[0].id,400);
 for(let f=1;f<=200;f++)s=P.clearFloor(s,event(f),400).state;
 assert.deepEqual(s.position,{floor:400,mode:'farm'});
 assert.equal(P.clearFloor(s,event(400),400).firstClear,null);
});
test('malformed or fabricated progress and invalid release boundary rejected',()=>{
 const s=P.createWorld();
 for(const bad of [null,[],{...s,schema:0},{...s,legacyLifetime:201},{...s,route:'legacy'},{...s,position:null},
 {...s,position:{floor:99,mode:'push'}},{...s,position:{floor:1,mode:'farm'}},
 {...s,clearedThrough:{'unknown':1}},{...s,clearedThrough:{[biomes[1].id]:2}},{...s,clearedThrough:{[biomes[0].id]:201}}])
 assert.throws(()=>P.assertWorld(bad),RangeError);
 for(const c of [undefined,0,-1,4001,1.5,'200'])assert.throws(()=>P.portals(s,c),RangeError);
});
console.log('TOTAL '+tests+' progression suites passed');
