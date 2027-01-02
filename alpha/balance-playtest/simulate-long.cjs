'use strict';
const {load}=require('./sim-harness.cjs');
const [file,family='Sword',seed='123',hours='180',style='optimized',method='events']=process.argv.slice(2);
const c=load(file),ev=c.ev;
const policy=String.raw`
render=()=>{};
let seed=__SEED__>>>0;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const policy={weapon:__FAMILY__,style:__STYLE__,method:__METHOD__,lastUpgrade:-1,gradeTimes:[],lastFloor:0,failures:0,lastDefeats:0,peak:0,investment:{},lastManageKill:0};
const matByAttr=Object.fromEntries(Object.entries(mats).map(([k,v])=>[v[0],k]));
function spendAttr(i,k,target,budget,spReserve=0){
 const key=matByAttr[k];if(!key||!allowed(i,k))return;
 const need=Math.max(0,Math.min(cap(i),target)-stat(i,k)),n=Math.min(Math.ceil(need/mats[key][1]),Math.max(0,i.sp-spReserve));
 if(!n)return;
 const available=s.materials[key]||0,short=Math.min(Math.max(0,n-available),Math.floor(Math.min(budget,s.gold)/12));
 if(short)buy(key,short);synth(key,n);
}
function reqs(i,identity,total){return isHybrid(i)?Trial.requirements(i.family,identity,total):{[identity]:total}}
function pow(i,n,budget){if(policy.style==='natural')return;let price=typeof POWDER_PRICE==='undefined'?25:POWDER_PRICE,count=Math.min(Math.max(0,n-i.level),Math.floor(Math.min(budget,s.gold)/price));if(count){buyPowder(count);powder(count)}}
function wBranch(i){return ({Sword:1,Hammer:0,Bracelet:2,Lance:1,Scythe:1,Bow:1})[i.family]??0}
function targetGrade(f){return f<20?0:f<65?1:f<150?2:f<240?3:f<400?4:f<600?5:f<800?6:f<900?7:8}
function upgradeWeapon(j,f){
 const i=s.items[j];s.selected=j;const g=i.grade,capv=cap(i);
 // Do not force a target rarity in baseline: pursue the next grade as resources allow.
 const identity=i.identity||identities(i)[wBranch(i)],r=RarityTrial.get(g+1),goal=g===0?12:g===1?Math.min(60,capv):g===2?60:g===3?100:r?.requiredDiscipline||capv;
 const al=g===0?5:g===1?8:g===2?15:g===3?20:r?.requiredLevel||levelCap(i);
 const needGold=typeof evolutionPrice==='function'?evolutionPrice(i).gold:g===0?250:g===1?750:g===2?1500:g===3?5000:r?.gold||0;
 const needCores=typeof evolutionPrice==='function'?evolutionPrice(i).cores:g===0?1:g===1?1:g===2?2:g===3?4:r?.cores||0;
 if(g<8&&i.level>=al-2&&s.cores<needCores){const cp=typeof CORE_PRICE==='undefined'?150:CORE_PRICE;buy('Core',Math.min(needCores-s.cores,Math.floor(Math.max(0,s.gold-needGold-300)/cp)))}
 let budget=Math.max(0,s.gold-needGold);
 if(g<8&&s.gold>=needGold)pow(i,al,budget*.22);
 if(!i.abilities?.Absorb&&i.sp>=3&&s.gold>=25){if(!coins().Absorb)buyCoin('Absorb');teach('Absorb')}
 if(g>=1&&!i.abilities?.Critical&&i.sp>=3&&s.gold>=25){if(!coins().Critical)buyCoin('Critical');teach('Critical')}
 if(g<8){for(const [k,v] of Object.entries(reqs(i,identity,goal)))spendAttr(i,k,v,Math.max(0,s.gold-needGold)*.27);if(g===2||r)spendAttr(i,'Attack',g===2?90:r.requiredAttack,Math.max(0,s.gold-needGold)*.32)}
 // Reserve growth points for branch requirement, but prioritize immediate attack/survival.
 spendAttr(i,'Attack',capv,Math.max(0,s.gold-needGold)*.55,g<8?Math.min(5,Math.floor(i.sp/3)):0);
 for(const [k,v] of Object.entries(reqs(i,identity,capv)))spendAttr(i,k,v,Math.max(0,s.gold-needGold)*.2,g<8?1:0);
 if(g<8&&s.cores>=needCores&&s.gold>=needGold){evolutionChoice='Absorb';if(g<4)evolve(g===0?wBranch(i):g===1?0:g===2?1:0);else advanceRarityTrial();evolutionChoice='';}
 if(i.grade!==g)policy.gradeTimes.push({grade:i.grade,floor:f,hours:s.time/3600,kills:s.kills});
 // Refinement deliberately only when base cap earned, using actual plan/cost.
 if(stat(i,'Attack')>=cap(i)&&s.gold>needGold+200&&s.materials.Ore>=5)refine('Ore',Math.min(5,Math.floor((s.gold-needGold)/200)));
}
function namedGear(f){
 // Match existing approved set (Freeguard Medium) and add one item per slot.
 const set=Slots.data.sets.find(q=>q.id==='EF-ARM-M-T1-02');
 for(const id of set.members){const p=Slots.catalogById(id);if(!Slots.gate(s,'armor-'+p.slot)||s.items.some(i=>i.armorDesignId===id)||s.gold<150)continue;
 if(p.acquisition==='Crafted'&&recipeReady(Collection.recipe(p)))craftCatalogArmor(id);else buyCatalogArmor(id);
 const j=s.items.findIndex(i=>i.armorDesignId===id);if(j>=0)equipCatalogArmor(j);
 }
 // Signature accessories: choose economy, offense, recovery, XP and refinement utility.
 const choices=[['EF-ACC-R-T1-01',1],['EF-ACC-A-T1-02',1],['EF-ACC-C-T1-03',1],['EF-ACC-T-T1-02',1],['EF-ACC-B-T1-01',1],['EF-ACC-R-T1-03',2]];
 for(const [id,which] of choices){const a=Slots.namedById[id],slot=Slots.namedSlot(a);if(!Slots.gate(s,slot)||which===2&&!Slots.gate(s,'accessory-ring-2')||s.items.some(i=>i.accessoryDesignId===id)||s.gold<360)continue;if(!(s.materials[a.signature_ingredient_id]||0))buySignature(id);if((s.materials[a.material]||0)<2)buy(a.material,2-(s.materials[a.material]||0));if(craftAccessory(id))equipAccessory(s.selected,which);}
}
function upgradeArmor(j,f,gMain){
 const i=s.items[j];s.selected=j;const g=i.grade,limit=Math.max(1,gMain-1),r=RarityTrial.get(g+1),cat=Slots.catalog(i),id=i.identity||'Medium',primary=({Light:'Ward',Medium:'Endurance',Heavy:'Defense'})[id],goal=g===0?0:g===1?0:g===2?60:g===3?100:r?.requiredDiscipline||0,fee=typeof evolutionPrice==='function'?evolutionPrice(i).gold:([250,750,1500,5000][g]??r?.gold??0),cores=typeof evolutionPrice==='function'?evolutionPrice(i).cores:([0,1,2,4][g]??r?.cores??0),level=[5,8,15,20][g]??r?.requiredLevel??0;
 if(g<limit&&g<8&&i.level>=level&&s.cores<cores&&s.gold>fee+3000){const cp=typeof CORE_PRICE==='undefined'?150:CORE_PRICE;buy('Core',Math.min(cores-s.cores,Math.floor(Math.max(0,s.gold-fee-3000)/cp)))}
 if(g<limit&&g<8&&s.gold>fee+200&&s.cores>=cores)pow(i,level,Math.max(0,s.gold-fee-300)*.025);
 if(g<limit&&g<8&&goal)spendAttr(i,primary,goal,Math.max(0,s.gold-fee)*.06);
 const reserve=g<limit?Math.min(5,Math.floor(i.sp/4)):0;
 for(const k of ['Vitality','Defense','Ward']){spendAttr(i,k,cap(i),Math.max(0,s.gold-fee-100)*.05,Math.min(i.sp,Math.ceil(i.sp*.44)+reserve))}
 if(g<limit&&g<8&&i.level>=level&&s.gold>=fee&&s.cores>=cores){if(g<4)evolve(g===0?(cat?Slots.catalogClassIndex(i):1):g===1?2:g===2?2:2);else if(cat)advanceArmorTrial()}
 if(stat(i,'Defense')>=cap(i)&&s.gold>fee+500&&s.materials.Plating>=8)refine('Plating',2)
}
function upgradeAcc(j,f,gMain){
 const i=s.items[j];s.selected=j;const g=i.grade,fee=[250,750,1500,5000][g]||0,cores=[0,1,2,4][g]||0,l=[5,8,15,20][g]||0,goal=[5,0,60,100][g]||0,attr=i.identity||'Gold';
 if(g<Math.min(4,gMain-1)&&s.gold>fee+400&&s.cores>=cores)pow(i,l,Math.max(0,s.gold-fee-300)*.02);
 if(g<4)spendAttr(i,attr,goal,Math.max(0,s.gold-fee-200)*.03);
 if(g<Math.min(4,gMain-1)&&i.level>=l&&s.gold>=fee&&s.cores>=cores)evolve(g===0?0:0);
}
function manage(){
 batch=false;s.running=false;save();const f=Account.total(s.pilotWorld),j=s.equipped[0];policy.peak=Math.max(policy.peak,f);const prev=s.floor;
 upgradeWeapon(j,f);
 for(const p of Slots.companions)if(Slots.actualClear(s,p.floor)&&!Object.hasOwn(s.companions?.owned||{},p.id))claimCompanion(p.id);
 const cp=Slots.companions.find(p=>p.floor===(f>=700?700:f>=210?210:10));if(cp&&Object.hasOwn(s.companions?.owned||{},cp.id)&&s.companions.active!==cp.id)selectCompanion(cp.id);
 // Use regular shop and crafting without granting gold/materials.
 namedGear(f);
 for(const k of [...s.equipped].filter(x=>s.items[x].cat==='armor'))upgradeArmor(k,f,s.items[j].grade);
 for(const k of [...s.equipped].filter(x=>s.items[x].cat==='accessory'))upgradeAcc(k,f,s.items[j].grade);
 // Discover historical relic artifacts using real transaction; upgrade a small number per check.
 if(s.prestige.relics>=discoverCost()&&Object.values(s.prestige.artifacts).filter(Boolean).length<10)discoverArtifact();
 for(const k of ['blade','heart','insight','treasury','harvest','gatekeeper','lantern'])if(artifactLevel(k)&&s.prestige.relics>Math.max(100,discoverCost())){relicQty=1;upgradeArtifact(k)}
 for(const g of Collection.groups)for(const t of g.thresholds)if(Collection.count(s.gearCollection,g.id)>=t&&!s.gearCollection.claimed[g.id+':'+t])claimCollectionReward(g.id,t);
 s.selected=j;save();
 // If defeated, resume after a short safe farming period instead of push immediately.
 if(s.mode==='farm'&&f<1000){const since=policy.lastDefeatFloor===f?policy.lastDefeatKills||0:0; if(since===0){policy.lastDefeatFloor=f;policy.lastDefeatKills=s.kills}if(s.kills-(policy.lastDefeatKills||0)>=180||policy.lastFloor!==f&&policy.lastFloor>0){push();policy.lastDefeatKills=s.kills}else s.running=true}
 else if(!realmOneComplete())s.running=true;
 policy.lastFloor=f;policy.lastManageKill=s.kills;batch=true;
}
function runChunk(maxSec){
 const end=s.time+maxSec;let iter=0,before=s.kills;while(s.time<end&&!realmOneComplete()&&!storageBlocked){
  if(!s.running||s.kills-policy.lastManageKill>=(policy.peak<100?120:360)){manage();if(!s.running)break}
  // Real runtime tick; skip only ticks where no event occurs (0.2s quantum).
  let dt=.2;if(s.wait>0)dt=Math.max(.2,Math.ceil((s.wait-1e-9)/.2)*.2);
  else if(s.enemy){const w=activeWeapon(),next=Math.min(attackInterval(w)-s.clock,2-s.enemyClock);dt=Math.max(.2,Math.ceil((next-1e-9)/.2)*.2)}
  if(policy.method==='forecast'&&!s.enemy&&s.wait<=0&&s.kills%20!==0){
   spawn();const e=s.enemy;if(!e.boss){const q=forecast(activeWeapon(),e);if(q.survive){s.time+=Math.max(.2,q.time);effTick(Math.max(.2,q.time));s.hp=Math.max(1,Math.min(vit(),s.hp+q.net-recovery(activeWeapon(),e)));reward();iter++;continue}}
  }
  normalTick(dt);iter++;
  if(iter>4000000)break;
 }
 batch=false;save();
 return {f:Account.total(s.pilotWorld),mode:s.mode,position:s.floor,h:+(s.time/3600).toFixed(2),kills:s.kills,defeats:s.efficiency.push.defeats+Object.values(s.efficiency.floors).reduce((n,v)=>n+v.defeats,0),gold:s.gold,cores:s.cores,weapon:{grade:s.items[s.equipped[0]].grade,level:s.items[s.equipped[0]].level,stats:s.items[s.equipped[0]].stats,sp:s.items[s.equipped[0]].sp},armor:s.equipped.filter(k=>s.items[k].cat==='armor').map(k=>[s.items[k].grade,s.items[k].level,s.items[k].stats]),artifacts:s.prestige.artifacts,gradeTimes:policy.gradeTimes,blocked:storageBlocked,completed:realmOneComplete(),running:s.running};
}
choose(__FAMILY__);manage();
`.replaceAll('__SEED__',seed).replaceAll('__FAMILY__',JSON.stringify(family)).replaceAll('__STYLE__',JSON.stringify(style)).replaceAll('__METHOD__',JSON.stringify(method));
ev(policy);
let prev=-1;const start=Date.now();for(let h=0;h<Number(hours);h+=1){const r=ev('runChunk(3600)');console.log(JSON.stringify({family,seed,style,method,...r}));if(process.env.SIM_CHECKPOINT)require('node:fs').writeFileSync(process.env.SIM_CHECKPOINT,c.raw());if(r.completed||r.blocked||!r.running||r.h>=Number(hours)||Date.now()-start>Number(process.env.SIM_WALL_MS||220000))break;if(r.h===prev)break;prev=r.h}
