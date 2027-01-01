'use strict';
// Opt-in trial. Existing default weapons continue exactly +1 natural Attack/level.
const Trial=require('../equipment-foundation/trial.cjs');
const main={Sword:'Beast',Hammer:'Smash',Bracelet:'Exorcism'};
const focuses=['standard','balanced','attack','discipline'];
function validFocus(x){return focuses.includes(x)}
function validState(x){return !!x&&typeof x==='object'&&validFocus(x.focus)&&Number.isSafeInteger(x.step)&&x.step>=0&&x.step<80}
function counts(i,focus){
 if(!validFocus(focus)||!(i.family in main||Trial.isTrial(i.family)))throw Error('Invalid family or focus');
 if(focus==='standard')return {Attack:80};
 const attack={balanced:40,attack:60,discipline:20}[focus],left=80-attack;
 if(Trial.isTrial(i.family)){
  const pair=Trial.pair(i.family),w=Trial.weights(i.family,i.identity);
  const a=Math.round(left*w[0]);return {Attack:attack,[pair[0]]:a,[pair[1]]:left-a}
 }
 // Common's family preference; after evolution the permanent identity determines discipline.
 const id=['Smash','Beast','Exorcism'].includes(i.identity)?i.identity:main[i.family];
 // Preserve a family-specific component even when an original family picks another identity.
 const innate=Math.floor(left/4),o={Attack:attack,[main[i.family]]:innate};
 o[id]=(o[id]||0)+left-innate;return o;
}
function sequence(i,focus){
 const budget=counts(i,focus),keys=Object.keys(budget),acc=Object.fromEntries(keys.map(k=>[k,0])),out=[];
 for(let j=0;j<80;j++){
  for(const k of keys)acc[k]+=budget[k];
  const best=keys.reduce((a,k)=>acc[k]>acc[a]?k:a,keys[0]);acc[best]-=80;out.push(best);
 }
 return out;
}
// No backfill, no saved-stat rewrite, no reroll of an old cursor when changing focus.
function plan(i,cap){
 if(!i.growthTrial||i.growthTrial.focus==='standard')return {key:(i.stats.Attack||0)<cap?'Attack':null,next:i.growthTrial?.step??0};
 if(!validState(i.growthTrial))throw Error('Invalid trial growth state');
 const seq=sequence(i,i.growthTrial.focus),step=i.growthTrial.step;
 // If chosen stat is capped, redirect to next eligible profile stat, never outside profile.
 // Cursor advances by exactly one even when all are capped; no banked points.
 let key=null;for(let j=0;j<80;j++){const k=seq[(step+j)%80];if((i.stats[k]||0)<cap){key=k;break}}
 return {key,next:(step+1)%80};
}
module.exports={focuses,validState,validFocus,counts,sequence,plan};
