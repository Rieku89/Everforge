'use strict';
const assert=require('node:assert/strict'),E=require('./encounters.cjs'),{getMilestone}=require('../world/world.cjs'),{context,seed,stage,KEY}=require('./harness.cjs');
let count=0;async function test(name,fn){await fn();count++;console.log('PASS '+name)}
(async()=>{
await test('200 complete encounter tables, 11 normal source species, 20 distinct milestone IDs, valid profiles',()=>{
 const b=new Set(),n=new Set();
 assert.equal(E.floors.length,200);assert.equal(E.normalProfiles.length,11);
 const materials=new Set(['Ore','Ember','Quartz','Frost','Fang','Stone','Wind','Dust']);
 for(let f=1;f<=200;f++){const x=E.floors[f-1];assert.equal(x.floor,f);assert.equal(x.milestone,getMilestone(f));assert.equal(x.regionId,f<=100?'r01-b01-outer':'r01-b01-inner');assert(x.requiredRegular>0&&x.enemies.length>0);
 for(const e of x.enemies){n.add(e.id);assert(e.hp>0&&e.atk>0&&e.xp>0&&e.gold>0&&materials.has(e.material));assert(E.profiles[e.name])}
 if(x.boss){assert.equal(x.boss.classification,x.milestone);assert(!b.has(x.boss.id));b.add(x.boss.id);assert(E.profiles[x.boss.name]);assert(x.boss.hp>Math.max(...x.enemies.map(e=>e.hp)))}
 else assert.equal(x.milestone,'regular');
 }assert.equal(n.size,11);assert.equal(b.size,20);assert.equal(E.floors[99].boss.name,'Thornback Behemoth');assert.equal(E.floors[199].boss.name,'Heartwood Guardian');
});
await test('fresh pilot boot and source-save isolation; distinct root schema refuses legacy imports',async()=>{
 const c=context({boot:true});assert.equal(c.saved().version,30001);assert.equal(c.snapshot().floor,1);assert.equal(c.storage.get('everforge01'),'PRODUCTION SENTINEL');assert.equal(c.storage.get('everforge01-alpha-world-v1'),'A1 SENTINEL');assert(c.writes.every(k=>k===KEY));
 c.ev("choose('Sword')");assert.equal(c.snapshot().chosen,true);
 const old=c.storage.get(KEY);assert.equal(await c.ev("importSave({text:()=>Promise.resolve(JSON.stringify({...s,version:2}))})"),false);assert.equal(c.storage.get(KEY),old);
 assert(c.alerts.length>0);assert.equal(c.ev("performPrestige()"),false);
});
await test('real initial combat with Sword, Hammer, Bracelet; actual gold, materials, XP and telemetry',()=>{
 for(const f of ['Sword','Hammer','Bracelet']){
  const c=context();seed(c);c.ev(`choose('${f}');s.running=true;for(let j=0;j<3000&&s.running;j++)tick(.2);save();`);
  const s=c.snapshot();assert(s.kills>0&&s.gold>50);assert(s.items[0].xp>0||s.items[0].level>0);assert(Object.keys(s.materials).length>0);assert(s.efficiency.push.kills>0);assert.equal(s.pilotWorld.clearedThrough['r01-b01']||0,s.cleared);
  console.log('  '+f+': 10 min, floor '+s.floor+', frontier '+s.cleared+', kills '+s.kills);
 }
});
await test('real boss encounters at 10, 50, 100, 150, 200; persisted clear+core+gold exactly once',()=>{
 for(const f of [10,50,100,150,200]){
  const c=context();seed(c);stage(c,f,true);c.ev('s.count=requiredEncounters(s.floor);spawn()');
  assert.equal(c.snapshot().enemy.name,E.bosses[f][0]);const before=c.snapshot();
  c.ev('for(let j=0;j<100000&&s.cleared<'+f+'&&s.running;j++)tick(.2)');
  const s=c.snapshot();assert.equal(s.cleared,f);assert.equal(s.cores,before.cores+1);assert(s.gold>before.gold);assert.equal(s.pilotWorld.clearedThrough['r01-b01'],f);assert.deepEqual(c.saved(),s);
  assert.equal(s.floor,Math.min(200,f+1));if(f===200){assert.equal(s.mode,'farm');assert.equal(s.running,false);assert(c.ev("PilotProgress.portals(s.pilotWorld,200)[1].access"));assert(!c.ev("PilotProgress.portals(s.pilotWorld,200)[1].canTravel"))}
  c.ev(`farm(${f});for(let j=0;j<2000&&s.running;j++)tick(.2);save();`);assert.equal(c.snapshot().cores,s.cores);assert.equal(c.snapshot().cleared,f);
 }
});
await test('farm/travel back to actual cleared floor; push resumes correct frontier, cannot skip',()=>{
 const c=context();seed(c);stage(c,21,true);c.ev('farm(1)');assert.equal(c.snapshot().floor,1);assert.equal(c.snapshot().mode,'farm');c.ev('farm(21)');assert.equal(c.snapshot().floor,1);c.ev('push()');assert.equal(c.snapshot().floor,21);assert.equal(c.snapshot().mode,'push');assert.equal(c.snapshot().pilotWorld.position.floor,21);
});
await test('failed boss checkpoint restores world/account; no core or clear persisted; old keys untouched',()=>{
 const c=context();seed(c);stage(c,10,true);c.ev('s.count=requiredEncounters(s.floor);spawn();save()');const before=c.saved();c.fail(true);c.ev('for(let j=0;j<100000&&s.running;j++)tick(.2)');const s=c.snapshot();assert.equal(s.cleared,9);assert.equal(s.cores,before.cores);assert.equal(s.gold,before.gold);assert.equal(s.running,false);assert.deepEqual(c.saved(),before);assert.equal(c.storage.get('everforge01'),'PRODUCTION SENTINEL');
});
await test('offline batch persists once, no replay, reload exact world state and account, import pilot only',async()=>{
 const c=context();seed(c);stage(c,21,true);c.ev('farm(10);save()');const old=c.snapshot(),writes=c.writes.length;
 c.advanceTime(120000);c.ev('catchup(s.savedAt)');const after=c.snapshot();assert(after.kills>old.kills);assert.equal(c.writes.length,writes+1);assert.deepEqual(c.saved(),after);
 c.ev('catchup('+old.savedAt+')');assert.equal(c.snapshot().kills,after.kills);const d=context({existing:c.storage,boot:true,now:after.savedAt});assert.deepEqual(d.snapshot().pilotWorld,after.pilotWorld);assert.equal(d.snapshot().gold,after.gold);
 assert.equal(await d.ev('importSave({text:()=>Promise.resolve(JSON.stringify(s))})'),true);assert.equal(d.snapshot().running,false);
});
await test('offline storage failure rolls back entire batch and refuses automatic overwrite',()=>{
 const c=context();seed(c);stage(c,21,true);c.ev('farm(10);save()');const old=c.saved();c.advanceTime(120000);c.fail(true);c.ev('catchup(s.savedAt)');assert.equal(c.snapshot().kills,old.kills);assert.equal(c.snapshot().gold,old.gold);assert.deepEqual(c.saved(),old);
 c.fail(false);assert.equal(c.ev('save()'),false);assert.deepEqual(c.saved(),old);
});
await test('malformed pilot storage fails closed, no overwrites',()=>{
 const map=new Map([[KEY,'{broken'],['everforge01','production']]);assert.throws(()=>context({existing:map,boot:true}));assert.equal(map.get(KEY),'{broken');assert.equal(map.get('everforge01'),'production');
});
await test('real starter development actions still function: synthesis and evolution',()=>{
 const c=context();seed(c);c.ev("choose('Sword');s.running=false;s.gold=600;s.cores=1;s.materials.Fang=10;s.items[0].level=5;s.items[0].sp=10;synth('Fang',4);evolve(1)");
 assert.equal(c.snapshot().items[0].grade,1);assert.equal(c.snapshot().items[0].identity,'Beast');assert.equal(c.snapshot().gold,350);
});
console.log('TOTAL '+count+' pilot suites passed');
})().catch(e=>{console.error(e);process.exitCode=1});
