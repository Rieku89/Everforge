'use strict';
const assert=require('node:assert/strict'),{context,seed}=require('./harness.cjs');
for(const mode of ['existing','pilot'])for(const family of ['Sword','Hammer','Bracelet']){
 const d=context();seed(d);d.ev(`choose('${family}');s.selected=0;${mode==='balanced'?"selectGrowthFocus('balanced');":''}s.running=true`);
 const summary=JSON.parse(d.ev(`(()=>{let total=0,pilotBuys=[];const family=s.items[0].family,hybrid=Trial.isTrial(family),branch=hybrid?1:family==='Hammer'?0:family==='Bracelet'?2:1,goal=family==='Hammer'?'Smash':family==='Bracelet'?'Exorcism':'Beast',mat={Attack:'Ore',Smash:'Stone',Beast:'Fang',Exorcism:'Dust'};
 function spend(k,threshold){const w=s.items[0],material=mat[k],q=Math.min(w.sp,Math.max(0,Math.ceil((threshold-stat(w,k))/mats[material][1])));if(q<=0)return;const stock=s.materials[material]||0;if(stock<q&&s.gold>350)buy(material,Math.min(q-stock,Math.floor((s.gold-350)/12)));synth(material,q)}
 for(let block=0;block<48;block++){
  for(let k=0;k<1500;k++){if(!s.running)break;tick(.2);total++}
  if(storageBlocked)break;s.running=false;s.selected=0;const w=s.items[0];
  const req=hybrid?Trial.requirements(family,Trial.variants(family)[branch].label,12):{[goal]:12};
  if(w.grade===0)for(const [k,n] of Object.entries(req))spend(k,n);
  spend('Attack',cap(w));
  if(w.grade>0)for(const k of Object.keys(req))spend(k,Math.floor(cap(w)/Object.keys(req).length));
  if(w.grade===0&&w.level>=5&&s.gold>=400&&!s.cores)buy('Core',1);
  evolve(w.grade===0?branch:0);
  if('${mode}'==='pilot')for(const id of ['EF-ARM-M-T1-02-HEAD','EF-ARM-M-T1-03-HANDS','EF-ARM-M-T1-02-FEET']){
   const p=Slots.data.pilots[id];if(!Slots.gate(s,'armor-'+p.slot)||s.items.some(i=>i.gearCatalogId===id))continue;
   const needed=Object.entries(p.materials).reduce((sum,[k,n])=>sum+Math.max(0,n-(s.materials[k]||0)),0);
   if(s.gold>=350+p.gold+needed*12){for(const [k,n] of Object.entries(p.materials)){const q=Math.max(0,n-(s.materials[k]||0));if(q)buy(k,q)}if(acquirePilot(id)){equipPilot(s.selected);pilotBuys.push({id,clear:expandedTotal(),gold:p.gold})}}
  }

  if(s.mode==='farm'){if(!push())s.running=true}else s.running=true;
 }
 s.running=false;save();return JSON.stringify({family,trial:hybrid,minutes:total/300,cleared:expandedTotal(),floor:s.floor,kills:s.kills,grade:s.items[0].grade,level:s.items[0].level,attack:s.items[0].stats.Attack||0,identity:s.items[0].identity||null,gold:s.gold,cores:s.cores,defeats:s.efficiency.push.defeats,blocked:storageBlocked,pilotBuys,pilotLevels:s.items.filter(Slots.isPilot).map(i=>[i.gearCatalogId,i.level]),hp:s.hp,physical:defense(false),ward:defense(true),offlineMinutes:capSeconds()/60})})()`));
 assert(summary.kills>0&&!summary.blocked);console.log(JSON.stringify({mode,...summary}));
}
