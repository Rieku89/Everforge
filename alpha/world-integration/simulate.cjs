'use strict';
const assert=require('node:assert/strict'),{context,seed,stage}=require('./harness.cjs');
const c=context();seed(c);stage(c,1);c.ev("s.running=true;save()");
let result=JSON.parse(c.ev(`(()=>{let ticks=0;while(ticks<850000&&s.running&&expandedTotal()<400){tick(.2);ticks++}return JSON.stringify({ticks,simulatedHours:ticks/18000,floor:s.floor,cleared:expandedTotal(),kills:s.kills,cores:s.cores,gold:s.gold,mode:s.mode,defeats:s.efficiency.push.defeats,mastery:s.items[0].mastery,blocked:storageBlocked})})()`));
assert.equal(result.cleared,400);assert.equal(result.cores,40);assert.equal(result.mode,'farm');assert.equal(result.blocked,false);
console.log('Synthetic overpowered full-route stress test (not attainable progression evidence): '+JSON.stringify(result));
// Test-driver actions are ordinary existing UI actions; no injected stats or funds.
for(const family of ['Sword','Hammer','Bracelet']){
 const d=context();seed(d);d.ev(`choose('${family}');s.running=true`);
 const summary=JSON.parse(d.ev(`(()=>{let total=0;const family=s.items[0].family;
 function spend(j,mat,max=100){s.selected=j;const i=s.items[j],v=Math.min(i.sp,max,Math.max(0,Math.ceil((cap(i)-stat(i,mats[mat][0]))/mats[mat][1])));if(v<=0)return;
 // Use gathered stock first; merchant purchases use existing gold cost. Preserve evolution reserve.
 const stock=s.materials[mat]||0;if(stock<v&&s.gold>450)buy(mat,Math.min(v-stock,Math.floor((s.gold-450)/12)));synth(mat,v)}
 for(let block=0;block<48;block++){
  for(let n=0;n<1500;n++){if(!s.running)break;tick(.2);total++}
  if(storageBlocked||expandedTotal()>=400)break;
  s.running=false;s.selected=0;
  const w=s.items[0],goal=family==='Hammer'?'Stone':family==='Bracelet'?'Dust':'Fang',branch=family==='Hammer'?0:family==='Bracelet'?2:1;
  if(!w.grade&&stat(w,mats[goal][0])<12)spend(0,goal,Math.ceil((12-stat(w,mats[goal][0]))/3));
  spend(0,'Ore',Math.ceil((cap(w)-stat(w,'Attack'))/2));spend(0,goal);
  if(w.grade===0&&w.level>=5&&stat(w,mats[goal][0])>=12&&s.gold>=400&&!s.cores)buy('Core',1);
  s.selected=0;evolve(w.grade===0?branch:0);
  for(let j=1;j<Math.min(3,s.items.length);j++){const i=s.items[j];if(i.cat!=='armor')continue;spend(j,'Leather',3);spend(j,'Plating',4);spend(j,'Fabric',4);if(s.gold>=400&&i.grade===0&&i.level>=5){s.selected=j;evolve(2)}}
  if(s.mode==='farm'){if(!push())s.running=true}else s.running=true;
 }
 save();return JSON.stringify({family,simulatedMinutes:total/300,cleared:expandedTotal(),floor:s.floor,kills:s.kills,gold:s.gold,cores:s.cores,grade:s.items[0].grade,level:s.items[0].level,attack:s.items[0].stats.Attack||0,defeats:s.efficiency.push.defeats,blocked:storageBlocked})})()`));
 assert(summary.kills>0&&!summary.blocked);console.log('Fresh account up to 240-active-minute scripted purchase/synthesis/evolution sample: '+JSON.stringify(summary));
}
