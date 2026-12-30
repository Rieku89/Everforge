/* Provisional pure decision tests. Not an implemented gameplay release test. */
const {qualify,farmChoice,risk,frontierDecision,retryDecision,trialDecision,nominateTrial}=require('./policy_reference.cjs');
let passed=0,failed=0;function check(n,v){console.log((v?'PASS ':'FAIL ')+n);v?passed++:failed++}
let row={floor:5,epoch:3,ms:300000,kills:20,defeats:0,rate:100,safe:true};
check('Exact qualification boundary',qualify(row,3,10));
for(const [label,override] of [['short time',{ms:299999}],['few kills',{kills:19}],['defeat',{defeats:1}],['old epoch',{epoch:2}],['zero rate',{rate:0}],['unknown forecast',{safe:false}],['above ceiling',{floor:11}],['invalid floor',{floor:0}],['NaN rate',{rate:NaN}]]){
 check('Reject '+label,!qualify({...row,...override},3,10))
}
let f={epoch:3,cleared:10,current:5,dwellMs:300000,dwellKills:20};
check('Uncleared account cannot auto-farm',farmChoice({...f,cleared:0}).action==='unavailable');
check('No samples: use valid selected floor',farmChoice({...f,rows:[]}).floor===5);
check('No samples: fallback respects ceiling',farmChoice({...f,ceiling:3,rows:[]}).floor===1);
check('No samples: does not invent rate',farmChoice({...f,rows:[]}).action==='sample');
check('15% hysteresis prevents 14% switch',farmChoice({...f,rows:[row,{...row,floor:6,rate:114}]}).action==='stay');
check('Switch with sufficient improvement',farmChoice({...f,rows:[row,{...row,floor:6,rate:116}]}).floor===6);
check('Dwell blocks premature switch',farmChoice({...f,dwellMs:1000,rows:[row,{...row,floor:6,rate:200}]}).action==='stay');
check('Kill dwell blocks premature switch',farmChoice({...f,dwellKills:19,rows:[row,{...row,floor:6,rate:200}]}).action==='stay');
check('Stable tie prefers current floor',farmChoice({...f,rows:[row,{...row,floor:4}]}).floor===5);
check('Never choose inaccessible high rate',farmChoice({...f,rows:[row,{...row,floor:11,rate:500}]}).floor===5);
check('Stable route can replace unqualified current',farmChoice({...f,current:7,rows:[row]}).floor===5);
let good={net:4,time:5,survive:true},bad={net:-2,time:5,survive:true},fatal={net:-100,time:5,survive:false};
let p={hp:100,maxHp:100,normal:[good],remaining:8};
check('Sustainable farm eligible',risk(p).farmSafe);
check('Negative mean not stable but allows bounded trial',!risk({...p,normal:[bad]}).farmSafe&&risk({...p,normal:[bad]}).trialSafe);
check('Lethal enemy blocks trial',!risk({...p,normal:[fatal]}).trialSafe);
check('Unknown forecast blocks auto',!risk({...p,normal:[{...good,net:NaN}]}).pushSafe);
check('Unsafe boss blocks',!risk({...p,boss:fatal,needBoss:true}).pushSafe);
check('No boss forecast if boss excluded',risk({...p,boss:fatal,needBoss:false}).pushSafe);
check('Boss-only check reserves HP',!risk({...p,normal:[],remaining:0,boss:{...good,net:-70},needBoss:true}).pushSafe);
let q={policy:'adaptive',running:true,enemy:null,wait:0,cleared:4,floor:5,count:0,required:8,hasBoss:false,allowBoss:true,pushSafe:true};
check('Legacy Off unchanged',frontierDecision({...q,policy:'off',pushSafe:false}).action==='unchanged');
check('No transition mid encounter',frontierDecision({...q,enemy:{},pushSafe:false}).action==='unchanged');
check('No acceleration of wait',frontierDecision({...q,wait:2,pushSafe:false}).action==='unchanged');
check('Safe frontier continues',frontierDecision(q).action==='continue');
check('Unsafe untouched frontier farms',frontierDecision({...q,pushSafe:false}).action==='farm');
check('Unsafe partial progress preserved by pause',frontierDecision({...q,pushSafe:false,count:3}).action==='pause');
check('No cleared floor means pause not invented floor',frontierDecision({...q,cleared:0,floor:1,pushSafe:false}).action==='pause');
check('Boss disallowed pauses at boss boundary',frontierDecision({...q,hasBoss:true,count:8,allowBoss:false}).action==='pause');
check('Regular enemies allowed prior to boss boundary',frontierDecision({...q,hasBoss:true,count:7,allowBoss:false}).action==='continue');
check('Respect maximum floor',frontierDecision({...q,ceiling:4}).action==='pause');
let r={policy:'adaptive',blocked:true,cleared:4,hp:100,maxHp:100,farmMs:300000,farmKills:20,forecastSafe:true,powerImproved:true,failedRetries:0};
check('Retry exact threshold allowed',retryDecision(r).floor===5);
check('No automatic progression in farm-only mode',retryDecision({...r,policy:'farm'}).action==='stay');
for(const [n,o] of [['low HP',{hp:79}],['short cooldown',{farmMs:299999}],['few kills',{farmKills:19}],['unsafe forecast',{forecastSafe:false}],['no power improvement',{powerImproved:false}],['boss disabled',{bossPending:true,allowBoss:false}],['floor ceiling',{ceiling:4}]]){
 check('Retry blocks '+n,retryDecision({...r,...o}).action==='stay')
}
check('Failed retry budget requires manual decision',retryDecision({...r,failedRetries:1}).action==='manual');
let t={enemy:null,wait:0,hp:100,maxHp:100,defeats:0,ms:0,kills:0,qualified:false,lowerEligible:false,forecastSafe:true};
check('Trial runs',trialDecision(t).action==='continue');
check('Trial cannot interrupt encounter',trialDecision({...t,enemy:{},hp:10}).action==='unchanged');
check('Trial at low HP pauses without lower floor',trialDecision({...t,hp:20}).action==='pause');
check('Trial at low HP retreats when lower route eligible',trialDecision({...t,hp:20,lowerEligible:true}).action==='retreat');
check('Trial defeat stops unqualified route',trialDecision({...t,defeats:1}).action==='pause');
check('Qualified trial promotes',trialDecision({...t,qualified:true,ms:300000,kills:20}).action==='promote');
check('Fast trial can accumulate enough time',trialDecision({...t,ms:10000,kills:20}).action==='continue');
check('Slow trial can accumulate enough kills',trialDecision({...t,ms:300000,kills:4}).action==='continue');
check('Trial capped by ten-minute elapsed time',trialDecision({...t,ms:600000,kills:4}).action==='review');
let n={history:[{...row,floor:6,trialSafe:true,rate:200},{...row,floor:7,trialSafe:false,rate:999}],tried:[],cleared:10,current:5,currentRate:100,currentQualified:true};
check('Historical sample nominates safe trial only',nominateTrial(n)===6);
check('No trial while another is active',nominateTrial({...n,trialInProgress:true})===null);
check('No trial before current route qualified',nominateTrial({...n,currentQualified:false})===null);
check('Do not repeat rejected trial in same epoch',nominateTrial({...n,tried:[6]})===null);
check('Do not nominate inaccessible target',nominateTrial({...n,ceiling:5})===null);
console.log('Summary: '+passed+' passed, '+failed+' failed.');process.exitCode=failed?1:0;
