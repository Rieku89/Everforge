/* PHASE 02A DESIGN-ONLY prototype. Pure decisions; not imported by game runtime.
 * All constants provisional, pending user approval and integration tests.
 */
const T=Object.freeze({sampleMs:300000,sampleKills:20,improvement:1.15,reserve:.35,retryHealth:.80,retryMs:300000,retryKills:20,trialMaxMs:600000});
const finite=Number.isFinite;
function qualify(r,epoch,maxFloor){
 return !!r&&Number.isInteger(r.floor)&&r.floor>=1&&r.floor<=maxFloor&&r.epoch===epoch&&finite(r.ms)&&r.ms>=T.sampleMs&&Number.isInteger(r.kills)&&r.kills>=T.sampleKills&&r.defeats===0&&finite(r.rate)&&r.rate>0&&r.safe===true
}
function farmChoice({rows=[],epoch,cleared,ceiling=200,current,dwellMs=0,dwellKills=0}){
 const maxFloor=Math.max(0,Math.min(cleared,ceiling,200));
 if(!maxFloor)return {action:'unavailable',reason:'No cleared floors'};
 const ranked=rows.filter(r=>qualify(r,epoch,maxFloor)).sort((a,b)=>b.rate-a.rate||a.floor-b.floor);
 if(!ranked.length)return {action:'sample',floor:Number.isInteger(current)&&current>=1&&current<=maxFloor?current:Math.max(1,maxFloor-2),reason:'No qualified current-build sample; bounded trial'};
 const best=ranked[0],here=ranked.find(r=>r.floor===current);
 if(!here)return {action:'switch',floor:best.floor,reason:'Known qualified route'};
 if(best.floor===current)return {action:'stay',floor:current,reason:'Best measured route'};
 if(dwellMs<T.sampleMs||dwellKills<T.sampleKills)return {action:'stay',floor:current,reason:'Minimum dwell'};
 if(best.rate<here.rate*T.improvement)return {action:'stay',floor:current,reason:'Improvement below 15%'};
 return {action:'switch',floor:best.floor,reason:'Better qualified rate'};
}
function risk({hp,maxHp,normal,boss=null,remaining=0,needBoss=false}){
 const valid=x=>x&&finite(x.net)&&finite(x.time)&&x.time>0&&typeof x.survive==='boolean';
 if(!finite(hp)||!finite(maxHp)||hp<=0||maxHp<=0||hp>maxHp||!Array.isArray(normal)||(remaining>0&&!normal.length)||!normal.every(valid)||(needBoss&&!valid(boss)))return {farmSafe:false,trialSafe:false,pushSafe:false,reason:'Unknown forecast'};
 const worst=normal.length?Math.min(...normal.map(v=>v.net)):0, mean=normal.length?normal.reduce((a,x)=>a+x.net,0)/normal.length:0;
 const normalSafe=normal.length>0&&normal.every(x=>x.survive);
 const trialSafe=normalSafe&&hp+Math.min(0,worst)>=maxHp*T.reserve;
 const farmSafe=trialSafe&&mean>=0;
 const bossSafe=!needBoss||boss.survive;
 const pushSafe=(remaining===0||normalSafe)&&bossSafe&&hp+Math.min(0,worst)*remaining+Math.min(0,needBoss?boss.net:0)>=maxHp*T.reserve;
 return {farmSafe,trialSafe,pushSafe,worst,mean}
}
function frontierDecision({policy,running,enemy,wait,cleared,floor,count,required,hasBoss,allowBoss,ceiling=200,pushSafe}){
 if(policy!=='adaptive'||!running||enemy||wait>0)return {action:'unchanged'};
 if(floor>ceiling||cleared>=200)return {action:'pause',reason:'Progression limit'};
 if(hasBoss&&count>=required&&!allowBoss)return {action:'pause',reason:'Boss approval required'};
 if(pushSafe)return {action:'continue'};
 if(count>0||cleared===0)return {action:'pause',reason:count>0?'Risk; preserve partial clear':'Risk; no cleared farm route'};
 return {action:'farm',reason:'Unsafe next frontier'};
}
function retryDecision({policy,blocked,cleared,ceiling=200,hp,maxHp,farmMs,farmKills,forecastSafe,powerImproved,failedRetries=0,allowBoss=true,bossPending=false}){
 if(policy!=='adaptive'||!blocked||cleared>=Math.min(200,ceiling))return {action:'stay'};
 if(failedRetries>=1)return {action:'manual',reason:'Automatic retry already used'};
 if(bossPending&&!allowBoss)return {action:'stay',reason:'Boss approval required'};
 if(!finite(hp)||!finite(maxHp)||maxHp<=0||hp<maxHp*T.retryHealth||farmMs<T.retryMs||farmKills<T.retryKills||!forecastSafe||!powerImproved)return {action:'stay',reason:'Recovery, cooldown or improvement pending'};
 return {action:'retry',floor:cleared+1}
}
function trialDecision({enemy,wait,hp,maxHp,defeats,ms,kills,qualified,lowerEligible,forecastSafe}){
 if(enemy||wait>0)return {action:'unchanged'};
 if(defeats>0||hp<maxHp*T.reserve||!forecastSafe)return lowerEligible?{action:'retreat'}:{action:'pause'};
 if(qualified)return {action:'promote'};
 // Do not remain in an unqualified trial indefinitely; a kill floor is a qualification minimum, not a cap.
 if(ms>=T.trialMaxMs)return {action:'review'};
 return {action:'continue'}
}
function nominateTrial({history=[],tried=[],cleared,ceiling=200,current,currentRate=0,currentQualified=false,trialInProgress=false}){
 if(!currentQualified||trialInProgress)return null;
 const maxFloor=Math.min(cleared,ceiling,200);
 // Pooled historical data nominates an experiment only. It must not qualify a route for automatic sustained use.
 const eligible=history.filter(r=>Number.isInteger(r.floor)&&r.floor>=1&&r.floor<=maxFloor&&r.floor!==current&&!tried.includes(r.floor)&&r.trialSafe===true&&r.defeats===0&&r.ms>=T.sampleMs&&r.kills>=T.sampleKills&&finite(r.rate)&&r.rate>0&&(currentRate<=0||r.rate>=currentRate*T.improvement));
 return eligible.sort((a,b)=>b.rate-a.rate||a.floor-b.floor)[0]?.floor??null
}
module.exports={T,qualify,farmChoice,risk,frontierDecision,retryDecision,trialDecision,nominateTrial};
