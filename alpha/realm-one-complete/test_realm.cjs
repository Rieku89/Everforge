'use strict';
const assert=require('node:assert/strict'),E=require('./encounters.cjs'),Old=require('../realm-one-expansion/encounters.cjs'),Prior=require('../realm-one-expansion/harness.cjs'),World=require('../world/world.cjs'),Progress=require('../world/progression.cjs'),Account=require('./account.cjs'),{context,seed,stage,extreme,legacyFixture,KEY}=require('./harness.cjs');
let n=0;async function test(name,fn){await fn();n++;console.log('PASS '+name)}
async function importRaw(c,raw){c.ev('globalThis.testRaw='+JSON.stringify(raw));return c.ev('importSave({text:()=>Promise.resolve(testRaw)})')}
function tickUntil(c,expr,max=100000){c.ev(`for(let t=0;t<${max}&&s.running&&!(${expr});t++)tick(.2)`)}
function arm(c){c.ev('s.count=requiredEncounters(s.floor);spawn();s.running=true;save()')}
function boss(c,f){seed(c);stage(c,f);extreme(c);arm(c)}
function plain(x){return JSON.parse(JSON.stringify(x))}
(async()=>{
await test('1000 encounter rows, exact first 800 records and formula parity; all five regions and milestone precedence',()=>{
 assert.equal(E.floors.length,1000);assert.deepEqual(E.floors.slice(0,800),Old.floors);assert.equal(E.normalProfiles.length,50);
 for(let f=1;f<=800;f++){assert.equal(E.pressure(f),Old.pressure(f));for(const m of Old.base)for(const key of ['regularHP','regularATK','regularXP','regularGold'])assert.equal(E[key](f,m),Old[key](f,m))}
 const ids=new Set,regular=new Set,classes={};for(const r of E.floors){
 const loc=World.getFloor(r.floor);assert.equal(r.regionId,loc.regionId);assert.equal(r.regionName,loc.regionName);assert.equal(r.milestone,loc.milestone);classes[r.milestone]=(classes[r.milestone]||0)+1;
 for(const e of r.enemies){regular.add(e.id);assert(e.hp>0&&e.atk>0&&e.gold>0&&e.xp>0&&E.profiles[e.name])}
 if(r.boss){assert(!ids.has(r.boss.id));ids.add(r.boss.id);assert(E.profiles[r.boss.name]);assert(r.boss.hp>Math.max(...r.enemies.map(e=>e.hp)));assert.equal(r.boss.classification,r.milestone)}else assert.equal(r.milestone,'regular');
 }
 assert.equal(ids.size,100);assert.equal(regular.size,50);assert.deepEqual(classes,{regular:900,miniboss:80,elite:10,'major-boss':5,'biome-guardian':4,'realm-guardian':1});
 assert.equal(E.bosses[900][0],'Obsidian Warden');assert.equal(E.bosses[1000][0],'Hollow Monarch');
 assert.deepEqual(require('./citadel-floors.json').floors,E.floors.slice(800));assert.equal(require('./floors.json').cap,1000);
});
await test('Citadel source provenance, all 11 regular species, original aliases and both registered bosses',()=>{
 const source=require('./bestiary-source.json').entries;assert.equal(source.length,13);assert.equal(source.filter(x=>x.kind==='normal').length,11);
 for(const e of source){const p=E.profiles[e.name];for(const key of ['id','classes','weak','resist','magic','material'])assert.deepEqual(p[key],e[key]);if(e.kind==='normal')assert(E.floors.slice(800).some(f=>f.enemies.some(x=>x.id===e.id)))}
 assert.equal(E.profiles['Hollow Toll'].id,'enemy.void-herald');assert(!E.profiles['Void Herald']);assert.equal(E.floors[999].boss.classification,'realm-guardian');assert.deepEqual(E.profiles['Hollow Monarch'].classes,['Smash','Exorcism']);
 const top=f=>Math.max(...E.floors[f-1].enemies.map(e=>e.hp));assert(top(801)/top(800)<1.3)
});
await test('fresh account gate, new key, locked Realm II, no automatic prestige',()=>{
 const c=context({boot:true});c.ev("choose('Sword')");assert.equal(c.snapshot().version,30004);assert.equal(c.ev('MAX_FLOOR'),1000);assert(!c.ev('realmOneComplete()'));
 for(let j=2;j<=5;j++)assert.equal(c.ev(`enterBiome('r01-b0${j}')`),false);
 assert.equal(c.ev("enterBiome('r02-b01')"),false);assert.equal(c.ev('farm(1001)'),false);assert.equal(c.ev('performPrestige()'),false);assert.equal(c.storage.get('everforge01'),'PRODUCTION SENTINEL');assert.equal(c.storage.get('everforge-alpha-world-a2cd-v1'),'A2cd SENTINEL');assert(c.writes.every(k=>k===KEY))
});
await test('actual combat at all six biome/major endpoints and new minibosses, elite and realm guardian',()=>{
 for(const f of [200,400,600,800,810,850,900,910,950,990,1000]){
 const c=context();boss(c,f);const old=c.snapshot(),b=World.getFloor(f);assert.equal(old.enemy.name,E.bosses[f][0]);tickUntil(c,`(s.pilotWorld.clearedThrough['${b.biomeId}']||0)===${b.biomeFloor}`);const s=c.snapshot();assert.equal(s.cores,old.cores+1,'floor '+f);assert(s.gold>old.gold);assert.equal(s.floor,Math.min(f+1,1000));assert.equal(s.pilotWorld.clearedThrough[b.biomeId],b.biomeFloor);
 if(f===1000){assert(c.ev('realmOneComplete()'));assert.equal(s.mode,'farm');assert(!s.running);assert.equal(c.ev("enterBiome('r02-b01')"),false);assert.equal(c.ev('push()'),false);assert(c.ev("portalUI().includes('Complete — Realm II not available yet.')"))}
 c.ev(`farm(${f});for(let j=0;j<700&&s.running;j++)tick(.2);save()`);assert.equal(c.snapshot().cores,s.cores);assert.equal(c.snapshot().pilotWorld.clearedThrough[b.biomeId],b.biomeFloor)
 }
});
await test('Citadel regular fight real count, loot and no milestone core',()=>{
 const c=context();seed(c);stage(c,801);extreme(c);const old=c.snapshot();c.ev('s.running=true;save()');tickUntil(c,'s.floor===802');let s=c.snapshot();assert.equal(s.floor,802);assert.equal(s.kills-old.kills,E.floors[800].requiredRegular);assert(s.gold>old.gold);assert.equal(s.cores,old.cores);assert.equal(s.pilotWorld.clearedThrough['r01-b05'],1)
});
await test('explicit actual 800-floor cap export upgrades exactly, unlocks Citadel but does not invent clears',async()=>{
 const p=Prior.context();Prior.seed(p);Prior.stage(p,800);Prior.extreme(p);arm(p);tickUntil(p,'expandedTotal()===800');const old=p.snapshot();assert.equal(old.mode,'farm');const raw=JSON.stringify(old);
 const c=context({boot:true});c.storage.set(Prior.KEY,raw);assert(await importRaw(c,raw));const s=c.snapshot();assert.equal(s.version,30004);
 for(const k of ['items','equipped','materials','gold','cores','prestige','pilotWorld','efficiency','bestiary','alphaRoutes'])assert.deepEqual(s[k],old[k],k);
 assert.equal(c.storage.get(Prior.KEY),raw);assert.equal(c.ev('expandedTotal()'),800);assert(!c.ev('actualFarmable(801)'));assert(c.ev("enterBiome('r01-b05')"));assert.equal(c.snapshot().floor,801);assert.equal(c.snapshot().cores,old.cores);assert(c.writes.every(k=>k===KEY));
});
await test('previous 400-floor candidate and Verdant pilot exports still accepted; no boundary laundering',async()=>{
 const p=require('../world-integration/harness.cjs').context();require('../world-integration/harness.cjs').stage(p,350);const raw=JSON.stringify(p.snapshot()),c=context({boot:true});assert(await importRaw(c,raw));assert.equal(c.snapshot().floor,350);const good=c.saved();
 const wrong=JSON.parse(raw);wrong.pilotWorld.clearedThrough['r01-b03']=1;assert.equal(await importRaw(c,JSON.stringify(wrong)),false);assert.deepEqual(c.saved(),good);
 const v=require('../verdant-pilot/harness.cjs').context();v.ev("s=fresh('Hammer');s.chosen=true;s.cleared=40;s.floor=41;s.prestige.lifetime=40;s.pilotWorld.clearedThrough['r01-b01']=40;s.pilotWorld.position={floor:41,mode:'push'};s.gold=999;s.running=false;save()");assert(await importRaw(c,JSON.stringify(v.snapshot())));assert.equal(c.snapshot().floor,41);assert.equal(c.snapshot().gold,999);assert.equal(c.snapshot().prestige.lifetime,0);
});
await test('previous candidate with inactive expanded route preserves exact legacy backup, position and shared inventory',async()=>{
 const p=Prior.context();assert(await importRaw(p,legacyFixture(81,80)));p.ev("enterBiome('r01-b04');s.pilotWorld.clearedThrough['r01-b04']=25;s.pilotWorld.position={floor:626,mode:'push'};syncPosition();save();returnLegacy()");const old=p.snapshot(),c=context({boot:true});assert(await importRaw(c,JSON.stringify(old)));
 for(const k of ['items','equipped','materials','gold','cores','prestige','pilotWorld','alphaOrigin','alphaRoutes','efficiency','bestiary'])assert.deepEqual(c.snapshot()[k],old[k],k);
 assert(c.ev('resumeExpanded()'));assert.equal(c.snapshot().floor,626);assert(c.ev("enterBiome('r01-b05')"));assert.equal(c.snapshot().floor,801);assert(c.ev('returnLegacy()'));assert.equal(c.snapshot().floor,81);
 const good=c.saved(),tampered={...old,alphaOrigin:{...old.alphaOrigin,hash:'a'.repeat(64)}};assert.equal(await importRaw(c,JSON.stringify(tampered)),false);assert.deepEqual(c.saved(),good);
 const future=plain(old);future.pilotWorld.clearedThrough['r01-b05']=1;assert.equal(await importRaw(c,JSON.stringify(future)),false);assert.deepEqual(c.saved(),good)
});
await test('grandfathered Citadel guardian defeat is not full realm completion; true missing last clear completes all without reset',async()=>{
 const c=context();assert(await importRaw(c,legacyFixture(81,80)));assert(c.ev("enterBiome('r01-b05')"));assert.equal(c.ev('expandedTotal()'),0);assert(!c.ev('actualFarmable(800)'));assert(!c.ev('actualFarmable(801)'));
 c.ev("s.pilotWorld.clearedThrough['r01-b05']=199;s.pilotWorld.position={floor:1000,mode:'push'};syncPosition();save()");extreme(c);arm(c);tickUntil(c,"s.pilotWorld.clearedThrough['r01-b05']===200");const cleared=c.snapshot();assert.equal(c.ev('expandedTotal()'),200);assert.equal(c.ev('realmOneComplete()'),false);assert(c.ev("portalUI().includes('Hollow Monarch defeated — earlier clears remain.')"));
 assert.equal(c.ev("enterBiome('r02-b01')"),false);assert(!c.ev('actualFarmable(800)'));assert(c.ev('actualFarmable(1000)'));assert(c.ev("enterBiome('r01-b04')"));assert.equal(c.snapshot().floor,601);
 c.ev("for(const id of ['r01-b01','r01-b02','r01-b03'])s.pilotWorld.clearedThrough[id]=200;s.pilotWorld.clearedThrough['r01-b04']=199;s.pilotWorld.position={floor:800,mode:'push'};syncPosition();save()");arm(c);tickUntil(c,'realmOneComplete()');const complete=c.snapshot();assert.equal(c.ev('expandedTotal()'),1000);assert.equal(complete.floor,1000);assert.equal(complete.mode,'farm');assert.equal(complete.cores,cleared.cores+1);assert.equal(complete.prestige.count,cleared.prestige.count);assert.equal(c.ev('performPrestige()'),false)
});
await test('numeric farm across all five biomes, invalid/future input rejected, previous portal restores frontier',()=>{
 const c=context();stage(c,950);c.ev('render()');assert(c.html().includes('Hollow Citadel 801–949'));
 for(const value of ['','0','950','1000','1001','2.5','1e2','-1']){c.farmInput.value=value;assert.equal(c.ev('farmFromInput()'),false)}
 c.farmInput.value='1';assert(c.ev('farmFromInput()'));assert.equal(c.snapshot().floor,1);c.ev("s.running=false;save()");assert(c.ev("enterBiome('r01-b05')"));assert.equal(c.snapshot().floor,950);assert.equal(c.snapshot().mode,'push')
});
await test('offline Frostveil to Citadel crosses once, replay/failed write does not duplicate rewards',()=>{
 const c=context();boss(c,800);const old=c.saved(),writes=c.writes.length;c.advanceTime(120000);c.ev('catchup(s.savedAt)');const s=c.snapshot();assert(s.floor>=801);assert.equal(s.cores,old.cores+1);assert.equal(s.pilotWorld.clearedThrough['r01-b04'],200);assert.equal(c.writes.length,writes+1);assert.deepEqual(c.saved(),s);c.ev('catchup('+old.savedAt+')');assert.equal(c.snapshot().kills,s.kills);
 const d=context();boss(d,800);const prev=d.saved();d.advanceTime(120000);d.fail(true);d.ev('catchup(s.savedAt)');assert.equal(d.snapshot().cores,prev.cores);assert.deepEqual(d.saved(),prev);assert.equal(d.snapshot().pilotWorld.clearedThrough['r01-b04'],199)
});
await test('terminal offline victory, persisted completion, replay/reload, true stage exhaustion',()=>{
 const c=context();boss(c,1000);const old=c.saved();c.advanceTime(120000);c.ev('catchup(s.savedAt)');const s=c.snapshot();assert(c.ev('realmOneComplete()'));assert.equal(s.floor,1000);assert.equal(s.mode,'farm');assert(!s.running);assert.equal(s.cores,old.cores+1);assert.deepEqual(c.saved(),s);c.ev('catchup('+old.savedAt+')');assert.equal(c.snapshot().cores,s.cores);
 const d=context({existing:c.storage,boot:true,now:s.savedAt});assert(d.ev('realmOneComplete()'));assert.equal(d.snapshot().cores,s.cores);assert.equal(d.ev("enterBiome('r02-b01')"),false);assert.equal(d.ev('push()'),false);assert(d.ev('actualFarmable(1000)'))
});
await test('terminal quota failure and stale storage preserve previous checkpoint; no duplicate final rewards',()=>{
 const c=context();boss(c,1000);const old=c.saved();c.fail(true);tickUntil(c,'false');assert(!c.ev('realmOneComplete()'));assert.equal(c.snapshot().cores,old.cores);assert.deepEqual(c.saved(),old);assert.equal(c.ev('save()'),false);
 const d=context({boot:true}),foreign=JSON.stringify({...d.saved(),gold:777});d.storage.set(KEY,foreign);assert.equal(d.ev('save()'),false);assert.equal(d.storage.get(KEY),foreign)
});
await test('original route original Void Herald, Hollow Monarch, prestige and separate progress remain unchanged',async()=>{
 const c=context();assert(await importRaw(c,legacyFixture(100,99)));assert.equal(c.ev('MAX_FLOOR'),200);assert(c.ev("mobs.some(m=>m[0]==='Void Herald')"));assert.equal(c.ev('bosses[100][0]'),'Hollow Monarch');extreme(c);arm(c);tickUntil(c,'s.cleared===100');const old=c.snapshot();assert.equal(old.pilotWorld.legacyLifetime,100);assert.equal(c.ev('expandedTotal()'),0);assert(!c.ev('realmOneComplete()'));assert(c.ev("enterBiome('r01-b05')"));assert.equal(c.snapshot().floor,801);assert(c.ev('returnLegacy()'));const award=c.ev('prestigeReward()');assert(award>0);assert(c.ev('performPrestige()'));assert.equal(c.snapshot().prestige.relics,old.prestige.relics+award);assert(c.ev('resumeExpanded()'));assert.equal(c.snapshot().floor,801);assert.equal(c.ev('expandedTotal()'),0);assert.equal(c.ev('performPrestige()'),false)
});
await test('current save import and corrupt future or malformed position fail closed',async()=>{
 const c=context({boot:true});stage(c,850);const s=c.snapshot();const raw=JSON.stringify(s);assert(await importRaw(c,raw));const good=c.saved();
 const future=plain(s);future.pilotWorld.clearedThrough['r02-b01']=1;assert.equal(await importRaw(c,JSON.stringify(future)),false);assert.deepEqual(c.saved(),good);
 const bad=new Map([[KEY,'{broken'],['everforge01','production']]);assert.throws(()=>context({existing:bad,boot:true}));assert.equal(bad.get(KEY),'{broken');assert.equal(bad.get('everforge01'),'production')
});
console.log('TOTAL '+n+' Realm I integration suites passed');
})().catch(e=>{console.error(String(e.stack).slice(0,3000));process.exitCode=1});
