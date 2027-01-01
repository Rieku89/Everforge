'use strict';
const Old=require('../realm-one-expansion/encounters.cjs'),S=require('./bestiary-source.json'),{getFloor,getMilestone}=require('../world/world.cjs');
const CAP=1000,base=Old.base.map(x=>[...x]),pools=Old.pools.map(x=>[...x]),counts=[...Old.counts],bosses={...Old.bosses},profiles={...Old.profiles},floors=[...Old.floors],normalProfiles=[...Old.normalProfiles];
const pressure=f=>f<=20?f-1:f<=200?19+(f-20)/4:f<=400?64+(f-200)/8:f<=800?89+(f-400)/25:105+(f-800)/30;
const regularHP=(f,m)=>Math.round(m[1]*1.065**pressure(f));
const regularATK=(f,m)=>m[2]*1.045**pressure(f);
const regularXP=(f,m)=>Math.round(m[3]*1.02**Math.max(0,pressure(f)-19));
const regularGold=(f,m)=>Math.round(m[4]*1.02**Math.max(0,pressure(f)-19));
const ranks={'miniboss':[3.3,1.2,3,3,'Miniboss'],'elite':[4.2,1.35,4,4,'Elite'],'major-boss':[5.5,1.5,6,6,'Major boss'],'biome-guardian':[6.5,1.65,8,8,'Biome guardian'],'realm-guardian':[8,1.8,10,10,'Realm guardian']};
// Normalize the original later-biome archetypes to the preceding expanded biome.
// Legacy tables are unchanged. Applying the old larger raw base AND expanded
// pressure would count much of the old difficulty growth twice.
const specs=[
 {biome:'Hollow Citadel',first:801,last:1000,slug:'citadel',firstCount:84,
  legacy:{'Citadel Stalker':[3900,110,280,145],'Obsidian Knight':[5200,120,320,170],'Hollow Toll':[3500,135,310,160]},
  anchor:[150,13,60,36],
  drafts:{'Gargoyle':'Obsidian Knight','Court Peacock':'Citadel Stalker','Soulbound Marionette':'Hollow Toll','Crypt Gecko':'Citadel Stalker','Iron Portcullis':'Obsidian Knight','Royal Chimera':'Citadel Stalker','Veiled Aristocrat':'Hollow Toll','Sarcophagus Mimic':'Obsidian Knight'},
  bands:[[0,1,3,4],[0,3,4,6],[0,2,4,5,6],[1,3,5,6],[0,1,2,5,6,7],[1,5,7,8],[1,5,7,8,9],[2,5,8,9,10],[1,2,7,9,10],[1,2,8,9,10]],
  species:['Citadel Stalker','Gargoyle','Court Peacock','Obsidian Knight','Soulbound Marionette','Crypt Gecko','Iron Portcullis','Gargoyle','Hollow Toll','Obsidian Warden','Iron Portcullis','Royal Chimera','Veiled Aristocrat','Sarcophagus Mimic','Royal Chimera','Soulbound Marionette','Veiled Aristocrat','Hollow Toll','Sarcophagus Mimic','Hollow Monarch']}
];
for(const b of specs){
 const entries=S.entries.filter(e=>e.biome===b.biome),normal=entries.filter(e=>e.kind==='normal'),special=Object.fromEntries(entries.filter(e=>e.kind!=='normal').map(e=>[e.name,e])),indices=[];
 const maxima=b.anchor.map((_,i)=>Math.max(...Object.values(b.legacy).map(a=>a[i])));
 const normalized=Object.fromEntries(Object.entries(b.legacy).map(([n,a])=>[n,a.map((v,i)=>i===1?Math.round(v/maxima[i]*b.anchor[i]*10)/10:Math.round(v/maxima[i]*b.anchor[i]))]));
 for(const e of normal){
  const origin=b.drafts[e.name]||e.name,stats=normalized[origin];
  if(!stats||profiles[e.name])throw Error('Missing template or duplicate name: '+e.name);
  indices.push(base.length);base.push([e.name,...stats,e.material]);
  const p={id:e.id,name:e.name,classes:e.classes,weak:e.weak,resist:e.resist,magic:e.magic,material:e.material,source:e.mechanicalFieldSource+'; normalized provisional template '+origin};
  normalProfiles.push(p);profiles[e.name]=p;
 }
 for(let f=b.first;f<=b.last;f++){
  const pool=b.bands[Math.floor((f-b.first)/20)].map(i=>indices[i]);pools.push(pool);counts.push(b.firstCount+2*Math.floor((f-b.first)/40));
  const loc=getFloor(f),milestone=getMilestone(f);let boss=null;
  if(milestone!=='regular'){
   const n=b.species[Math.floor((f-b.first)/10)],p=profiles[n]||special[n],r=ranks[milestone],display=special[n]?n:n+' · '+r[4],enemies=pool.map(i=>base[i]),max=fn=>Math.max(...enemies.map(x=>fn(f,x)));
   if(!p||!r)throw Error('Missing milestone '+f+' '+n);
   boss={id:b.slug+'-floor-'+f+'-'+milestone,baseEnemyId:p.id,name:display,classification:milestone,hp:Math.round(max(regularHP)*r[0]),atk:Math.round(max(regularATK)*r[1]),xp:Math.round(max(regularXP)*r[2]),gold:Math.round(max(regularGold)*r[3]),material:p.material,classes:p.classes,weak:p.weak,resist:p.resist,magic:p.magic,source:'provisional pilot encounter rank and tuning'};
   bosses[f]=[display,boss.hp,boss.atk,boss.xp,boss.gold,boss.material];profiles[display]=p;
  }
  floors.push({floor:f,regionId:loc.regionId,regionName:loc.regionName,milestone,requiredRegular:counts[f-1],enemies:pool.map(i=>({id:normalProfiles[i].id,name:base[i][0],hp:regularHP(f,base[i]),atk:regularATK(f,base[i]),xp:regularXP(f,base[i]),gold:regularGold(f,base[i]),material:base[i][5]})),boss});
 }
}
function declarations(){
 const a=Object.fromEntries(Object.entries(profiles).map(([n,p])=>[n,[p.classes.join(' '),p.weak.join(' '),p.resist.join(' ')]])),magic=Object.entries(profiles).filter(([,p])=>p.magic).map(([n])=>n);
 return 'const MAX_FLOOR='+CAP+',mobs='+JSON.stringify(base)+',pools='+JSON.stringify(pools)+',counts='+JSON.stringify(counts)+',bosses='+JSON.stringify(bosses)+',affinities='+JSON.stringify(a)+',realmTwoMagic=new Set('+JSON.stringify(magic)+');\nfunction biome(f){const d=WorldTopology.getFloor(f);return d.biome+" · "+d.regionName}\n'+[pressure,regularHP,regularATK,regularXP,regularGold].map((fn,i)=>'const '+['pressure','regularHP','regularATK','regularXP','regularGold'][i]+'='+fn.toString()+';').join('\n');
}
module.exports={CAP,base,pools,counts,bosses,profiles,normalProfiles,floors,pressure,regularHP,regularATK,regularXP,regularGold,declarations,specs};
