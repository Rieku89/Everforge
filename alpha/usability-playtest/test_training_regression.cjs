'use strict';
const assert=require('node:assert/strict'),{context,KEY,seed}=require('./harness.cjs'),Old=require('../growth-spectrum-foundation/harness.cjs'),T=require('../donor-training-foundation/training.cjs');
let n=0;async function test(name,f){await f();n++;console.log('PASS '+name)}
const plain=v=>JSON.parse(JSON.stringify(v));
const importRaw=(c,obj)=>{c.ev('globalThis.raw='+JSON.stringify(JSON.stringify(obj)));return c.ev('importSave({text:()=>Promise.resolve(raw)})')};
function setup(c,{second=false,clear=10}={}){
 c.ev(`choose('Sword');s.running=false;s.gold=10000;s.pilotWorld.clearedThrough={'r01-b01':${clear}};s.pilotWorld.position={floor:${clear},mode:'farm'};syncPosition();s.selected=0;
 Object.assign(s.items[0],{grade:4,identity:'Beast',traits:{2:0,3:0,4:0},stats:{Attack:280,Beast:280},natural:{Attack:50},level:0,refinement:{Attack:100}});
 buyWeapon('Hammer');buyWeapon('Bracelet');buyWeapon('Lance');${second?"equipWeapon(3,'secondary');":''}s.running=false;save()`);
}
function queue(c,index,kind,target,attribute='Attack'){
 c.ev(`s.selected=${index};trainingDraftKind=${JSON.stringify(kind)};trainingDraftTarget=${target};trainingDraftAttr=${JSON.stringify(attribute)}`);
 return c.ev('addTraining()')
}
function kill(c,count=1){c.ev(`for(let q=0;q<${count}&&s.running;q++){if(!s.enemy)spawn();s.enemy.hp=0;reward()}if(!storageBlocked)save()`)}
const find=(s,id)=>s.items.find(i=>i.trainingId===id);
(async()=>{
await test('preserved default 80/20 combat-role, explicit 80/20 slot mode, all shares and single 100%; modifiers and nonweapon EXP unchanged',()=>{
 const a=Old.context(),b=context();
 const script=`(()=>{choose('Sword');s.gold=1000;buyWeapon('Hammer');equipWeapon(3,'secondary');s.enemy={weapon:3,name:'Slime',max:40,hp:40,xp:100,boss:false,atk:4};let out=[];for(const i of gear())out.push(combatExperience(i,s.enemy));return JSON.stringify(out)})()`;
 assert.equal(a.ev(script),b.ev(script));assert.equal(b.ev('allocationWeight(s.items[0])'),.2);assert.equal(b.ev('allocationWeight(s.items[3])'),.8);
 assert(b.ev("setAllocation('slot',80)"));assert.equal(b.ev('allocationWeight(s.items[0])'),.8);assert.equal(b.ev('allocationWeight(s.items[3])'),.2);
 for(let share=0;share<=100;share++)for(const mode of ['combat','slot']){
  assert.equal(T.weight({mode,share},1,true,true),1);
  assert(Math.abs(T.weight({mode,share},2,true,false)+T.weight({mode,share},2,false,true)-1)<1e-9)
 }
 assert(b.ev("setAllocation('combat',37)"));assert.equal(b.snapshot().donorTraining.allocation.share,37);assert.equal(b.ev("setAllocation('combat',101)"),false);assert.equal(b.ev("setAllocation('bad',50)"),false);
 b.ev('s.running=true');assert.equal(b.ev("setAllocation('slot',50)"),false);
 b.ev("setDetail('Training');uiExpanded['combat-setup']=true;render()");assert(b.html().includes('Level-up powder'));assert(b.html().includes('Weapon EXP allocation'))
});
await test('actual EXP carried per item, normal vs mastery boundaries, armor and ring separate',()=>{
 const c=context();setup(c,{second:true});c.ev("s.enemy={weapon:3,name:'Slime',max:40,hp:40,xp:100,boss:false,atk:4};s.items[0].level=30;s.items[0].xp=0;s.items[3].level=0;s.items[3].xp=0");
 assert(c.ev("setAllocation('slot',50)"));const values=plain(c.ev('gear().map(i=>combatExperience(i,s.enemy))'));
 assert.equal(values[0],50);assert.equal(values.at(-1),50);assert.equal(values[1],40);assert.equal(values[2],40);
 c.ev('s.running=true;reward();save()');const s=c.snapshot();assert.equal(s.items[0].mastery.xp,50);assert.equal(s.items[3].xp,50);assert.equal(s.efficiency.floors['10'].primaryMastery,50);assert.equal(s.efficiency.floors['10'].secondaryXP,50)
});
await test('unlock requires actual clear; no push queue, no zero-donor EXP, locked/equipped refused',()=>{
 const c=context();setup(c,{clear:9});assert.equal(c.ev('Training.unlocked(s)'),false);assert.equal(queue(c,3,'level',1),false);
 c.ev("s.pilotWorld.clearedThrough['r01-b01']=10;syncPosition();save()");assert(queue(c,3,'level',1));assert(c.ev("setAllocation('slot',100)"));assert.equal(c.ev('startTraining()'),false);
 assert(c.ev("setAllocation('slot',0)"));c.ev("s.pilotWorld.position={floor:11,mode:'push'};syncPosition();save()");assert.equal(c.ev('startTraining()'),false);
 c.ev("s.pilotWorld.position={floor:10,mode:'farm'};syncPosition();s.items[4].locked=true;save()");assert.equal(queue(c,4,'level',1),false);assert.equal(queue(c,0,'level',1),false);
 assert(c.ev('startTraining()'));assert.equal(c.snapshot().mode,'farm');assert.equal(c.ev('activeWeapon()===weapons()[0]'),true)
});
await test('actual reward loop trains and rotates standby donors, restores exact fallback, preserves equipment and completion',()=>{
 const c=context();seed(c);setup(c,{second:true});assert(queue(c,4,'level',1));assert(queue(c,5,'level',1));
 assert(c.ev("setAllocation('slot',0)"));const before=c.snapshot(),ids=before.donorTraining.queue.map(q=>q.id);
 assert(c.ev('startTraining()'));let s=c.snapshot();assert.deepEqual(s.equipped,[0,1,2,4]);assert.equal(s.donorTraining.activeId,ids[0]);assert.equal(s.items[0].family,'Sword');
 // Actual tick loop, not only calling reward. Primary should always be attacker.
 c.ev('for(let j=0;j<80000&&Training.active(s);j++)tick(.2);save()');
 s=c.snapshot();assert.equal(s.donorTraining.activeId,null);assert.equal(s.donorTraining.stopReason,'Queue complete');assert.deepEqual(s.equipped,before.equipped);assert(!s.running);assert.equal(s.items.length,before.items.length);
 assert(s.donorTraining.queue.every(q=>q.status==='complete'&&q.xp>0&&q.kills>0));assert.equal(find(s,ids[0]).level,1);assert.equal(find(s,ids[1]).level,1);assert.equal(s.items[0].level,before.items[0].level);assert.equal(s.items[0].combatKills,s.donorTraining.queue.reduce((a,q)=>a+q.kills,0));
 assert.equal(s.items[4].combatKills,undefined);assert.equal(s.items[5].combatKills,undefined);assert(c.writes.every(k=>k===KEY))
});
await test('queue reorder/remove and stable item IDs survive unrelated item removal; protection from sale/spectrum/fusion',()=>{
 const c=context();setup(c,{second:true});assert(queue(c,4,'level',2));assert(queue(c,5,'attribute',12,'Attack'));
 let s=c.snapshot(),[a,b]=s.donorTraining.queue.map(q=>q.id);assert(c.ev(`moveTraining('${b}',-1)`));assert.equal(c.snapshot().donorTraining.queue[0].id,b);
 const before=c.snapshot();c.ev('sellGear(4);spectrum(4);fuse(4,"Wisdom")');assert.equal(c.snapshot().items.length,before.items.length);assert.equal(c.snapshot().gold,before.gold);assert(c.ev('donorBlock(4)').includes('training queue'));
 assert(c.ev("setAllocation('slot',0)"));assert(c.ev('startTraining()'));assert(c.ev('Training.active(s)'));const f=c.snapshot().equipped;
 c.ev('sellGear(3);equipWeapon(4,"primary");preset("Assault",true);push();farm(9);enterBiome("r01-b01")');assert.deepEqual(c.snapshot().equipped,f);assert.equal(c.snapshot().floor,10);assert.equal(c.snapshot().items.length,before.items.length);
 assert(c.ev('stopTraining()'));assert(c.ev(`removeTraining('${a}')`));const oldIndex=c.snapshot().items.findIndex(i=>i.trainingId===a);c.ev(`sellGear(${oldIndex});save()`);s=c.snapshot();assert(find(s,b));assert.equal(s.donorTraining.queue.length,1);assert.equal(s.donorTraining.queue[0].id,b)
});
await test('rarity/attribute/yield objectives preview actual values, stop at cap for manual progression, no automatic usage of resources',()=>{
 const c=context();setup(c);c.ev('s.items[3].level=10;s.items[3].stats={Attack:30};s.items[3].natural={Attack:10};save()');
 assert(queue(c,3,'rarity',2));const before=c.snapshot();assert(c.ev('startTraining()'));let s=c.snapshot();assert(s.donorTraining.stopReason.includes('Manual upgrade'));assert.equal(s.items[3].grade,0);assert.deepEqual(s.equipped,before.equipped);assert.equal(s.gold,before.gold);assert.equal(s.cores,before.cores);
 // A second, already achieved raw attribute goal is recognized without consuming donor.
 assert(c.ev("removeTraining(s.donorTraining.queue[0].id)"));assert(queue(c,3,'attribute',30));assert(c.ev('startTraining()'));assert.equal(c.snapshot().donorTraining.queue[0].status,'complete');
 assert(c.ev("removeTraining(s.donorTraining.queue[0].id)"));const y=c.ev('trainingYield(s.items[3])');assert.equal(y,8);assert(queue(c,3,'yield',y));assert(c.ev('startTraining()'));assert.equal(c.snapshot().donorTraining.queue[0].status,'complete');assert.equal(c.snapshot().items[3].grade,0);assert.equal(c.snapshot().items.length,before.items.length)
});
await test('stop on defeat and fallback restored; paused/blocked manual rotation never consumes items',()=>{
 const c=context();setup(c,{second:true});assert(queue(c,4,'level',5));const fallback=c.snapshot().equipped;assert(c.ev('startTraining()'));
 c.ev("spawn();s.hp=1;s.enemy.atk=1e9;s.enemyClock=2;s.clock=0;tick(.2);save()");const s=c.snapshot();
 assert.deepEqual(s.equipped,fallback);assert.equal(s.donorTraining.activeId,null);assert(s.donorTraining.stopReason.includes('Defeated'));assert(!s.running);assert.equal(s.donorTraining.queue[0].status,'pending');assert.equal(s.items.length,6)
});
await test('offline enabled uses same reward path, exact queue analytics, completion and restart guard',()=>{
 const c=context();setup(c);assert(queue(c,3,'level',1));assert(c.ev("setAllocation('slot',0)"));assert(c.ev('toggleTrainingOffline()'));assert(c.ev('startTraining()'));let old=c.snapshot();c.advanceTime(600000);c.ev('catchup(s.savedAt)');let s=c.snapshot();
 assert.equal(s.donorTraining.queue[0].status,'complete');assert(s.donorTraining.queue[0].offlineXP>0);assert.equal(s.donorTraining.queue[0].offlineXP,s.donorTraining.queue[0].xp);assert.equal(s.donorTraining.stopReason,'Queue complete');assert.equal(s.items.length,old.items.length);assert.deepEqual(s.equipped,[0,1,2]);c.ev('catchup(s.savedAt)');assert.equal(c.snapshot().kills,s.kills)
});
await test('offline disabled restores fallback, normal farm can continue but donor earns no offline EXP',()=>{
 const c=context();setup(c,{second:true});assert(queue(c,4,'level',5));const fallback=c.snapshot().equipped;assert(c.ev('startTraining()'));let old=c.snapshot();c.advanceTime(60000);c.ev('catchup(s.savedAt)');let s=c.snapshot();
 assert.deepEqual(s.equipped,fallback);assert.equal(s.donorTraining.activeId,null);assert(s.donorTraining.stopReason.includes('Offline training disabled'));assert.equal(s.donorTraining.queue[0].offlineXP,0);assert.equal(s.items[4].xp,old.items[4].xp);assert(s.kills>old.kills)
});
await test('v30007 import preserves actual prior growth and grade data, current active save reload preserves fallback, invalid schema rejected',async()=>{
 const p=Old.context();p.ev("choose('Sword');s.selected=0;selectGrowthFocus('balanced');save()");const old=p.snapshot();const c=context({boot:true});c.storage.set(Old.KEY,JSON.stringify(old));assert(await importRaw(c,old));assert.deepEqual(c.snapshot().items,old.items);assert.deepEqual(c.snapshot().pilotWorld,old.pilotWorld);assert.deepEqual(c.snapshot().donorTraining,T.defaults());assert.equal(c.storage.get(Old.KEY),JSON.stringify(old));
 setup(c,{second:true});assert(queue(c,4,'level',5));assert(c.ev('startTraining()'));const curr=c.snapshot(),raw=JSON.stringify(curr),r=context({raw,boot:true,now:curr.savedAt});assert.deepEqual(r.snapshot().donorTraining,curr.donorTraining);assert.deepEqual(r.snapshot().equipped,curr.equipped);
 r.ev('s.running=false;save()');const valid=r.snapshot();for(const bad of [{...valid,version:30007},{...valid,donorTraining:{...valid.donorTraining,activeId:'train-999'}},{...valid,items:valid.items.map((i,j)=>j===1?{...i,trainingId:valid.donorTraining.activeId}:i)}])assert.equal(await importRaw(r,bad),false);
 assert.deepEqual(r.snapshot().donorTraining,valid.donorTraining);assert(r.ev('stopTraining()'));assert.deepEqual(r.snapshot().equipped,[0,1,2,3]);assert.equal(r.storage.get('everforge01'),'PRODUCTION SENTINEL')
});
await test('failed queue start and failed rotation checkpoint leave last committed state intact',()=>{
 const c=context();setup(c);assert(queue(c,3,'level',1));let before=c.snapshot(),raw=c.storage.get(KEY);c.fail(true);assert.equal(c.ev('startTraining()'),false);assert.deepEqual(c.snapshot().equipped,before.equipped);assert.deepEqual(c.snapshot().donorTraining,before.donorTraining);assert.equal(c.storage.get(KEY),raw);
 const r=context();setup(r);assert(queue(r,3,'level',1));assert(r.ev("setAllocation('slot',0)"));assert(r.ev('startTraining()'));r.ev('s.items[3].xp=xp(s.items[3])-1;save()');before=r.snapshot();raw=r.storage.get(KEY);r.fail(true);r.ev('spawn();s.enemy.hp=0;reward()');assert.equal(r.storage.get(KEY),raw);assert.equal(r.snapshot().kills,before.kills);assert.equal(r.snapshot().donorTraining.queue[0].status,'pending');assert(r.ev('storageBlocked'))
});
console.log('TOTAL '+n+' allocation/donor training integration suites passed')
})().catch(e=>{console.error(e);process.exitCode=1});
