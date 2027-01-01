'use strict';
const assert=require('node:assert/strict'),{context,seed}=require('./harness.cjs');
const roles={none:[],light:['EF-ARM-L-T1-01-HEAD','EF-ARM-L-T1-02-HANDS','EF-ARM-L-T1-01-FEET'],medium:['EF-ARM-M-T1-02-HEAD','EF-ARM-M-T1-03-HANDS','EF-ARM-M-T1-02-FEET'],heavy:['EF-ARM-H-T1-01-HEAD','EF-ARM-H-T1-01-HANDS','EF-ARM-H-T1-01-FEET']};
for(const [role,ids] of Object.entries(roles)){
 const c=context();seed(c,71);c.ev(`choose('Sword');s.gold=10000;s.materials={Leather:100,Plating:100,Fabric:100,Fiber:100};s.pilotWorld.clearedThrough={'r01-b01':35};s.pilotWorld.position={floor:35,mode:'farm'};syncPosition();Object.assign(s.items[0],{name:'Greater Fangblade',grade:2,level:15,identity:'Beast',traits:{2:2},stats:{Attack:110,Beast:90},natural:{Attack:40}});for(const i of s.items.slice(1))Object.assign(i,{grade:1,level:10,identity:'Medium',stats:{Defense:20,Ward:20,Vitality:25,Endurance:15}});s.hp=vit();save();`);
 for(const id of ids){assert(c.ev(`acquirePilot('${id}')`));assert(c.ev('equipPilot(s.selected)'));c.ev('s.items[s.selected].level=10;save()')}
 const initial=c.ev('JSON.stringify({physical:defense(false),ward:defense(true),offlineMinutes:capSeconds()/60,interval:attackInterval(weapons()[0]),hpCap:vit()})');
 c.ev('s.running=true;for(let i=0;i<9000&&s.running;i++)tick(.2);s.running=false;save()');
 const s=c.snapshot();assert(!c.ev('storageBlocked'));console.log(JSON.stringify({role,fixture:'staged F35 grade 2 weapon and grade 1 armor; pilot +10, not naturally earned',initial:JSON.parse(initial),seconds:s.time,kills:s.kills,defeats:Object.values(s.efficiency.floors).reduce((n,r)=>n+(r.defeats||0),0),floor:s.floor,gold:s.gold,remainingHP:s.hp}))
}
