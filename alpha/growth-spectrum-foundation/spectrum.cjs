'use strict';
// Generation is technical metadata, Tier is the UI word. Existing crystal records
// without generation are verified to originate in Tier I schemas only.
function generation(i){return i?.generation===undefined?1:i.generation}
function validGeneration(g){return Number.isSafeInteger(g)&&g>=1&&g<=4}
function ratio(source,target){
 if(!validGeneration(source)||!validGeneration(target))throw Error('Unknown generation');
 // down-transfer allowed at normal yield with recipient caps, provisional
 // interpretation of previously approved higher-tier-to-lower compatibility.
 if(source>=target)return [1,1];
 return [3,5*2**(target-source-1)];
}
const whole=n=>Number.isSafeInteger(n)&&n>=0;
function plan({source,target,sourcePoints,requested,remainingCap,capacity}){
 if(![sourcePoints,requested,remainingCap,capacity].every(whole))throw Error('Invalid transfer quantity');
 const [num,den]=ratio(source,target);
 // Avoid floating rounding and integer overflow. Source points debited only for
 // actual received integers; any sub-point remainder stays in the crystal.
 const max=Number(BigInt(sourcePoints)*BigInt(num)/BigInt(den));
 const received=Math.min(max,requested,remainingCap,capacity);
 const used=Number((BigInt(received)*BigInt(den)+BigInt(num)-1n)/BigInt(num));
 return {received,used,remaining:sourcePoints-used,ratio:num/den};
}
// Inherited awakened/dormant stats, refinement, mastery and legacy ability are
// separate records (not part of ordinary stats). The established 35–55% rarity
// retention and half-natural discount apply only to ordinary base stats.
// No mutation or inferred inherited-stat repair; higher-generation actual
// inventory is disabled until a source-backed acquisition policy exists.
function extraction(i,allowed,retention){
 if(!Number.isFinite(retention)||retention<.35||retention>.55)throw Error('Invalid retention');
 return Object.fromEntries(Object.entries(i.stats||{}).filter(([k,v])=>allowed(k)&&Number.isFinite(v)&&v>=0)
 .map(([k,v])=>[k,Math.floor((v-Math.min(v,i.natural?.[k]||0)/2)*retention)]).filter(([,v])=>v>0));
}
module.exports={generation,validGeneration,ratio,plan,extraction};
