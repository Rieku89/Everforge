'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),E=require('./encounters.cjs'),Old=require('../world-integration/encounters.cjs'),Prior=require('../world-integration/harness.cjs'),{getMilestone,getFloor}=require('../world/world.cjs'),{context,seed,stage,extreme,legacyFixture,KEY}=require('./harness.cjs');
let count=0;async function test(name,fn){await fn();count++;console.log('PASS '+name)}
async function importRaw(c,raw){c.ev('globalThis.testRaw='+JSON.stringify(raw));return c.ev('importSave({text:()=>Promise.resolve(testRaw)})')}
function tickUntil(c,expr,max=100000){c.ev(`for(let t=0;t<${max}&&s.running&&!(${expr});t++)tick(.2)`)}
function prepareBoss(c,f){stage(c,f);extreme(c);c.ev('s.count=requiredEncounters(s.floor);spawn();s.running=true;save()')}
(async()=>{
await test('800 tables, exact previous 400 floor records and formula parity, 39 regular species and 80 unique milestone IDs',()=>{
 assert.equal(E.floors.length,800);assert.deepEqual(E.floors.slice(0,400),Old.floors);assert.equal(E.normalProfiles.length,39);
 for(let f=1;f<=400;f++){assert.equal(E.pressure(f),Old.pressure(f));for(const m of Old.base){assert.equal(E.regularHP(f,m),Old.regularHP(f,m));assert.equal(E.regularATK(f,m),Old.regularATK(f,m));assert.equal(E.regularXP(f,m),Old.regularXP(f,m));assert.equal(E.regularGold(f,m),Old.regularGold(f,m))}}
 const ids=new Set,regular=new Set;for(const x of E.floors){
  assert.equal(x.milestone,getMilestone(x.floor));assert.equal(x.regionName,getFloor(x.floor).regionName);assert(x.requiredRegular>0);
  for(const e of x.enemies){regular.add(e.id);assert(e.hp>0&&e.atk>0&&e.gold>0&&e.xp>0&&E.profiles[e.name])}
  if(x.boss){assert(!ids.has(x.boss.id));ids.add(x.boss.id);assert(E.profiles[x.boss.name]);assert(x.boss.hp>Math.max(...x.enemies.map(e=>e.hp)))}
 }assert.equal(regular.size,39);assert.equal(ids.size,80);
 assert.equal(E.bosses[500][0],'Ashen Ravager');assert.equal(E.bosses[600][0],'Cinder Tyrant');assert.equal(E.bosses[700][0],'Walking Bastion');assert.equal(E.bosses[800][0],'Frostveil Sovereign');
 for(const [a,b] of [[400,401],[600,601]]){const top=f=>Math.max(...E.floors[f-1].enemies.map(e=>e.hp));assert(top(b)/top(a)<1.3)}
 const source=require('./bestiary-source.json');assert.equal(source.entries.length,24);
 for(const e of source.entries.filter(x=>x.kind==='normal')){const p=E.profiles[e.name];for(const key of ['id','classes','weak','resist','magic','material'])assert.deepEqual(p[key],e[key]);assert(E.floors.some(f=>f.floor>400&&f.enemies.some(x=>x.id===e.id)))}
 const manifest=require('./floors.json');assert.equal(manifest.cap,800);assert.deepEqual(require('./ashen-floors.json').floors,E.floors.slice(400,600));assert.deepEqual(require('./frostveil-floors.json').floors,E.floors.slice(600,800));
});
await test('fresh account has only Verdant access; 5 portals shown, no false farming or legacy access',()=>{
 const c=context({boot:true});c.ev("choose('Sword')");
 assert.equal(c.snapshot().version,30003);assert.equal(c.ev('MAX_FLOOR'),800);assert(c.ev("portalUI().includes('Hollow Citadel')"));for(let j=2;j<=5;j++)assert.equal(c.ev(`enterBiome('r01-b0${j}')`),false);
 assert.equal(c.ev('farm(401)'),false);assert.equal(c.ev('returnLegacy()'),false);assert(!c.ev('performPrestige()'));assert.equal(c.storage.get('everforge01'),'PRODUCTION SENTINEL');assert.equal(c.storage.get('everforge-alpha-world-a2b-v1'),'A2b SENTINEL');assert(c.writes.every(k=>k===KEY));
});
await test('explicit 400-floor candidate cap import preserves gear, resources, progress and exact old key; Ashen unlocked without extra reward',async()=>{
 const prior=Prior.context();Prior.seed(prior);Prior.stage(prior,400);prior.ev('s.count=requiredEncounters(s.floor);spawn();s.running=true;save()');tickUntil(prior,'expandedTotal()===400');const old=prior.snapshot();assert.equal(old.floor,400);assert.equal(old.mode,'farm');
 const raw=JSON.stringify(old),c=context({boot:true});c.storage.set('everforge-alpha-world-a2b-v1',raw);assert(await importRaw(c,raw));const s=c.snapshot();assert.equal(s.version,30003);for(const k of ['items','equipped','materials','gold','cores','prestige','pilotWorld','efficiency','bestiary','hp','time','kills'])assert.deepEqual(s[k],old[k],k);
 assert.equal(s.floor,400);assert.equal(s.mode,'farm');assert.equal(c.ev('expandedTotal()'),400);assert(!c.ev('actualFarmable(401)'));assert(c.ev("enterBiome('r01-b03')"));assert.equal(c.snapshot().floor,401);assert.equal(c.snapshot().gold,old.gold);assert.equal(c.snapshot().cores,old.cores);assert.equal(c.storage.get('everforge-alpha-world-a2b-v1'),raw);assert.equal(c.ev("enterBiome('r01-b04')"),false);
});
await test('previous candidate import with hidden legacy route retains exact digest, inactive position and analytics, shared inventory',async()=>{
 const prior=Prior.context();const rawLegacy=legacyFixture(61,60);prior.ev('globalThis.rawLegacy='+JSON.stringify(rawLegacy));assert(await prior.ev('importSave({text:()=>Promise.resolve(rawLegacy)})'));prior.ev("enterBiome('r01-b02');s.running=false;save()");const old=prior.snapshot(),c=context();assert(await importRaw(c,JSON.stringify(old)));const s=c.snapshot();assert.deepEqual(s.alphaRoutes,old.alphaRoutes);assert.deepEqual(s.alphaOrigin,old.alphaOrigin);assert.deepEqual(s.items,old.items);assert.equal(c.ev('returnLegacy()'),true);assert.equal(c.snapshot().floor,61);assert.equal(c.snapshot().alphaOrigin.originalExport,rawLegacy);assert.equal(c.ev('resumeExpanded()'),true);assert.equal(c.snapshot().floor,201);
 const good=c.saved();const corrupt={...old,alphaOrigin:{...old.alphaOrigin,hash:'0'.repeat(64)}};assert.equal(await importRaw(c,JSON.stringify(corrupt)),false);assert.deepEqual(c.saved(),good);
 const tooFar=JSON.parse(JSON.stringify(old));tooFar.pilotWorld.clearedThrough['r01-b03']=1;assert.equal(await importRaw(c,JSON.stringify(tooFar)),false);assert.deepEqual(c.saved(),good);
});
await test('genuine combat at 400, 410, 450, 500, 550, 600, 610, 650, 700, 750, 800; one milestone core and correct auto boundary',()=>{
 for(const f of [400,410,450,500,550,600,610,650,700,750,800]){
  const c=context();seed(c);prepareBoss(c,f);let old=c.snapshot();assert.equal(old.enemy.name,E.bosses[f][0]);const b=getFloor(f);
  tickUntil(c,`(s.pilotWorld.clearedThrough['${b.biomeId}']||0)===${b.biomeFloor}`);const s=c.snapshot();assert.equal(s.cores,old.cores+1,'floor '+f);assert(s.gold>old.gold);assert.equal(s.floor,Math.min(800,f+1));assert.equal(s.pilotWorld.clearedThrough[b.biomeId],b.biomeFloor);assert.deepEqual(c.saved(),s);
  if(f===800){assert.equal(s.mode,'farm');assert(!s.running);assert(!c.ev("WorldProgress.portals(s.pilotWorld,800)[4].canTravel"));assert.equal(c.ev("enterBiome('r01-b05')"),false)}
  c.ev(`farm(${f});for(let j=0;j<700&&s.running;j++)tick(.2);save()`);assert.equal(c.snapshot().cores,s.cores);assert.equal(c.snapshot().pilotWorld.clearedThrough[b.biomeId],b.biomeFloor)
 }
});
await test('normal combat uses new species and actual count/loot in both regions',()=>{
 for(const f of [401,601]){
  const c=context();seed(c);stage(c,f);extreme(c);const before=c.snapshot();c.ev('s.running=true;save()');tickUntil(c,'s.floor>'+f);
  const s=c.snapshot();assert.equal(s.floor,f+1);assert.equal(s.kills-before.kills,E.floors[f-1].requiredRegular);assert(s.gold>before.gold);assert.equal(s.cores,before.cores);assert.equal(s.pilotWorld.clearedThrough[getFloor(f).biomeId],1);assert(s.efficiency.push.primaryMastery>=0);
 }
});
await test('grandfathered Ashen and Frostveil entries do not create old-prefix clears; farm only actual cleared floors',async()=>{
 const c=context();assert(await importRaw(c,legacyFixture(61,60)));const old=c.snapshot();assert(c.ev("enterBiome('r01-b03')"));assert.equal(c.snapshot().floor,401);assert.equal(c.ev('expandedTotal()'),0);assert.equal(c.ev('farm(400)'),false);assert(c.ev("enterBiome('r01-b04')"));assert.equal(c.snapshot().floor,601);assert.equal(c.snapshot().gold,old.gold);assert.equal(c.snapshot().cores,old.cores);assert.equal(c.ev('farm(600)'),false);assert.equal(c.ev('enterBiome(\'r01-b05\')'),false);
 extreme(c);c.ev('s.running=true;save()');tickUntil(c,"s.pilotWorld.clearedThrough['r01-b04']===1");assert.equal(c.snapshot().floor,602);assert.equal(c.ev('expandedTotal()'),1);assert.equal(c.ev('actualFarmable(601)'),true);assert.equal(c.ev('actualFarmable(1)'),false);assert.equal(c.ev('farm(601)'),true);assert.equal(c.ev('push()'),true);assert.equal(c.snapshot().floor,602);
});
await test('grandfathered later progress resumes from actual next biome frontier after earlier guardian',async()=>{
 const c=context();seed(c);assert(await importRaw(c,legacyFixture(61,60)));c.ev("enterBiome('r01-b04');s.pilotWorld.clearedThrough['r01-b04']=30;s.pilotWorld.position={floor:631,mode:'push'};syncPosition();save();enterBiome('r01-b03');s.pilotWorld.clearedThrough['r01-b03']=199;s.pilotWorld.position={floor:600,mode:'push'};syncPosition();save()");extreme(c);c.ev('s.count=requiredEncounters(s.floor);spawn();s.running=true;save()');const old=c.snapshot();tickUntil(c,"s.pilotWorld.clearedThrough['r01-b03']===200");assert.equal(c.snapshot().floor,631);assert.equal(c.snapshot().pilotWorld.clearedThrough['r01-b04'],30);assert.equal(c.snapshot().cores,old.cores+1);assert.equal(c.ev('actualFarmable(400)'),false)
});
await test('numeric cross-biome farm field rejects noninteger, future or inaccessible positions and preserves typed target',()=>{
 const c=context();stage(c,650);c.ev('render()');assert(c.html().includes('type="number" inputmode="numeric"'));assert(c.html().includes('Frostveil Ruins 601–649'));assert(c.html().includes('Ashen Barrens 401–600'));
 for(const invalid of ['','0','650','801','2.5','1e2','-1']){c.farmInput.value=invalid;assert.equal(c.ev('farmFromInput()'),false);assert.equal(c.snapshot().floor,650)}
 c.ev("farmTarget='420';render()");assert(c.html().includes('value="420"'));c.farmInput.value='420';assert.equal(c.ev('farmFromInput()'),true);assert.equal(c.snapshot().floor,420);assert.equal(c.ev('farmTarget'),null);assert(c.ev('push()')===false);assert(c.ev("enterBiome('r01-b04')"));assert.equal(c.snapshot().floor,650)
});
await test('offline crossing at 600 commits once to new region; replay and failed quota cannot duplicate core/position',()=>{
 const c=context();seed(c);prepareBoss(c,600);const old=c.saved(),writes=c.writes.length;c.advanceTime(120000);c.ev('catchup(s.savedAt)');const s=c.snapshot();assert(s.floor>=601);assert.equal(s.pilotWorld.clearedThrough['r01-b03'],200);assert.equal(s.cores,old.cores+1);assert.equal(c.writes.length,writes+1);assert.deepEqual(c.saved(),s);c.ev('catchup('+old.savedAt+')');assert.equal(c.snapshot().kills,s.kills);
 const d=context();seed(d);prepareBoss(d,600);const prev=d.saved();d.advanceTime(120000);d.fail(true);d.ev('catchup(s.savedAt)');assert.equal(d.snapshot().cores,prev.cores);assert.equal(d.snapshot().pilotWorld.clearedThrough['r01-b03'],199);assert.deepEqual(d.saved(),prev)
});
await test('terminal offline at floor 800 holds cleared cap and stale/failed checkpoints preserve prior save',()=>{
 const c=context();prepareBoss(c,800);const old=c.saved();c.advanceTime(120000);c.ev('catchup(s.savedAt)');const s=c.snapshot();assert.equal(s.floor,800);assert.equal(s.mode,'farm');assert(!s.running);assert.equal(s.cores,old.cores+1);assert.equal(s.pilotWorld.clearedThrough['r01-b04'],200);
 const d=context();prepareBoss(d,700);const prev=d.saved();d.fail(true);tickUntil(d,'false');assert.equal(d.snapshot().cores,prev.cores);assert.deepEqual(d.saved(),prev);assert.equal(d.ev('save()'),false);
 const e=context({boot:true}),foreign=JSON.stringify({...e.saved(),gold:1234});e.storage.set(KEY,foreign);assert.equal(e.ev('save()'),false);assert.equal(e.storage.get(KEY),foreign)
});
await test('legacy route still has original names and actual boss/optional prestige, expanded records remain unchanged',async()=>{
 const c=context();assert(await importRaw(c,legacyFixture(70,69)));assert.equal(c.ev('bosses[70][0]'),'Glacier Sentinel Prime');assert.equal(c.ev('MAX_FLOOR'),200);extreme(c);c.ev('s.count=requiredEncounters(s.floor);spawn();s.running=true;save()');tickUntil(c,'s.cleared===70');assert.equal(c.snapshot().pilotWorld.legacyLifetime,70);assert.deepEqual(c.snapshot().pilotWorld.clearedThrough,{});c.ev("s.running=false;save();enterBiome('r01-b04');s.pilotWorld.clearedThrough['r01-b04']=3;s.pilotWorld.position={floor:604,mode:'push'};syncPosition();save();returnLegacy()");
 const old=c.snapshot(),award=c.ev('prestigeReward()');assert(award>0);assert(c.ev('performPrestige()'));assert.equal(c.snapshot().prestige.relics,old.prestige.relics+award);assert.equal(c.snapshot().pilotWorld.clearedThrough['r01-b04'],3);assert(c.ev('resumeExpanded()'));assert.equal(c.snapshot().floor,604);assert.equal(c.ev('bosses[700][0]'),'Walking Bastion');assert.equal(c.ev('performPrestige()'),false)
});
await test('prior Verdant-only pilot and current candidate export/reload remain supported, corrupt storage fails closed',async()=>{
 const p=require('../verdant-pilot/harness.cjs').context();p.ev("s=fresh('Hammer');s.chosen=true;s.cleared=40;s.floor=41;s.prestige.lifetime=40;s.pilotWorld.clearedThrough['r01-b01']=40;s.pilotWorld.position={floor:41,mode:'push'};s.gold=999;s.running=false;save()");
 const c=context({boot:true});assert(await importRaw(c,JSON.stringify(p.snapshot())));assert.equal(c.snapshot().floor,41);assert.equal(c.snapshot().gold,999);assert.equal(c.snapshot().pilotWorld.legacyLifetime,null);assert.equal(c.snapshot().prestige.lifetime,0);
 const d=context({existing:c.storage,boot:true,now:c.snapshot().savedAt});assert.equal(d.snapshot().gold,999);assert.deepEqual(d.snapshot().pilotWorld,c.snapshot().pilotWorld);assert(await importRaw(d,JSON.stringify(c.snapshot())));assert.equal(d.snapshot().floor,41);
 const bad=new Map([[KEY,'{broken'],['everforge01','production']]);assert.throws(()=>context({existing:bad,boot:true}));assert.equal(bad.get(KEY),'{broken');assert.equal(bad.get('everforge01'),'production')
});
console.log('TOTAL '+count+' 800-floor expansion suites passed')
})().catch(e=>{console.error(String(e.stack).slice(0,3000));process.exitCode=1})
