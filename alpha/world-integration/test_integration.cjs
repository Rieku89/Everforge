'use strict';
const assert=require('node:assert/strict'),E=require('./encounters.cjs'),V=require('../verdant-pilot/encounters.cjs'),{getMilestone}=require('../world/world.cjs'),{context,seed,stage,high,legacyFixture,KEY}=require('./harness.cjs');
let count=0;async function test(name,fn){await fn();count++;console.log('PASS '+name)}
async function importRaw(c,raw){c.ev('globalThis.testRaw='+JSON.stringify(raw));return c.ev('importSave({text:()=>Promise.resolve(testRaw)})')}
function tickUntil(c,expr,max=100000){c.ev(`for(let t=0;t<${max}&&s.running&&!(${expr});t++)tick(.2)`)}
(async()=>{
await test('400 table rows, exact Verdant rows, 8 Ironroot normal species, 20 added ranked milestones, valid profiles',()=>{
 assert.equal(E.floors.length,400);assert.deepEqual(E.floors.slice(0,200),V.floors);assert.equal(E.normalProfiles.length,19);
 let ids=new Set(),normal=new Set();for(const x of E.floors.slice(200)){
  assert.equal(x.milestone,getMilestone(x.floor));assert(x.regionName=== (x.floor<=300?'Abandoned Workings':'Deep Excavations'));assert(x.requiredRegular>0);
  for(const e of x.enemies){normal.add(e.id);assert(e.hp>0&&e.atk>0&&e.xp>0&&e.gold>0&&E.profiles[e.name])}
  if(x.boss){assert(!ids.has(x.boss.id));ids.add(x.boss.id);assert(x.boss.hp>Math.max(...x.enemies.map(e=>e.hp)));assert(E.profiles[x.boss.name])}
 }assert.equal(ids.size,20);assert.equal(normal.size,8);assert.equal(E.bosses[300][0],'Ironroot Sentinel');assert.equal(E.bosses[400][0],'Crystal Excavator');
});
await test('fresh account cannot skip to Ironroot, farm uncleared or open historical route; isolated storage',()=>{
 const c=context({boot:true});assert.equal(c.snapshot().version,30002);c.ev("choose('Sword')");assert.equal(c.ev("enterBiome('r01-b02')"),false);assert.equal(c.ev("enterBiome('r01-b03')"),false);assert.equal(c.ev('farm(1)'),false);assert.equal(c.ev('returnLegacy()'),false);
 assert.equal(c.storage.get('everforge01'),'PRODUCTION SENTINEL');assert.equal(c.storage.get('everforge-alpha-verdant-a2-v1'),'A2 SENTINEL');assert(c.writes.every(k=>k===KEY))
});
await test('explicit legacy import preserves exact original bytes, field values, economy, gear, telemetry and unknown fields; no new clears',async()=>{
 const c=context({boot:true}),raw=legacyFixture(),old=JSON.parse(raw);assert(await importRaw(c,raw));let s=c.snapshot();
 assert.equal(s.alphaOrigin.originalExport,raw);assert.deepEqual(s.items,old.items);assert.deepEqual(s.equipped,old.equipped);assert.deepEqual(s.prestige,old.prestige);assert.deepEqual(s.efficiency,old.efficiency);assert.deepEqual(s.materials,old.materials);assert.deepEqual(s.unknownFuture,old.unknownFuture);assert.equal(s.gold,old.gold);assert.equal(s.cores,old.cores);assert.equal(s.hp,old.hp);assert.equal(s.floor,41);assert.equal(s.pilotWorld.route,'legacy');assert.deepEqual(s.pilotWorld.clearedThrough,{});assert.equal(s.pilotWorld.legacyLifetime,40);assert.equal(c.ev('MAX_FLOOR'),200);assert.equal(c.ev('biome(41)'),'Ashen Barrens');c.ev('exportOriginal()');assert.equal(await c.downloads.at(-1).text(),raw);
 assert.equal(c.storage.get('everforge01'),'PRODUCTION SENTINEL');
});
await test('legacy permit permits Ironroot entry but no false earlier clears or rewards; shared account, independent XP analytics and route resume',async()=>{
 const c=context();seed(c);assert(await importRaw(c,legacyFixture()));const old=c.snapshot();assert(c.ev("enterBiome('r01-b02')"));let s=c.snapshot();assert.equal(s.floor,201);assert.equal(s.cleared,200);assert.equal(s.gold,old.gold);assert.deepEqual(s.pilotWorld.clearedThrough,{});assert.equal(c.ev('farm(200)'),false);assert.equal(c.ev("enterBiome('r01-b03')"),false);assert.equal(c.ev('MAX_FLOOR'),400);
 high(c);const initialGold=c.snapshot().gold;c.ev('s.running=true;save()');tickUntil(c,"s.pilotWorld.clearedThrough['r01-b02']===1");s=c.snapshot();assert.equal(s.floor,202);assert.equal(s.pilotWorld.clearedThrough['r01-b02'],1);assert(s.gold>initialGold);const earned=s.gold,items=s.items;
 c.ev('returnLegacy()');s=c.snapshot();assert.equal(s.floor,41);assert.equal(s.gold,earned);assert.deepEqual(s.items,items);assert.equal(s.efficiency.floors[10].kills,9);assert.equal(s.prestige.lifetime,40);assert.equal(c.ev('farm(41)'),false);c.ev('resumeExpanded()');s=c.snapshot();assert.equal(s.floor,202);assert.equal(s.gold,earned);assert(s.efficiency.push.kills>0);assert.equal(c.ev('farm(1)'),false);assert.equal(c.ev('farm(201)'),true);assert.equal(c.snapshot().floor,201);assert.equal(c.ev('push()'),true);assert.equal(c.snapshot().floor,202);
});
await test('real expanded bosses at 200, 210, 250, 300, 350, 400; exact-once reward and automatic boundary transition',()=>{
 for(const f of [200,210,250,300,350,400]){
  const c=context();seed(c);stage(c,f);c.ev('s.count=requiredEncounters(s.floor);spawn();s.running=true;save()');let old=c.snapshot();assert.equal(old.enemy.name,E.bosses[f][0]);tickUntil(c,`(s.pilotWorld.clearedThrough['${f<=200?'r01-b01':'r01-b02'}']||0)===${f<=200?f:f-200}`);
  let s=c.snapshot();assert.equal(s.cores,old.cores+1,'floor '+f);assert(s.gold>old.gold);assert.equal(s.floor,Math.min(400,f+1));assert.deepEqual(c.saved(),s);if(f===400){assert.equal(s.mode,'farm');assert(!s.running);assert(!c.ev("WorldProgress.portals(s.pilotWorld,400)[2].canTravel"))}
  c.ev(`farm(${f});for(let j=0;j<1000&&s.running;j++)tick(.2);save()`);assert.equal(c.snapshot().cores,s.cores)
 }
});
await test('clearing Verdant after grandfathered Ironroot progress resumes actual Ironroot frontier instead of re-awarding floor 201',async()=>{
 const c=context();seed(c);assert(await importRaw(c,legacyFixture()));c.ev("enterBiome('r01-b02');s.pilotWorld.clearedThrough['r01-b02']=30;s.pilotWorld.position={floor:231,mode:'push'};syncPosition();save();enterBiome('r01-b01');s.pilotWorld.clearedThrough['r01-b01']=199;s.pilotWorld.position={floor:200,mode:'push'};syncPosition();save()");high(c);c.ev('s.count=requiredEncounters(s.floor);spawn();s.running=true;save()');tickUntil(c,"s.pilotWorld.clearedThrough['r01-b01']===200");assert.equal(c.snapshot().floor,231);assert.equal(c.snapshot().pilotWorld.clearedThrough['r01-b02'],30)
});
await test('legacy real boss first clear and old prestige maintain original frontier/permit/relic semantics without touching expanded clears',async()=>{
 const c=context();seed(c);assert(await importRaw(c,legacyFixture(40,39)));high(c);c.ev('s.count=requiredEncounters(s.floor);spawn();s.running=true;save()');assert.equal(c.snapshot().enemy.name,'Crystal Colossus');const prev=c.snapshot().cores;tickUntil(c,'s.cleared===40');assert.equal(c.snapshot().cores,prev+1);assert.equal(c.snapshot().pilotWorld.legacyLifetime,40);assert.deepEqual(c.snapshot().pilotWorld.clearedThrough,{});
 c.ev("s.running=false;save();enterBiome('r01-b01');s.pilotWorld.clearedThrough['r01-b01']=2;s.pilotWorld.position={floor:3,mode:'push'};syncPosition();save();returnLegacy()");
 const before=c.snapshot(),award=c.ev('prestigeReward()');assert(award>0);assert(c.ev('performPrestige()'));const s=c.snapshot();assert.equal(s.prestige.relics,before.prestige.relics+award);assert.equal(s.prestige.count,before.prestige.count+1);assert.equal(s.pilotWorld.legacyLifetime,40);assert.equal(s.pilotWorld.clearedThrough['r01-b01'],2);assert.deepEqual(s.materials,before.materials);assert(c.ev('resumeExpanded()'));assert.equal(c.snapshot().floor,3);assert.equal(c.ev('performPrestige()'),false)
});
await test('failed save at boundary rolls back both world and reward, stale revision refuses overwrite',()=>{
 const c=context();seed(c);stage(c,200);c.ev('s.count=requiredEncounters(s.floor);spawn();s.running=true;save()');const old=c.saved();c.fail(true);tickUntil(c,'false');assert.equal(c.snapshot().cores,old.cores);assert.equal(c.snapshot().pilotWorld.clearedThrough['r01-b01'],199);assert.deepEqual(c.saved(),old);c.fail(false);assert.equal(c.ev('save()'),false);
 const d=context({boot:true});const foreign=JSON.stringify({...d.saved(),gold:1234});d.storage.set(KEY,foreign);assert.equal(d.ev('save()'),false);assert.equal(d.storage.get(KEY),foreign)
});
await test('offline accrues only active route once, persists atomically, reload resumes same account, quota failure rolls back',async()=>{
 const c=context();seed(c);assert(await importRaw(c,legacyFixture()));high(c);c.ev("enterBiome('r01-b02');s.running=true;save()");let before=c.snapshot();c.advanceTime(120000);const writes=c.writes.length;c.ev('catchup(s.savedAt)');let after=c.snapshot();assert(after.kills>before.kills);assert.equal(c.writes.length,writes+1);assert.deepEqual(after.alphaRoutes.legacy,before.alphaRoutes.legacy);assert.equal(after.prestige.lifetime,before.prestige.lifetime);c.ev('catchup('+before.savedAt+')');assert.equal(c.snapshot().kills,after.kills);
 const d=context({existing:c.storage,boot:true,now:after.savedAt});assert.equal(d.snapshot().gold,after.gold);assert.deepEqual(d.snapshot().pilotWorld,after.pilotWorld);assert.equal(d.snapshot().alphaOrigin.originalExport,before.alphaOrigin.originalExport);
 const old=d.saved();d.advanceTime(120000);d.fail(true);d.ev('catchup(s.savedAt)');assert.equal(d.snapshot().gold,old.gold);assert.deepEqual(d.saved(),old)
});
await test('Verdant A2 pilot import retains actual expanded clears and gear, does not grant legacy route',async()=>{
 const a=require('../verdant-pilot/harness.cjs').context();a.ev("s=fresh('Hammer');s.chosen=true;s.cleared=40;s.floor=41;s.prestige.lifetime=40;s.pilotWorld.clearedThrough['r01-b01']=40;s.pilotWorld.position={floor:41,mode:'push'};s.gold=999;s.running=false;save()");const raw=JSON.stringify(a.snapshot()),c=context();assert(await importRaw(c,raw));const s=c.snapshot();assert.equal(s.floor,41);assert.equal(s.gold,999);assert.equal(s.pilotWorld.legacyLifetime,null);assert.equal(s.prestige.lifetime,0);assert.equal(s.pilotWorld.clearedThrough['r01-b01'],40);assert.equal(c.ev('returnLegacy()'),false)
});
await test('corrupt checksum and malformed import refuse to replace candidate; unsupported browser lock guard disables writes',async()=>{
 const c=context({boot:true});assert(await importRaw(c,legacyFixture()));const old=c.saved(),bad=JSON.stringify({...old,alphaOrigin:{...old.alphaOrigin,hash:'0'.repeat(64)}});assert.equal(await importRaw(c,bad),false);assert.deepEqual(c.saved(),old);assert.equal(await importRaw(c,'{"version":2}'),false);assert.deepEqual(c.saved(),old);c.ev('AlphaSession.locked=false');assert.equal(c.ev('save()'),false);assert.deepEqual(c.saved(),old)
});
await test('historical floor-one defeat farm state remains importable, and new route first-floor defeat cannot fabricate clears',async()=>{
 const c=context(),raw=legacyFixture(1,0,'farm');assert(await importRaw(c,raw));assert.equal(c.snapshot().mode,'farm');assert.equal(c.snapshot().cleared,0);assert(c.ev('push()'));assert.equal(c.snapshot().floor,1);
 const d=context();d.ev("choose('Sword');s.running=true;defeatRoute();save()");assert.equal(d.snapshot().mode,'push');assert.equal(d.snapshot().running,false);assert.deepEqual(d.snapshot().pilotWorld.clearedThrough,{})
});
console.log('TOTAL '+count+' integration suites passed')
})().catch(e=>{console.error(e.stack.split('\n').slice(0,12).join('\n'));process.exitCode=1})
