'use strict';
const assert=require('node:assert/strict'),R=require('./registry.cjs'),Trial=require('./trial.cjs'),manifest=require('./catalog-manifest.json'),Prior=require('../realm-one-complete/harness.cjs'),{context,seed,stage,extreme,legacyFixture,KEY}=require('./harness.cjs');
let n=0;async function test(name,fn){await fn();n++;console.log('PASS '+name)}
async function importRaw(c,raw){c.ev('globalThis.testRaw='+JSON.stringify(raw));return c.ev('importSave({text:()=>Promise.resolve(testRaw)})')}
const plain=v=>JSON.parse(JSON.stringify(v));
(async()=>{
await test('verified registry counts, three originals and three exact hybrid pairs, no invented designs or descriptions',()=>{
 assert.equal(manifest.counts.tier1AtlasNodes,75);assert.equal(manifest.counts.tier1RuntimeGradeNodes,39);assert.equal(manifest.counts.higherTierNamedForms,675);assert.equal(manifest.counts.missingOriginalHigherTierEvolutions,648);
 for(const [f,p] of [['Lance',['Smash','Beast']],['Scythe',['Smash','Exorcism']],['Bow',['Beast','Exorcism']]]){assert.deepEqual(R.familyInfo(f).disciplines,p);assert.equal(R.variants(f).length,3);assert(R.variants(f).every(v=>JSON.stringify(v.disciplines)===JSON.stringify(p)));assert.equal(R.familyInfo(f).baseline,null)}
 const roots=[2,3,4].flatMap(g=>require('./tier-'+g+'.json').roots);assert.equal(roots.length,27);assert.equal(roots.flatMap(r=>r.branches.flatMap(b=>b.forms)).filter(f=>f.originalDescription===null).length,648);
 assert.equal(require('./name-collisions.json').groups.length,manifest.counts.normalizedNameCollisionGroups);
});
await test('resolve real item node by grade/identity/family not saved name; future grades/tiers and missing identity fail closed',()=>{
 for(const family of ['Sword','Hammer','Bracelet']){
  const common=R.resolve({cat:'weapon',family,grade:0,name:'custom'});assert.equal(common.node.grade,0);assert.equal(common.generation,1);
  for(const id of ['Smash','Beast','Exorcism'])for(let grade=1;grade<=4;grade++){const i={cat:'weapon',family,grade,identity:id,name:'not an atlas name'},before=plain(i);const q=R.resolve(i);assert.equal(q.status,'resolved');assert.equal(q.node.identity,id);assert.equal(q.node.grade,grade);assert.deepEqual(i,before)}
  assert.equal(R.resolve({cat:'weapon',family,grade:3,name:'Greater Ironblade'}).status,'identity-unresolved');assert.equal(R.resolve({cat:'weapon',family,grade:5}).status,'unsupported');
  assert.equal(R.resolve({cat:'weapon',family,grade:0,generation:2}).status,'unsupported');
 }
 assert.equal(R.resolve({cat:'weapon',family:'Lance',grade:0}).status,'unsupported');assert.equal(R.resolve({cat:'weapon',family:'Lance',grade:0,hybridTrial:true,generation:1}).status,'temporary-playtest')
});
await test('original combat formula, attack interval, base matchup and EXP identical across grades and every prior creature profile',()=>{
 const a=Prior.context(),b=context();
 // Construct same input for both actual classic-script combat functions.
 const driver=`(()=>{const rows=[];for(const family of ['Sword','Hammer','Bracelet'])for(let grade=0;grade<=4;grade++)for(const identity of ['Smash','Beast','Exorcism']){
 const w={...item('custom','weapon',family),grade,identity:grade?identity:undefined,stats:{Attack:30,Smash:13,Beast:17,Exorcism:19,Flame:5,Lightning:11,Chill:7,Cyclone:9},traits:{2:0,3:0,4:2},mastery:{rank:7,xp:0},refinement:{Attack:2},abilities:{Wisdom:2}};s.items[0]=w;
 for(const name of Object.keys(affinities)){const e={name,hp:100,max:100,atk:20,xp:12,boss:false,weapon:0};rows.push([family,grade,identity,name,hitBase(w,e),familyMult(w,e),attackInterval(w),combatExperience(w,e)])}
 }return JSON.stringify(rows)})()`;
 assert.equal(a.ev(driver),b.ev(driver));assert(a.ev(driver).length>10000)
});
await test('hybrid trial split weights, discipline-only identity contribution, no doubled matchup bonuses and no third branch',()=>{
 for(const f of Object.keys(Trial.balance.families)){const p=Trial.pair(f);for(const v of Trial.variants(f)){const w=Trial.weights(f,v.label);assert(Math.abs(w[0]+w[1]-1)<1e-9);assert(w.every(x=>x>0&&x<1));if(v.focus)assert(w[p.indexOf(v.focus)]>0.5);else assert.deepEqual(w,[.5,.5]);for(const goal of [12,60,100])assert.equal(Object.values(Trial.requirements(f,v.label,goal)).reduce((a,b)=>a+b,0),goal);assert.equal(Trial.weight(f,v.label,['Smash','Beast','Exorcism'].find(x=>!p.includes(x))),0);for(const c of [['Beast'],['Smash'],['Exorcism'],['Smash','Exorcism'],['Beast','Exorcism']]){const m=Trial.matchup(f,v.label,c);assert(m>=.85-1e-9&&m<=1.2+1e-9)}}}
});
await test('all 6 starters use real combat, isolated key, explicit test UI, original names and Weapon EXP',()=>{
 for(const f of ['Sword','Hammer','Bracelet','Lance','Scythe','Bow']){const c=context({boot:true});seed(c);const before=c.html();assert(before.includes('Test Lance'));assert(before.includes('Choose Sword'));c.ev(`choose('${f}')`);const w=c.snapshot().items[0];assert.equal(w.family,f);assert.equal(!!w.hybridTrial,Trial.isTrial(f));assert(c.html().includes('Tier I'));assert(c.html().includes('Weapon EXP'));c.ev('s.running=true;for(let k=0;k<1500;k++)tick(.2);save()');assert(c.snapshot().kills>0);assert(c.snapshot().items[0].xp>0||c.snapshot().items[0].level>0);assert(c.writes.every(k=>k===KEY));assert.equal(c.storage.get('everforge01'),'PRODUCTION SENTINEL')}
});
await test('nine live trial evolution variants: real requirements, one-time identity, exact gold/cores and rank transitions to Unique',()=>{
 for(const f of Object.keys(Trial.balance.families))for(let j=0;j<3;j++){
 const c=context();c.ev(`choose('${f}');s.gold=10000;s.cores=10;s.items[0].level=5;s.items[0].stats={};s.selected=0;save()`);const before=c.snapshot();c.ev(`evolve(${j})`);assert.equal(c.snapshot().items[0].grade,0);assert.equal(c.snapshot().gold,before.gold);
 const id=Trial.variants(f)[j].label,req=Trial.requirements(f,id,12);const first=Object.keys(req)[0];c.ev(`s.items[0].stats=${JSON.stringify({...req,[first]:req[first]-1})};evolve(${j})`);assert.equal(c.snapshot().items[0].grade,0);
 c.ev(`s.items[0].stats=${JSON.stringify(req)};evolve(${j})`);let s=c.snapshot();assert.equal(s.items[0].grade,1);assert.equal(s.items[0].identity,id);assert.equal(s.gold,before.gold-250);assert.equal(s.cores,before.cores-1);assert.equal(s.items[0].level,0);
 c.ev('s.items[0].level=8;evolve(1)');assert.equal(c.snapshot().items[0].grade,2);
 const req60=Trial.requirements(f,id,60);c.ev(`s.items[0].level=15;s.items[0].stats=${JSON.stringify({...req60,Attack:90})};evolve(2)`);assert.equal(c.snapshot().items[0].grade,3);
 const req100=Trial.requirements(f,id,100);c.ev(`s.items[0].level=20;s.items[0].stats=${JSON.stringify({...req100,Attack:180})};s.pilotWorld.clearedThrough['r01-b01']=60;s.pilotWorld.position={floor:61,mode:'push'};syncPosition();evolve(0)`);s=c.snapshot();assert.equal(s.items[0].grade,4);assert.equal(s.items[0].identity,id);assert.equal(s.gold,before.gold-7500);assert.equal(s.cores,before.cores-8);assert(s.items[0].hybridTrial);
 c.ev('evolve(0);s.items[0].identityPending=true;selectIdentity(2)');assert.equal(c.snapshot().items[0].grade,4);assert.equal(c.snapshot().items[0].identity,id);assert(c.ev('save()'))
 }
});
await test('old 1000-floor candidate import same account, exact previous save key, legacy route and world completion retained',async()=>{
 const p=Prior.context();Prior.stage(p,1000);p.ev("s.pilotWorld.clearedThrough['r01-b05']=200;s.pilotWorld.position={floor:1000,mode:'farm'};syncPosition();s.items[0].name='My custom weapon';save()");const old=p.snapshot(),raw=JSON.stringify(old),c=context({boot:true});c.storage.set(Prior.KEY,raw);assert(await importRaw(c,raw));const now=c.snapshot();
 for(const k of ['items','equipped','materials','gold','cores','prestige','pilotWorld','alphaOrigin','alphaRoutes','efficiency','bestiary'])assert.deepEqual(now[k],old[k],k);
 assert.equal(now.version,30005);assert.equal(c.storage.get(Prior.KEY),raw);assert(c.ev('realmOneComplete()'));
 const d=Prior.context();assert(await importRaw(d,legacyFixture(81,80)));d.ev("enterBiome('r01-b05');returnLegacy()");assert(await importRaw(c,JSON.stringify(d.snapshot())));assert.equal(c.snapshot().alphaOrigin.originalExport,d.snapshot().alphaOrigin.originalExport);assert(c.ev('resumeExpanded()'));assert.equal(c.snapshot().floor,801)
});
await test('original custom names, explicit unresolved identity selection, no silent name inference or valid-identity replacement',()=>{
 const c=context();c.ev("choose('Sword');s.items[0].name='Custom Sword';s.items[0].grade=2;delete s.items[0].identity;render();save()");assert.equal(c.ev('EquipmentRegistry.resolve(s.items[0]).status'),'identity-unresolved');assert(c.html().includes('One-time free legacy selection'));c.ev('s.running=true;selectIdentity(1)');assert(!c.snapshot().items[0].identity);c.ev('s.running=false;selectIdentity(1)');assert.equal(c.snapshot().items[0].identity,'Beast');assert.equal(c.snapshot().items[0].name,'Custom Sword');c.ev('s.items[0].identityPending=true;selectIdentity(2)');assert.equal(c.snapshot().items[0].identity,'Beast');assert.equal(c.ev('EquipmentRegistry.resolve(s.items[0]).node.id'),'weapon.sword.beast.g02')
});
await test('current tagged trial export import and reload works; old schema with trial item, unsupported family/grade or untagged hybrid refuses atomically',async()=>{
 const c=context({boot:true});c.ev("choose('Bow');s.gold=200;buyWeapon('Lance');save()");const raw=JSON.stringify(c.snapshot());const d=context({boot:true});assert(await importRaw(d,raw));const old=d.saved();assert.equal(old.items[0].family,'Bow');assert(old.items.some(i=>i.family==='Lance'&&i.hybridTrial));assert.deepEqual(context({existing:new Map(d.storage),boot:true,now:old.savedAt}).snapshot().items,old.items);
 for(const bad of [x=>x.version=30004,x=>delete x.items[0].hybridTrial,x=>x.items[0].grade=5,x=>x.items[0].family='Unknown',x=>x.items[0].generation=2]){const x=plain(old);bad(x);assert.equal(await importRaw(d,JSON.stringify(x)),false);assert.deepEqual(d.saved(),old)}
});
await test('trial secondary weapon assignment, real donor spectrum compatibility and legacy ABS stat key retained',()=>{
 const c=context();c.ev("choose('Sword');s.gold=1000;s.pilotWorld.clearedThrough['r01-b01']=100;s.pilotWorld.position={floor:101,mode:'push'};syncPosition();buyWeapon('Lance');save()");const before=c.snapshot();assert(before.items.some(i=>i.family==='Lance'));const j=before.items.findIndex(i=>i.family==='Lance');
 c.ev(`equipWeapon(${j},'primary');farm(1);for(let i=0;i<1000;i++)tick(.2);s.running=false;save()`);assert(c.snapshot().kills>0);c.ev("s.items[0].level=5;s.items[0].stats.Attack=20;spectrum(0);s.selected=s.equipped[0];s.items[s.selected].sp=5;transfer(0,'Attack');save()");assert(c.snapshot().items[c.snapshot().equipped[0]].stats.Attack>0);assert(c.ev("Object.hasOwn(mats,'PolishedQuartz')&&mats.PolishedQuartz[0]==='ABS'"));assert(c.ev("statLabel('ABS')")==='Weapon EXP');
});
await test('actual trial realm guardian combat and offline terminal checkpoint preserve 1000-floor route and no duplicate core',()=>{
 const c=context();seed(c);stage(c,1000);extreme(c);
 c.ev("Object.assign(s.items[0],{family:'Scythe',name:'Test Scythe — Balanced Smash/Exorcism',identity:'Balanced Smash/Exorcism',hybridTrial:true,generation:1});s.count=requiredEncounters(s.floor);spawn();s.running=true;save()");
 const before=c.saved();c.advanceTime(120000);c.ev('catchup(s.savedAt)');const after=c.snapshot();assert(c.ev('realmOneComplete()'));assert.equal(after.floor,1000);assert.equal(after.mode,'farm');assert.equal(after.cores,before.cores+1);assert.equal(after.items[0].family,'Scythe');assert.deepEqual(c.saved(),after);
 c.ev('catchup('+before.savedAt+')');assert.equal(c.snapshot().cores,after.cores);
});
console.log('TOTAL '+n+' equipment foundation suites passed');
})().catch(e=>{console.error(String(e.stack).slice(0,2400));process.exitCode=1});
