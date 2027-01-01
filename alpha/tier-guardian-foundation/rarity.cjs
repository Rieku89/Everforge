'use strict';
const config=require('./rarity-trial.json');
const get=g=>config.grades.find(r=>r.grade===g)||null;
const existing={cap:[30,60,110,180,280],xp:[1,1.5,2.2,3.2,4.6],attack:[0,10,30,50,85],retention:[.35,.4,.45,.5,.55]};
function value(i,key){
 const grade=i.grade;if(grade<=4)return existing[key][grade];
 if(i.cat!=='weapon'||i.rarityTrial!==true||!get(grade))throw Error('Unsupported rarity trial item');
 if(key==='retention')return config.retention;
 return get(grade)[{cap:'statCap',xp:'xpMultiplier',attack:'attackBonus'}[key]];
}
function valid(i,registry,hybrid){
 if(i?.cat!=='weapon')return false;
 if(i.grade<=4)return i.rarityTrial===undefined&&registry.implementedWeapon(i);
 return i.rarityTrial===true&&Number.isSafeInteger(i.grade)&&!!get(i.grade)&&registry.generationOf(i)===1&&registry.implementedWeapon({...i,grade:4})&&!!i.identity&&
 (hybrid.isTrial(i.family)?hybrid.variants(i.family).some(v=>v.label===i.identity):registry.variants(i.family).some(v=>v.label===i.identity))&&
 Number.isSafeInteger(i.level)&&i.level>=0&&i.level<=get(i.grade).levelCap&&!!i.natural&&typeof i.natural==='object'&&!Array.isArray(i.natural)&&Object.values(i.natural).every(v=>Number.isFinite(v)&&v>=0)&&Object.values(i.stats||{}).every(v=>Number.isFinite(v)&&v>=0)&&[2,3,4].every(g=>Number.isInteger(i.traits?.[g])&&i.traits[g]>=0&&i.traits[g]<=2);
}
module.exports={config,get,value,valid};
