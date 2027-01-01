'use strict';
const V=require('../verdant-pilot/encounters.cjs'),S=require('./ironroot-source.json'),{getFloor,getMilestone}=require('../world/world.cjs');
const CAP=400,base=V.base.map(x=>[...x]),pools=V.pools.map(x=>[...x]),counts=[...V.counts],bosses={...V.bosses},profiles={...V.profiles},floors=[...V.floors],normalProfiles=[...V.normalProfiles];
const templates={'Mine Rat':[65,7,30,18],'Iron Golem':[110,9,42,24],'Crystal Wisp':[70,10,38,22],'Cave Bat':[60,8,32,19]};
const iron=[];
function add(p,stat){iron.push(base.length);base.push([p.name,...stat,p.material]);normalProfiles.push(p);profiles[p.name]=p}
for(const e of S.baseline.filter(x=>x.kind==='normal'))add({...e,name:S.names[e.name]||e.name,source:'v0.4.3 stable ID; expanded name alias if applicable'},templates[e.name]);
const archetypes={60:'Iron Golem',62:'Iron Golem',63:'Crystal Wisp',64:'Cave Bat'};
for(const x of S.provisional)add({id:'proposed.enemy.'+x.id,name:x.name,classes:x.affinity.split(' / '),weak:x.weak==='None'?[]:[x.weak],resist:x.resist==='None'?[]:[x.resist],magic:x.attack==='Magic',material:x.drop,source:'recovered proposed creature; provisional archetype '+archetypes[x.id]},templates[archetypes[x.id]]);
const bands=[[0,3,4],[0,1,4,5],[1,3,4,5],[1,2,5,6],[2,4,5,6],[1,2,6,7],[1,4,5,7],[2,4,6,7],[1,2,5,6,7],[1,2,4,6,7]];
const pressure=f=>f<=20?f-1:f<=200?19+(f-20)/4:64+(f-200)/8;
const regularHP=(f,m)=>Math.round(m[1]*1.065**pressure(f));
const regularATK=(f,m)=>m[2]*1.045**pressure(f);
const regularXP=(f,m)=>Math.round(m[3]*1.02**Math.max(0,pressure(f)-19));
const regularGold=(f,m)=>Math.round(m[4]*1.02**Math.max(0,pressure(f)-19));
const special=Object.fromEntries(S.baseline.filter(x=>x.kind!=='normal').map(x=>[S.names[x.name]||x.name,{...x,name:S.names[x.name]||x.name}]));
const species=['Oreclaw Mole','Stone Crab','Iron Golem','Hollow Miner','Cave Bat','Crystal Wisp','Stone Crab','The Canary’s Bones','Hollow Miner','Ironroot Sentinel','Quartzbone Salamander','Crystal Wisp','Iron Golem','The Canary’s Bones','Quartzbone Salamander','Hollow Miner','Stone Crab','Crystal Wisp','Quartzbone Salamander','Crystal Excavator'];
const ranks={'miniboss':[3.3,1.2,3,3,'Miniboss'],'elite':[4.2,1.35,4,4,'Elite'],'major-boss':[5.5,1.5,6,6,'Major boss'],'biome-guardian':[6.5,1.65,8,8,'Biome guardian']};
for(let f=201;f<=CAP;f++){
 const pool=bands[Math.floor((f-201)/20)].map(i=>iron[i]);pools.push(pool);counts.push(44+2*Math.floor((f-201)/20));
 const loc=getFloor(f),milestone=getMilestone(f);let boss=null;
 if(milestone!=='regular'){
  const n=species[(f-210)/10],p=profiles[n]||special[n],r=ranks[milestone],display=special[n]?n:n+' · '+r[4],enemies=pool.map(i=>base[i]),max=fn=>Math.max(...enemies.map(m=>fn(f,m)));
  if(!p)throw Error('Missing profile '+n);
  boss={id:'ironroot-floor-'+f+'-'+milestone,baseEnemyId:p.id,name:display,classification:milestone,hp:Math.round(max(regularHP)*r[0]),atk:Math.round(max(regularATK)*r[1]),xp:Math.round(max(regularXP)*r[2]),gold:Math.round(max(regularGold)*r[3]),material:p.material,classes:p.classes,weak:p.weak,resist:p.resist,magic:p.magic,source:'provisional pilot encounter rank and tuning'};
  bosses[f]=[display,boss.hp,boss.atk,boss.xp,boss.gold,boss.material];profiles[display]=p;
 }
 floors.push({floor:f,regionId:loc.regionId,regionName:loc.regionName,milestone,requiredRegular:counts[f-1],enemies:pool.map(i=>({id:normalProfiles[i].id,name:base[i][0],hp:regularHP(f,base[i]),atk:regularATK(f,base[i]),xp:regularXP(f,base[i]),gold:regularGold(f,base[i]),material:base[i][5]})),boss});
}
function declarations(){
 const a=Object.fromEntries(Object.entries(profiles).map(([n,p])=>[n,[p.classes.join(' '),p.weak.join(' '),p.resist.join(' ')]])),magic=Object.entries(profiles).filter(([,p])=>p.magic).map(([n])=>n);
 return 'const MAX_FLOOR=400,mobs='+JSON.stringify(base)+',pools='+JSON.stringify(pools)+',counts='+JSON.stringify(counts)+',bosses='+JSON.stringify(bosses)+',affinities='+JSON.stringify(a)+',realmTwoMagic=new Set('+JSON.stringify(magic)+');\nfunction biome(f){const d=WorldTopology.getFloor(f);return d.biome+" · "+d.regionName}\n'+[pressure,regularHP,regularATK,regularXP,regularGold].map((fn,i)=>'const '+['pressure','regularHP','regularATK','regularXP','regularGold'][i]+'='+fn.toString()+';').join('\n');
}
module.exports={CAP,base,pools,counts,bosses,profiles,normalProfiles,floors,pressure,regularHP,regularATK,regularXP,regularGold,declarations};
