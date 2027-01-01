'use strict';
// A2 provisional numeric content. All combat, equipment and drop mechanics remain baseline.
const source=require('./bestiary-source.json');
const {getFloor,getMilestone}=require('../world/world.cjs');
const CAP=200;
const normalSource=source.baseline.filter(x=>x.kind==='normal');
const base=[
 ['Slime',40,4,8,4,'Frost'],['Rat',35,5,10,5,'Ore'],['Spider',45,5,12,6,'Wind'],
 ['Wolf',55,7,18,10,'Fang'],['Goblin',60,6,15,8,'Ore'],['Crawler',80,5,22,12,'Stone'],
 ['Spirit',45,8,24,14,'Dust'],['Treant',95,8,28,16,'Ember']
];
const normalProfiles=normalSource.map((x,i)=>{
 if(x.name!==base[i][0]||x.material!==base[i][5])throw Error('Legacy roster mismatch');
 return {id:x.id,name:x.name,classes:x.classes,weak:x.weak,resist:x.resist,magic:x.magic,material:x.material,source:'v0.4.3'};
});
// Recovered proposals use exact numeric archetype templates, not claims of approved stats.
const templates={57:'Crawler',58:'Spirit',59:'Wolf'};
for(const e of source.provisional){
 const template=base.find(x=>x[0]===templates[e.id]);
 if(!template)throw Error('Unknown proposed creature');
 base.push([e.name,...template.slice(1,5),e.drop]);
 normalProfiles.push({id:'proposed.enemy.'+e.id,name:e.name,classes:e.affinity.split(' / '),
 weak:e.weak==='None'?[]:[e.weak],resist:e.resist==='None'?[]:[e.resist],magic:e.attack==='Magic',material:e.drop,
 source:'recovered proposal; numerical template '+templates[e.id]});
}
const oldPools=[[0],[0,1],[1,0],[1,2],[2,0],[2,3],[3,1],[4,2],[4,3],[4,3],[5,4],[6,5],[3,6],[4,5],[6,5],[7,4],[7,6],[7,5],[7,6,5],[7,6,5]];
const oldCounts=[8,10,10,12,12,14,14,16,16,16,18,18,20,20,22,22,24,24,26,26];
const bands=[
 [21,40,[3,4,5,8]],[41,60,[4,5,8,9]],[61,80,[3,6,8,9]],[81,100,[4,6,7,9]],
 [101,120,[6,7,9,10]],[121,140,[5,7,9,10]],[141,160,[5,7,8,10]],
 [161,180,[6,7,8,9,10]],[181,200,[7,8,9,10]]
];
// Preserve first 20 legacy regular scaling and taper new floor-number growth to avoid 10x exponential escalation.
const pressure=f=>f<=20?f-1:19+(f-20)/4;
const regularHP=(f,m)=>Math.round(m[1]*1.065**pressure(f));
const regularATK=(f,m)=>m[2]*1.045**pressure(f);
const regularXP=(f,m)=>Math.round(m[3]*1.02**Math.max(0,pressure(f)-19));
const regularGold=(f,m)=>Math.round(m[4]*1.02**Math.max(0,pressure(f)-19));
const bossSpecies={10:'Wolf',20:'Treant',30:'Mossback Scarab',40:'Crawler',50:'Gravecap',60:'Goblin',70:'Wolf',80:'Mossback Scarab',90:'Treant',100:'Thornback Behemoth',110:'Hollow Stag',120:'Spirit',130:'Gravecap',140:'Crawler',150:'Hollow Stag',160:'Mossback Scarab',170:'Treant',180:'Gravecap',190:'Hollow Stag',200:'Heartwood Guardian'};
const ranks={'miniboss':[3.3,1.2,3,3,'Miniboss'],'elite':[4.2,1.35,4,4,'Elite'],'major-boss':[5.5,1.5,6,6,'Major boss'],'biome-guardian':[6.5,1.65,8,8,'Biome guardian']};
const specialSource=source.baseline.filter(x=>x.kind!=='normal');
const pools=[],counts=[],bosses={},profiles=Object.fromEntries(normalProfiles.map(x=>[x.name,x])),floors=[];
for(let f=1;f<=CAP;f++){
 const pool=f<=20?oldPools[f-1]:bands.find(([lo,hi])=>f>=lo&&f<=hi)[2];
 pools.push([...pool]);counts.push(f<=20?oldCounts[f-1]:26+2*Math.floor((f-20)/20));
 const loc=getFloor(f),milestone=getMilestone(f);
 let boss=null;
 if(milestone!=='regular'){
  const species=bossSpecies[f],r=ranks[milestone];
  const np=profiles[species],sp=specialSource.find(x=>x.name===species);
  if(!np&&!sp)throw Error('Missing boss species '+species);
  const profile=np||{id:sp.id,name:sp.name,classes:sp.classes,weak:sp.weak,resist:sp.resist,magic:sp.magic,material:sp.material,source:'v0.4.3'};
  const display=sp?species:species+' · '+r[4];
  const enemies=pool.map(i=>base[i]),max=fn=>Math.max(...enemies.map(m=>fn(f,m)));
  boss={id:'verdant-floor-'+String(f).padStart(3,'0')+'-'+milestone,baseEnemyId:profile.id,name:display,classification:milestone,
   hp:Math.round(max(regularHP)*r[0]),atk:Math.round(max(regularATK)*r[1]),xp:Math.round(max(regularXP)*r[2]),gold:Math.round(max(regularGold)*r[3]),material:profile.material,
   classes:profile.classes,weak:profile.weak,resist:profile.resist,magic:profile.magic,source:'provisional pilot encounter rank and tuning'};
  bosses[f]=[display,boss.hp,boss.atk,boss.xp,boss.gold,boss.material];profiles[display]=profile;
 }
 floors.push({floor:f,regionId:loc.regionId,regionName:loc.regionName,milestone,requiredRegular:counts[f-1],
   enemies:pool.map(i=>({id:normalProfiles[i].id,name:base[i][0],hp:regularHP(f,base[i]),atk:regularATK(f,base[i]),xp:regularXP(f,base[i]),gold:regularGold(f,base[i]),material:base[i][5]})),boss});
}
function declarations(){
 const affinities=Object.fromEntries(Object.entries(profiles).map(([n,p])=>[n,[p.classes.join(' '),p.weak.join(' '),p.resist.join(' ')]]));
 const magic=Object.entries(profiles).filter(([,p])=>p.magic).map(([n])=>n);
 return 'const MAX_FLOOR=200;const mobs='+JSON.stringify(base)+';const pools='+JSON.stringify(pools)+';const counts='+JSON.stringify(counts)+';const bosses='+JSON.stringify(bosses)+';const affinities='+JSON.stringify(affinities)+';const realmTwoMagic=new Set('+JSON.stringify(magic)+');\n'+
 'function biome(f){return "Verdant Hollow · "+EverforgePilotWorld.topology.getFloor(f).regionName}\n'+
 [pressure,regularHP,regularATK,regularXP,regularGold].map((fn,i)=>i===0?'const pressure='+fn.toString()+';':'const '+['','regularHP','regularATK','regularXP','regularGold'][i]+'='+fn.toString()+';').join('\n')+'\n';
}
module.exports={CAP,base,normalProfiles,floors,pools,counts,bosses,profiles,pressure,regularHP,regularATK,regularXP,regularGold,declarations};
