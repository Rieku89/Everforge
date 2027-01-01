'use strict';
const assert=require('node:assert/strict'),G=require('../growth-spectrum-foundation/growth.cjs'),S=require('../growth-spectrum-foundation/spectrum.cjs'),T=require('../equipment-foundation/trial.cjs'),{context,KEY}=require('./harness.cjs'),Old=require('../tier-guardian-foundation/harness.cjs');
let n=0;async function test(name,f){await f();n++;console.log('PASS '+name)}
const families=['Sword','Hammer','Bracelet','Lance','Scythe','Bow'];const ids=f=>T.isTrial(f)?T.variants(f).map(v=>v.label):['Smash','Beast','Exorcism'];
const rawImport=(c,obj)=>{c.ev('globalThis.raw='+JSON.stringify(JSON.stringify(obj)));return c.ev('importSave({text:()=>Promise.resolve(raw)})')};
(async()=>{
await test('equal 80 point budget every focus, all families/common/identity variants; precise split, valid deterministic sequence',()=>{
 for(const family of families)for(const identity of [undefined,...ids(family)])for(const focus of G.focuses){
  const i={family,identity,stats:{}},counts=G.counts(i,focus),seq=G.sequence(i,focus);
  assert.equal(Object.values(counts).reduce((a,b)=>a+b,0),80);assert.equal(seq.length,80);
  for(const [k,v] of Object.entries(counts))assert.equal(seq.filter(x=>x===k).length,v)
  if(T.isTrial(family))assert(Object.keys(counts).every(k=>k==='Attack'||T.pair(family).includes(k)))
 }
});
await test('all 18 actual weapon variants and three temporary focuses; one natural point/earned level, unchanged SP and history',()=>{
 for(const family of families)for(const id of ids(family)){
  const c=context();c.ev(`choose('${family}');s.selected=0;s.running=false;Object.assign(s.items[0],{grade:4,level:0,identity:${JSON.stringify(id)},traits:{2:0,3:1,4:2},stats:{Attack:25},natural:{Attack:10},sp:2});save()`);
  for(const focus of ['balanced','attack','discipline']){
   const before=c.snapshot().items[0];assert(c.ev(`selectGrowthFocus('${focus}')`));
   assert.deepEqual(c.snapshot().items[0].stats,before.stats);assert.deepEqual(c.snapshot().items[0].natural,before.natural);assert.equal(c.snapshot().items[0].growthTrial.step,before.growthTrial?.step??0);
   c.ev('for(let j=0;j<5;j++)gain(s.items[0],xp(s.items[0]),true);save()');const w=c.snapshot().items[0],sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
   assert.equal(sum(w.stats)-sum(before.stats),5);assert.equal(sum(w.natural)-sum(before.natural),5);assert.equal(w.sp-before.sp,35);assert.equal(w.identity,id);assert.equal(w.growthTrial.step,((before.growthTrial?.step??0)+5)%80)
  }
  assert(c.ev("selectGrowthFocus('standard')"));const a=c.snapshot().items[0];c.ev('gain(s.items[0],xp(s.items[0]),true);save()');assert.equal(c.snapshot().items[0].stats.Attack,(a.stats.Attack||0)+1);assert.equal(c.snapshot().items[0].growthTrial.step,a.growthTrial.step);c.ev("setDetail('Evolution');render()");assert(c.html().includes('Natural growth'));assert(c.writes.every(k=>k===KEY))
 }
});
await test('default untouched: exact old stats, XP, SP, natural history, mastery across all six families and all nine grades',()=>{
 const a=Old.context(),b=context();const script=`(()=>{let out=[];for(const f of Object.keys(forms))for(let grade=0;grade<=8;grade++){const i={...item('fixture','weapon',f),grade,identity:grade?identities({cat:'weapon',family:f})[0]:undefined,stats:{Attack:19},natural:{Attack:7},...(grade>4?{rarityTrial:true}:{})};gain(i,10000000,true);out.push(i)}return JSON.stringify(out)})()`;assert.equal(a.ev(script),b.ev(script))
});
await test('cap redirection only to profile; no banked points or cap overflow; paused focus and rollback',()=>{
 const i={family:'Sword',identity:'Smash',stats:{Attack:30,Beast:30,Smash:29},growthTrial:{focus:'balanced',step:0}};
 assert.equal(G.plan(i,30).key,'Smash');i.stats.Smash=30;assert.deepEqual(G.plan(i,30),{key:null,next:1});
 const c=context();c.ev("choose('Sword');s.running=true");assert.equal(c.ev("selectGrowthFocus('balanced')"),false);c.ev('s.running=false;save()');const before=c.snapshot();c.fail(true);assert.equal(c.ev("selectGrowthFocus('balanced')"),false);assert.deepEqual(c.snapshot().items,before.items)
});
await test('compatibility all 16 generation pairs; directed lower fractions and down caps; integer source debits cannot create points',()=>{
 for(let a=1;a<=4;a++)for(let b=1;b<=4;b++){
  const ratio=a>=b?1:.6/2**(b-a-1);const [num,den]=S.ratio(a,b);assert(Math.abs(num/den-ratio)<1e-10);
  for(let points=0;points<101;points++){const p=S.plan({source:a,target:b,sourcePoints:points,requested:1000,remainingCap:10,capacity:7});assert(p.received<=Math.floor(points*num/den)&&p.received<=7&&p.used<=points&&p.remaining>=0);assert(p.received<=Math.floor(p.used*num/den));}
 }
 for(const b of [2,3,4]){let stock=100,got=0;while(stock){const p=S.plan({source:1,target:b,sourcePoints:stock,requested:1,remainingCap:100,capacity:100});if(!p.received)break;stock=p.remaining;got+=p.received}assert(got<=Math.floor(100*S.ratio(1,b)[0]/S.ratio(1,b)[1]))}
 assert.throws(()=>S.ratio(0,1));assert.throws(()=>S.plan({source:1,target:2,sourcePoints:-1,requested:1,remainingCap:1,capacity:1}))
});
await test('extraction parity, natural half-discount, inherited/dormant/refined/mastery/legacy excluded; real same-tier donor crystal tagged and transfer exact',()=>{
 const a=Old.context(),b=context();
 const parity=`(()=>{let rows=[];for(const cat of ['weapon','armor','accessory'])for(let g=0;g<=4;g++){const i={...item('fixture',cat,'Sword'),grade:g,stats:{Attack:25,Beast:30,Defense:15,Gold:17},natural:{Attack:11}};rows.push(donorYield(i))}return JSON.stringify(rows)})()`;assert.equal(a.ev(parity),b.ev(parity));
 const i={stats:{Attack:100},natural:{Attack:20},inherited:{Attack:1000},dormant:{Attack:2000},refinement:{Attack:30},mastery:{rank:10},legacyAbility:{rank:5}};
 assert.deepEqual(S.extraction(i,()=>true,.55),{Attack:49});
 b.ev(`choose('Sword');s.items.push({...item('donor','weapon','Sword'),grade:0,level:5,stats:{Attack:30},natural:{Attack:5},inherited:{Attack:500}});s.selected=0;s.items[0].sp=10;save();spectrum(s.items.length-1)`);
 const crystal=b.snapshot().crystals[0];assert.equal(crystal.generation,1);assert.equal(crystal.stats.Attack,9);b.ev("transfer(0,'Attack',5)");assert.equal(b.snapshot().items[0].stats.Attack,5);assert.equal(b.snapshot().crystals[0].stats.Attack,4);assert.equal(b.snapshot().items[0].sp,9)
});
await test('v30006 prior import retains high rarity and all account fields, current focus persistence, invalid older/tagged import fails closed',async()=>{
 const p=Old.context();p.ev("choose('Sword');s.selected=0;s.gold=1000000;s.cores=50;Object.assign(s.items[0],{grade:4,level:30,identity:'Beast',traits:{2:0,3:0,4:0},stats:{Attack:280,Beast:280},natural:{Attack:30}});save();advanceRarityTrial()");const old=p.snapshot();assert.equal(old.items[0].grade,5);
 const c=context({boot:true});c.storage.set(Old.KEY,JSON.stringify(old));assert(await rawImport(c,old));assert.deepEqual(c.snapshot().items,old.items);assert.deepEqual(c.snapshot().pilotWorld,old.pilotWorld);assert.equal(c.storage.get(Old.KEY),JSON.stringify(old));assert(c.ev("selectGrowthFocus('discipline')"));c.ev('gain(s.items[0],xp(s.items[0]),true);save()');
 const curr=c.snapshot(),re=context({boot:true,raw:JSON.stringify(curr)});assert.deepEqual(re.snapshot().items[0].growthTrial,curr.items[0].growthTrial);
 assert.equal(await rawImport(re,{...curr,version:30006}),false);assert.equal(await rawImport(re,{...curr,items:curr.items.map((i,j)=>j?i:{...i,growthTrial:{focus:'attack',step:80}})}),false);assert.equal(await rawImport(re,{...curr,crystals:[{cat:'weapon',generation:2,stats:{Attack:10}}]}),false);
 assert.equal(re.storage.get('everforge01'),'PRODUCTION SENTINEL')
});
console.log('TOTAL '+n+' A4 growth/spectrum integration suites passed');
})().catch(e=>{console.error(e);process.exitCode=1})
