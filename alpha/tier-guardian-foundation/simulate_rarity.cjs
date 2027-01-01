'use strict';
const {context}=require('./harness.cjs');const assert=require('node:assert/strict');const c=context();
const rows=JSON.parse(c.ev(`(()=>{let rows=[];const targets=['Slime','Iron Golem','Crystal Excavator','Frostveil Sovereign','Hollow Monarch','Heartwood Guardian'];for(const family of Object.keys(forms))for(const id of identities({cat:'weapon',family}))for(let grade=4;grade<=8;grade++){
 const w={...item('fixture','weapon',family),grade,identity:id,level:0,traits:{2:0,3:0,4:2},natural:{Attack:0},...(grade>4?{rarityTrial:true}:{})};const budget=cap(w);w.stats=Object.fromEntries(['Attack','Smash','Beast','Exorcism','Flame','Lightning','Chill','Cyclone'].map(k=>[k,budget]));s.items[0]=w;
 let values=targets.map(name=>hitBase(w,{name,hp:100,max:100,boss:name!=='Slime'&&name!=='Iron Golem'})/attackInterval(w));rows.push({family,id,grade,cap:budget,dps:values,mean:values.reduce((a,b)=>a+b,0)/values.length,xpAtLevel0:xp(w)})
 }return JSON.stringify(rows)})()`));
assert.equal(rows.length,90);assert(rows.every(r=>Number.isFinite(r.mean)&&r.mean>0));
for(let g=4;g<=8;g++){const r=rows.filter(x=>x.grade===g);const o=r.filter(x=>['Sword','Hammer','Bracelet'].includes(x.family)),h=r.filter(x=>!['Sword','Hammer','Bracelet'].includes(x.family));let range=x=>[Math.min(...x.map(y=>y.mean)),Math.max(...x.map(y=>y.mean))].map(v=>+v.toFixed(2));console.log(JSON.stringify({grade:g,cap:r[0].cap,original:range(o),hybrid:range(h),xpAtLevel0:r[0].xpAtLevel0}));if(g>4)for(const x of r){const prev=rows.find(z=>z.grade===g-1&&z.family===x.family&&z.id===x.id);assert(x.mean>prev.mean)}}
require('node:fs').writeFileSync(require('node:path').join(__dirname,'DPS_FIXTURES.json'),JSON.stringify(rows,null,2)+'\n');
