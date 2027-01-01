'use strict';
const assert=require('node:assert/strict'),{context,KEY,seed}=require('./harness.cjs'),Old=require('../equipment-foundation/harness.cjs'),Trial=require('../equipment-foundation/trial.cjs'),R=require('../tier-guardian-foundation/rarity.cjs');
let n=0;async function test(name,fn){await fn();n++;console.log('PASS '+name)}
async function importRaw(c,raw){c.ev('globalThis.raw='+JSON.stringify(raw));return c.ev('importSave({text:()=>Promise.resolve(raw)})')}
const gradeData=JSON.stringify(R.config.grades);
function ready(c,f,id){
 c.ev(`choose('${f}');s.running=false;s.selected=0;s.gold=1000000;s.cores=1000;Object.assign(s.items[0],{grade:4,identity:${JSON.stringify(id)},level:30,traits:{2:0,3:1,4:2},stats:{Attack:280,Smash:280,Beast:280,Exorcism:280},natural:{Attack:70},abilities:{Wisdom:3},mastery:{rank:10,xp:5},refinement:{Attack:3}});save()`);
}
function fill(c,r){
 c.ev(`(()=>{let w=s.items[0];w.level=${r.requiredLevel};w.stats.Attack=${r.requiredAttack};${'if(isHybrid(w)){Object.assign(w.stats,Trial.requirements(w.family,w.identity,'+r.requiredDiscipline+'))}else w.stats[w.identity]='+r.requiredDiscipline};})()`)
}
(async()=>{
await test('exact previous grade formulas for all families and all encounter profiles; no previous armor/accessory change',()=>{
 const a=Old.context(),b=context(),script=`(()=>{const rows=[];for(const family of Object.keys(forms))for(let grade=0;grade<=4;grade++){let w={...item('fixture','weapon',family),grade,identity:grade?identities({cat:'weapon',family})[0]:undefined,stats:{Attack:27,Beast:16,Smash:18,Exorcism:14},natural:{Attack:10},level:5};s.items[0]=w;for(const name of Object.keys(affinities)){let e={name,hp:100,max:100,atk:20,xp:12,boss:false};rows.push([family,grade,name,cap(w),xp(w),donorYield(w),hitBase(w,e),attackInterval(w)])}}for(let grade=0;grade<=4;grade++)for(const cat of ['armor','accessory']){let i={...item('fixture',cat),grade,level:5,stats:{Defense:22,Gold:10}};rows.push([cat,grade,cap(i),xp(i),donorYield(i)])}return JSON.stringify(rows)})()`;assert.equal(a.ev(script),b.ev(script))
});
await test('all six families, all 18 variants: four genuine sequential trial advances, exact finite requirements and permanent identity',()=>{
 for(const f of ['Sword','Hammer','Bracelet','Lance','Scythe','Bow'])for(const id of Trial.isTrial(f)?Trial.variants(f).map(v=>v.label):['Smash','Beast','Exorcism']){
  const c=context();ready(c,f,id);let prev=c.snapshot().items[0];let gold=c.snapshot().gold,cores=c.snapshot().cores;
  for(const r of R.config.grades){
   fill(c,r);c.ev('s.running=true');assert.equal(c.ev('advanceRarityTrial()'),false);c.ev('s.running=false');
   c.ev('s.items[0].stats.Attack--');assert.equal(c.ev('advanceRarityTrial()'),false);fill(c,r);
   c.ev('globalThis.g0=s.gold;s.gold=0');assert.equal(c.ev('advanceRarityTrial()'),false);c.ev('s.gold=g0');
   assert(c.ev('advanceRarityTrial()'));gold-=r.gold;cores-=r.cores;const st=c.saved(),w=st.items[0];
   assert.equal(w.grade,r.grade);assert.equal(w.rarityTrial,true);assert.equal(w.identity,id);assert.equal(w.name,prev.name);assert.equal(w.level,0);assert.equal(w.xp,0);assert.equal(st.gold,gold);assert.equal(st.cores,cores);assert.deepEqual(w.traits,prev.traits);assert.deepEqual(w.mastery,prev.mastery);assert.deepEqual(w.refinement,prev.refinement);assert.equal(c.ev('cap(s.items[0])'),r.statCap);assert.equal(c.ev('xp(s.items[0])'),Math.round(100*r.xpMultiplier));assert(c.html().includes(r.rarity));assert(c.ev("Number.isFinite(hitBase(s.items[0],{name:'Slime',hp:40,max:40,boss:false}))"));prev=w;
   c.ev('evolve(0)');assert.equal(c.snapshot().items[0].grade,r.grade)
  }
  assert.equal(c.ev('advanceRarityTrial()'),false);assert(c.writes.every(k=>k===KEY));assert.equal(c.storage.get('everforge01'),'PRODUCTION SENTINEL')
 }
});
await test('Deity trial XP and stat cap, mastery, ability/refinement retention, existing donor yield finite',()=>{
 const c=context();ready(c,'Sword','Beast');for(const r of R.config.grades){fill(c,r);assert(c.ev('advanceRarityTrial()'))}
 c.ev('s.items[0].stats.Attack=1199;gain(s.items[0],xp(s.items[0]),true)');assert.equal(c.snapshot().items[0].level,1);assert.equal(c.snapshot().items[0].stats.Attack,1200);
 c.ev('gain(s.items[0],1e12,true);save()');assert.equal(c.snapshot().items[0].level,50);assert(c.snapshot().items[0].mastery.rank>10);assert(c.ev('Number.isFinite(donorYield(s.items[0]).Attack)'));assert(c.ev('Number.isFinite(expectedDPS(s.items[0],{name:"Slime",max:40,hp:40,boss:false}))'))
});
await test('explicit A3 v30005 import preserves all account items and progress; high-grade current export reload; invalid old or untagged trial rejected',async()=>{
 const p=Old.context({boot:true});p.ev("choose('Lance');s.items[0].name='My saved lance';save()");const prior=p.snapshot();const c=context({boot:true});c.storage.set(Old.KEY,JSON.stringify(prior));
 assert(await importRaw(c,JSON.stringify(prior)));for(const k of ['items','equipped','gold','materials','cores','pilotWorld','alphaRoutes','prestige'])assert.deepEqual(c.snapshot()[k],prior[k]);assert.equal(c.storage.get(Old.KEY),JSON.stringify(prior));
 ready(c,'Lance',Trial.variants('Lance')[1].label); // imported account already chosen; family still Lance
 fill(c,R.config.grades[0]);assert(c.ev('advanceRarityTrial()'));const curr=c.snapshot(),raw=JSON.stringify(curr);const re=context({boot:true,raw});assert.equal(re.snapshot().items[0].grade,5);assert.equal(re.snapshot().items[0].rarityTrial,true);
 for(const v of [{...curr,version:30005},{...curr,items:curr.items.map((i,j)=>j?i:{...i,rarityTrial:undefined})},{...curr,items:curr.items.map((i,j)=>j?i:{...i,generation:2})}]){assert.equal(await importRaw(re,JSON.stringify(v)),false);assert.equal(re.snapshot().items[0].grade,5)}
});
await test('transactional trial evolution rolls back costs and grade when persistence fails',()=>{
 const c=context();ready(c,'Sword','Beast');fill(c,R.config.grades[0]);c.ev('save()');const before=c.snapshot(),raw=c.storage.get(KEY);c.fail(true);assert.equal(c.ev('advanceRarityTrial()'),false);const after=c.snapshot();assert.equal(after.gold,before.gold);assert.equal(after.cores,before.cores);assert.equal(after.items[0].grade,4);assert.equal(c.storage.get(KEY),raw);assert.equal(c.ev('storageBlocked'),true)
});
await test('armor and accessories cannot advance past current Unique and unsupported tag/identity refuses import',async()=>{
 const c=context();c.ev("choose('Sword');s.selected=1;s.items[1].grade=4;s.items[1].level=30;save()");assert.equal(c.ev('advanceRarityTrial()'),false);
 const s=c.snapshot();s.items[1].grade=5;s.items[1].rarityTrial=true;assert.equal(await importRaw(c,JSON.stringify(s)),false)
});
await test('actual trial combat at Realm I end: finite damage, kills and offline progress, unchanged world and one guardian reward',()=>{
 const c=context();seed(c);c.ev(`choose('Sword');s.pilotWorld.clearedThrough={'r01-b01':200,'r01-b02':200,'r01-b03':200,'r01-b04':200,'r01-b05':199};s.pilotWorld.position={floor:1000,mode:'push'};syncPosition();s.selected=0;s.running=false`);ready(c,'Sword','Beast');for(const r of R.config.grades){fill(c,r);assert(c.ev('advanceRarityTrial()'))}
 c.ev(`const w=s.items[0];for(const k of ['Attack','Beast','Smash','Exorcism','Flame','Lightning','Chill','Cyclone']){w.stats[k]=1200;w.refinement[k]=10000}w.mastery={rank:10000,xp:0};for(const a of s.items.filter(i=>i.cat==='armor')){a.refinement={Defense:10000,Ward:10000,Vitality:10000,Endurance:10000};a.mastery={rank:10000,xp:0}}s.hp=vit();s.running=true;save()`);
 const before=c.snapshot();c.advanceTime(60*60*1000);c.ev('catchup(s.savedAt)');const after=c.snapshot();assert.equal(after.pilotWorld.clearedThrough['r01-b05'],200);assert.equal(after.cores,before.cores+1);assert.equal(after.mode,'farm');assert.equal(after.items[0].grade,8);c.ev("uiExpanded.world=true;render()");assert(c.html().includes('Guardian progress'));assert(c.ev('guardianRewardPreview()').includes('Floor 1000 · Defeated'));c.ev('catchup(s.savedAt)');assert.equal(c.snapshot().cores,after.cores);
});
console.log('TOTAL '+n+' rarity integration suites passed');
})().catch(e=>{console.error(e);process.exitCode=1});
