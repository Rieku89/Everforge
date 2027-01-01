'use strict';
const assert=require('node:assert/strict'),{context,seed}=require('./harness.cjs');
const families=['Sword','Hammer','Bracelet','Lance','Scythe','Bow'];
// Controlled equal-stat fixtures; actual hitBase/attackInterval. Not naturally attained
// builds and not an assertion of final parity. Include singles, duals and boss mechanics.
const c=context();const samples=JSON.parse(c.ev(`(()=>{const rows=[],targets=['Rat','Treant','Spirit','Heartwood Guardian','Crystal Excavator','Hollow Monarch'];for(const family of ${JSON.stringify(families)})for(const grade of [0,2,4])for(const identity of grade?identities({cat:'weapon',family}):[null]){
 const w=item(names[family],'weapon',family);w.grade=grade;w.identity=identity;const statValue=grade===0?0:grade===2?60:180;w.stats=Object.fromEntries(['Attack','Beast','Smash','Exorcism','Flame','Lightning','Chill','Cyclone'].map(k=>[k,statValue]));s.items[0]=w;
 const dps=Object.fromEntries(targets.map(name=>{const e={name,hp:1000,max:1000,atk:10,xp:10,boss:['Heartwood Guardian','Crystal Excavator','Hollow Monarch'].includes(name)};return [name,Math.round(hitBase(w,e)/attackInterval(w)*100)/100]}));
 rows.push({family,grade,identity,trial:Trial.isTrial(family),dps,mean:Math.round(Object.values(dps).reduce((a,b)=>a+b,0)/targets.length*100)/100});
 }return JSON.stringify(rows)})()`));
assert(samples.every(r=>Object.values(r.dps).every(n=>Number.isFinite(n)&&n>0)));
const ranges=[0,2,4].map(grade=>{const a=samples.filter(r=>r.grade===grade&&!r.trial).map(r=>r.mean),b=samples.filter(r=>r.grade===grade&&r.trial).map(r=>r.mean);return {grade,originalMeanRange:[Math.min(...a),Math.max(...a)],trialMeanRange:[Math.min(...b),Math.max(...b)]}});
console.log(JSON.stringify({type:'controlled-equal-stat-dps',samples,ranges},null,2));
