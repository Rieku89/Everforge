'use strict';
const balance=require('./trial-balance.json'),registry=require('./runtime-registry.json');
const own=(o,k)=>Object.hasOwn(o,k);
function isTrial(f){return own(balance.families,f)}
function pair(f){return isTrial(f)?registry.families[f].disciplines:null}
function variants(f){return isTrial(f)?registry.families[f].variants:[]}
function weights(f,identity){if(!isTrial(f))return null;const j=variants(f).findIndex(v=>v.label===identity);return balance.weights[j===0?'firstLean':j===2?'secondLean':'balanced']}
function weight(f,identity,d){const i=pair(f)?.indexOf(d)??-1;return i<0?0:weights(f,identity)[i]}
function matchup(f,identity,classes){const p=pair(f),w=weights(f,identity);if(!p)return null;
 const existing=k=>classes.includes('Smash')||classes.includes('Exorcism')?k==='Smash'&&classes.includes('Smash')||k==='Exorcism'&&classes.includes('Exorcism')?1.2:.85:1;
 return p.reduce((sum,d,i)=>sum+w[i]*existing(d),0)
}
function requirements(f,identity,total){const p=pair(f);if(!p||!variants(f).some(v=>v.label===identity)||!Number.isSafeInteger(total)||total<0)return null;const x=Math.round(total*weights(f,identity)[0]);return {[p[0]]:x,[p[1]]:total-x}}
function trialName(f){return 'Test '+f}
function forms(){return Object.fromEntries(Object.entries(balance.families).map(([f,v])=>[f,{base:v.baseAttack,interval:v.attackIntervalSeconds,branches:variants(f).map(v=>'Test '+f+' — '+v.label),req:variants(f).map(v=>[v.label,12])}]))}
module.exports={balance,isTrial,pair,variants,weights,weight,matchup,requirements,trialName,forms};
