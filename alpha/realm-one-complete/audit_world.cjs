'use strict';
const assert=require('node:assert/strict'),E=require('./encounters.cjs'),W=require('../world/world.cjs'),P=require('../world/progression.cjs');
// Data and pure progression audit, distinct from runtime combat stress.
let rows=[],ids=new Set,all=0,bosses=0,regular=0;
for(const b of W.biomes.slice(0,5)){
 const r=E.floors.slice(b.first-1,b.last),normal=new Set(r.flatMap(x=>x.enemies.map(e=>e.id))),ranks={};
 for(const f of r){ranks[f.milestone]=(ranks[f.milestone]||0)+1;for(const e of f.enemies){assert(E.profiles[e.name]);assert(e.hp>0&&e.atk>0&&e.xp>0&&e.gold>0);ids.add(e.id)}}
 const sum=r.reduce((n,f)=>n+f.requiredRegular,0),special=r.filter(f=>f.boss).length;
 const max=(f,k)=>Math.max(...f.enemies.map(e=>e[k]));
 const data={biome:b.name,first:b.first,last:b.last,normalSpecies:normal.size,regularKillsWithoutLantern:sum,milestoneKills:special,minimumKillsWithoutLantern:sum+special,firstFloorMaxHP:max(r[0],'hp'),lastFloorMaxHP:max(r.at(-1),'hp'),firstFloorMaxATK:max(r[0],'atk'),lastFloorMaxATK:max(r.at(-1),'atk'),guardian:r.at(-1).boss.name,guardianHP:r.at(-1).boss.hp,guardianATK:r.at(-1).boss.atk,ranks};
 rows.push(data);regular+=sum;bosses+=special;all+=sum+special;
}
// Every first-clear ID is stable and every replay is a no-op; actual combat
// is verified independently. Check every possible completed prefix and farmability.
let s=P.createWorld(),seen=new Set,checks=0;for(let f=1;f<=1000;f++){
 const milestone=W.getMilestone(f),event={floor:f,milestone};
 const q=P.clearFloor(s,event,1000);assert(q.firstClear&&!seen.has(q.firstClear.id));seen.add(q.firstClear.id);s=q.state;assert(P.clearFloor(s,event,1000).alreadyCleared);
 assert.equal(P.travel(s,f,'farm',1000).position.floor,f);
 if(f<1000){assert.equal(s.position.floor,f+1);assert.throws(()=>P.travel(s,f+1,'farm',1000))}
 checks++
}
assert.equal(s.position.floor,1000);assert.equal(s.position.mode,'farm');assert(Object.values(s.clearedThrough).every(n=>n===200));assert(!P.portals(s,1000)[5].canTravel);assert.throws(()=>P.enterBiome(s,'r02-b01',1000));assert.equal(ids.size,50);assert.equal(bosses,100);
console.log(JSON.stringify({provisional:true,rows,totals:{normalSpecies:ids.size,regularKillsWithoutLantern:regular,milestoneKills:bosses,minimumKillsWithoutLantern:all,firstClearReplayFarmChecks:checks}},null,2));
