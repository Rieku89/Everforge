'use strict';
const keys=Object.freeze(['Attack','Flame','Lightning','Chill','Beast','Smash','Cyclone','Exorcism']);
const whole=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const record=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
function stats(o){
 if(!record(o)||Object.entries(o).some(([k,v])=>!keys.includes(k)||!whole(v)))throw Error('Invalid weapon attribute record');
 return o;
}
function floorRatio(v,num,den){
 if(!whole(v)||!whole(num)||!whole(den,1)||num>den)throw Error('Invalid ratio');
 return Number(BigInt(v)*BigInt(num)/BigInt(den));
}
function safeAdd(a,b){if(!whole(a)||!whole(b)||a>Number.MAX_SAFE_INTEGER-b)throw Error('Attribute overflow');return a+b}
function validatePolicy(p){
 if(p?.mode!=='synthetic-fixture-only'||p.schema!==1||p.ordinaryTransferPercent!==65||p.ancestralTransferPercent!==40||p.donorConsumed!==true||p.direction!=='any-strictly-lower-generation'||p.crossFamily!==true||
 !Array.isArray(p.levelCaps)||p.levelCaps.length!==9||!p.levelCaps.every(v=>whole(v,1,1000))||
 !Array.isArray(p.awakeningBasisPoints)||p.awakeningBasisPoints.length!==9||
 !p.awakeningBasisPoints.every((a,j)=>Array.isArray(a)&&a.length===2&&whole(a[0],0,10000)&&whole(a[1],a[0],10000)&&(j===0||a[0]>=p.awakeningBasisPoints[j-1][1]))||
 p.awakeningBasisPoints[8][1]!==10000||
 !Array.isArray(p.legacyPotencyUnitsByDonorGrade)||p.legacyPotencyUnitsByDonorGrade.length!==9||!p.legacyPotencyUnitsByDonorGrade.every((v,j)=>whole(v,1,1000000)&&(j===0||v>=p.legacyPotencyUnitsByDonorGrade[j-1])))throw Error('Explicit validated fixture policy required');
 return p;
}
function budget(donor,p){
 validatePolicy(p);
 const own=stats(donor.stats),ancestral=stats(donor.inheritance?.total||{});
 const ordinary={},inherited={},total={};
 for(const k of keys){
  const a=floorRatio(own[k]||0,p.ordinaryTransferPercent,100),b=floorRatio(ancestral[k]||0,p.ancestralTransferPercent,100);
  if(a)ordinary[k]=a;if(b)inherited[k]=b;if(a||b)total[k]=safeAdd(a,b)
 }
 return {ordinary,ancestral:inherited,total};
}
function allowance(grade,level,p){
 validatePolicy(p);
 if(!whole(grade,0,8)||!whole(level,0,p.levelCaps[grade]))throw Error('Invalid fixture level or rarity');
 const [lo,hi]=p.awakeningBasisPoints[grade];
 return lo+Math.floor((hi-lo)*level/p.levelCaps[grade]);
}
function partition(total,grade,level,p){
 const a=allowance(grade,level,p),awakened={},dormant={};
 for(const [k,n] of Object.entries(stats(total))){
  const v=floorRatio(n,a,10000),remaining=n-v;if(v)awakened[k]=v;if(remaining)dormant[k]=remaining;
 }
 return {allowanceBasisPoints:a,awakened,dormant};
}
function view(i,p){
 const total=stats(i.inheritance?.total||{}),x=partition(total,i.grade,i.level,p);
 return {ordinary:{...stats(i.stats)},natural:{...(i.natural||{})},total:{...total},...x};
}
module.exports={keys,whole,record,stats,floorRatio,safeAdd,validatePolicy,budget,allowance,partition,view};
