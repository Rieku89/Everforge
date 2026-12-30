/* Integrated adaptive/nomination tests against actual 02C engine, synthetic storage/time/DOM. */
const fs=require('node:fs'),vm=require('node:vm'),util=require('node:util');
const path=process.argv[2],START=1700000000000;
function ctx({disk=new Map(),now=START,launch=false,seed=71}={}){
 const src=fs.readFileSync(path,'utf8').split('<script>')[1].split('</script>')[0],offset=src.lastIndexOf('render();catchup(away);save();');let fail=false,writes=0,time=now;
 class Clock extends Date{static now(){return time}constructor(...args){super(...(args.length?args:[time]))}}
 const c=vm.createContext({console,Date:Clock,Blob,URL,localStorage:{getItem:k=>disk.get(k)??null,setItem(k,v){if(fail&&k==='everforge01')throw Error('injected');disk.set(k,v);writes++}},confirm:()=>true,alert(){},setInterval(){},setTimeout(){},window:{addEventListener(){}},document:{hidden:false,addEventListener(){},getElementById(){return null}}});
 const ev=x=>vm.runInContext(x,c);ev(src.slice(0,offset));ev('render=()=>{};let seed='+seed+';Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}');if(launch)ev(src.slice(offset));
 return {ev,disk,fail(v){fail=v},writes:()=>writes,sim(n){ev('for(let j=0;j<'+n+';j++)tick(.2)')}};
}
let pass=0,fail=0;function check(n,ok){console.log((ok?'PASS ':'FAIL ')+n);ok?pass++:fail++}
function state(c){let s=JSON.parse(c.ev('JSON.stringify(s)'));delete s.savedAt;return s}
function strong(c,cleared=0){c.ev(`s=fresh('Sword');s.chosen=true;s.cleared=${cleared};s.prestige.lifetime=${cleared};s.floor=${cleared+1};s.mode='push';s.gold=1000;s.items[0].stats={Attack:30,Smash:20,Beast:20,Exorcism:20};for(let i of s.items.slice(1))i.stats={Vitality:30,Defense:30,Ward:30};s.hp=vit();save()`)}
function begin(c,cleared=4){strong(c,cleared);c.ev('setAutomationPolicy("adaptive");startAdaptive()')}
function train(c,f=4){c.ev(`blockFrontier(${f+1},"Blocked");s.mode="farm";s.floor=1;s.enemy=null;s.wait=0;s.running=true;autoRoute(1,"Training");s.automation.frontier.ms=300000;s.automation.frontier.kills=20;s.hp=vit();s.items[0].level++`)}
function sample(c,f,g,extra=''){c.ev(`s.automation.rows[${f}]={...emptyEff(),ms:300000,kills:30,gold:${g},last:${f},${extra}}`)}
function hist(c,f,g,extra=''){c.ev(`s.efficiency.floors[${f}]={...emptyEff(),ms:300000,kills:30,gold:${g},${extra}}`)}
(async()=>{
 let c=ctx();strong(c,0);check('Default automation Off',c.ev('autoPolicy()==="off"'));
 check('Adaptive opt-in persists paused',c.ev('setAutomationPolicy("adaptive")')===true&&c.ev('autoPolicy()==="adaptive"&&!s.running'));
 check('Starts first frontier without a cleared floor when safe',c.ev('startAdaptive()')===true&&c.ev('s.running&&s.floor===1&&s.mode==="push"'));
 let writes=c.writes();c.sim(1500);check('Actual seeded push clears and advances dungeon',c.ev('s.cleared>=1&&s.floor>=2'));
 check('Adaptive ticks do not write storage directly',c.writes()===writes);
 check('Weapon selection strategy unchanged',c.ev('strategy()==="Adaptive"&&weapons().length===1'));
 c=ctx();begin(c);
 c.ev('s.enemy=null;s.wait=2;autoPushRisk=()=>false;let before=s.count;tick(.2)');
 check('Wait is never bypassed',c.ev('s.mode==="push"&&s.wait>0&&s.count===before'));
 c.ev('s.wait=0;spawn();let enemy=s.enemy;tick(.2)');
 check('Unsafe forecast never interrupts living enemy',c.ev('s.enemy===enemy&&s.mode==="push"'));
 c.ev('s.enemy=null;s.wait=0;s.count=3;let blockedHp=s.hp');
 check('Partial frontier risk pauses, preserves count and HP',c.ev('autoBoundary()')===false&&c.ev('!s.running&&s.mode==="push"&&s.count===3&&s.hp===blockedHp'));
 c=ctx();begin(c);c.ev('autoPushRisk=()=>false;s.count=0;s.enemy=null;s.wait=0;let h=s.hp');
 check('Unsafe untouched frontier switches to eligible farm',c.ev('autoBoundary()')===true&&c.ev('s.mode==="farm"&&s.floor<=s.cleared&&s.automation.frontier.floor===5&&s.hp===h'));
 check('Forecast refusal does not consume retry',c.ev('!s.automation.frontier.used'));
 c=ctx();begin(c,0);c.ev('autoPushRisk=()=>false');check('No cleared floor: unsafe first frontier pauses',c.ev('autoBoundary()')===false&&c.ev('s.floor===1&&s.cleared===0&&!s.running'));
 // Boss toggle regular encounters stay accessible; boss waits at boundary with count intact.
 c=ctx();begin(c,9);c.ev('setAutoBosses(false);startAdaptive();autoPushRisk=()=>true;s.enemy=null;s.wait=0;s.count=requiredEncounters(10)-1');
 check('Boss disabled permits normal encounter before boundary',c.ev('autoBoundary()')===true);
 c.ev('s.count=requiredEncounters(10)');
 check('Boss disabled pauses before boss spawn preserving count',c.ev('autoBoundary()')===false&&c.ev('!s.running&&s.count===requiredEncounters(10)&&!s.enemy'));
 c.ev('setAutoBosses(true);startAdaptive();s.wait=0;tick(.2)');
 check('Explicit boss enable resumes and spawns existing boss',c.ev('s.enemy?.boss===true&&s.count===requiredEncounters(10)'));
 c=ctx();begin(c,4);c.ev('setAutomationCeiling(4);startAdaptive()');
 check('Ceiling stops next frontier',c.ev('autoBoundary()')===false&&c.ev('!s.running&&s.cleared===4'));
 // Existing actual defeat, preserves 5s recovery and records frontier.
 c=ctx();begin(c);c.ev('s.hp=1;s.enemy={name:"Wolf",hp:1e14,max:1e14,atk:1e14,xp:1,gold:1,mat:"Ore",boss:false,weapon:0};s.enemyClock=2;s.clock=0;s.wait=0;tick(.2)');
 check('Push defeat uses original retreat and wait',c.ev('s.mode==="farm"&&s.floor===2&&s.wait===5&&s.hp===vit()&&s.count===0'));
 check('Defeat records blocked frontier without spending retry',c.ev('s.automation.frontier.floor===5&&!s.automation.frontier.used'));
 c.sim(26);check('Recovery route begins after original wait',c.ev('s.mode==="farm"&&s.floor<=s.cleared&&s.automation.frontier.ms>0'));
 // Training thresholds and improvement safety; stub forecast only to isolate exact boundaries.
 c=ctx();begin(c);train(c);c.ev('autoPushRisk=()=>true;let b=s.automation.frontier;b.ms=299999');check('Retry waits full five minutes',c.ev('adaptiveRetry()')===false);
 c.ev('b.ms=300000;b.kills=19');check('Retry waits at least twenty farm kills',c.ev('adaptiveRetry()')===false);
 c.ev('b.kills=20;s.hp=.79*vit()');check('Retry waits for 80% health',c.ev('adaptiveRetry()')===false);
 c.ev('s.hp=vit();b.power=autoPower();b.epoch=s.automation.epoch');check('No improvement prevents retry',c.ev('adaptiveRetry()')===false);
 c.ev('s.items[0].level++;autoPushRisk=()=>false');check('Unsafe forecast prevents retry',c.ev('adaptiveRetry()')===false);
 c.ev('autoPushRisk=()=>true;let oldHP=s.hp;let oldWait=s.wait');check('Qualified training retries exact blocked frontier',c.ev('adaptiveRetry()')===true&&c.ev('s.mode==="push"&&s.floor===5&&s.count===0&&s.automation.frontier.used&&s.hp===oldHP&&s.wait===oldWait'));
 // Failed retry cannot start another even after build change, save/reload, goals.
 c.ev('s.hp=1;s.enemy={name:"Wolf",hp:1e14,max:1e14,atk:1e14,xp:1,gold:1,mat:"Ore",boss:false,weapon:0};s.enemyClock=2;s.clock=0;s.wait=0;tick(.2)');
 check('Second defeat preserves spent retry budget',c.ev('s.automation.frontier.used&&s.automation.frontier.floor===5&&s.mode==="farm"'));
 c.ev('s.automation.frontier.ms=300000;s.automation.frontier.kills=20;s.items[0].level++;s.hp=vit();setAutomationGoal("materials");save()');
 check('Goal change retains retry budget',c.ev('s.automation.frontier.used'));
 c.ev('s.items[0].sp=4;s.materials.Stone=4;synth("Stone",1)');check('Build change retains spent budget',c.ev('s.automation.frontier.used'));
 let saved=c.disk.get('everforge01');c=ctx({disk:new Map([['everforge01',saved]])});check('Reload retains spent retry budget',c.ev('s.automation.frontier.used&&s.automation.frontier.floor===5'));
 c.ev('s.hp=vit();s.automation.frontier.ms=300000;s.automation.frontier.kills=20;autoPushRisk=()=>true');check('Exhausted retry cannot loop after reload',c.ev('adaptiveRetry()')===false);
 c.fail(true);check('Failed explicit re-arm preserves budget',c.ev('rearmAutoFrontier()')===false&&c.ev('s.automation.frontier.used'));c.fail(false);
 check('Explicit re-arm persists permission without starting combat',c.ev('rearmAutoFrontier()')===true&&c.ev('!s.automation.frontier.used&&!s.running'));
 // Actual clear clears retry budget, manual push remains override.
 c=ctx();begin(c);train(c);c.ev('autoPushRisk=()=>true;adaptiveRetry();s.count=requiredEncounters(5)-1;s.enemy={name:"Rat",hp:0,max:1,atk:1,xp:1,gold:1,mat:"Ore",boss:false,weapon:0};reward()');
 check('Actual frontier clear resets retry budget',c.ev('s.cleared===5&&s.automation.frontier===null&&s.floor===6'));
 c.ev('s.mode="farm";s.floor=1;push()');check('Manual push overrides adaptive policy',c.ev('autoPolicy()==="off"&&s.mode==="push"'));
 // Training rewards/time tracked from actual ticks (not synthetic wall clock).
 c=ctx();begin(c);c.ev('blockFrontier(5,"Blocked");s.mode="farm";s.floor=1;s.enemy=null;s.wait=0;s.running=true;autoRoute(1,"Training");autoPushRisk=()=>false');
 c.sim(1500); check('Actual farm ticks accrue retry cooldown and kills',c.ev('s.automation.frontier.ms===300000&&s.automation.frontier.kills===s.efficiency.floors[1].kills'));
 // Historical nomination only, no rate qualification from pooled history.
 c=ctx();strong(c,10);c.ev('setAutomationPolicy("farm");setAutomationFloor(1);startAutoFarm();s.automation.trial=null;s.automation.dwellMs=300000;s.automation.dwellKills=30');sample(c,1,100);hist(c,2,200);hist(c,3,10000,'defeats:1');hist(c,11,99999);
 check('Pooled historical data does not qualify sustainable route',c.ev('!autoQualified(2)&&autoHistoryCandidate(1)===2'));
 check('Qualified route nominates accessible safe historical trial',c.ev('autoBoundary();s.floor===2&&s.automation.trial.floor===2&&s.automation.trial.returnFloor===1'));
 sample(c,2,110);c.ev('s.enemy=null;s.wait=0');check('Measured trial below 15% returns to previous qualified route',c.ev('autoBoundary();s.floor===1&&s.automation.trial===null'));
 check('Rejected historical trial not repeated in same epoch',c.ev('autoHistoryCandidate(1)===0'));
 c=ctx();strong(c,10);c.ev('setAutomationPolicy("farm");setAutomationFloor(1);startAutoFarm();s.automation.trial=null;s.automation.dwellMs=300000;s.automation.dwellKills=30');sample(c,1,100);hist(c,2,200);c.ev('autoBoundary()');sample(c,2,120);
 check('Measured historical trial becomes sustained when >=15% better',c.ev('autoBoundary();s.floor===2&&s.automation.trial===null&&autoQualified(2)'));
 // Actual offline/online deterministic adaptive progression, including boss stops.
 c=ctx();strong(c,0);c.ev('setAutomationPolicy("adaptive");setAutoBosses(false);startAdaptive();save()');saved=c.disk.get('everforge01');
 let online=ctx({disk:new Map([['everforge01',saved]])});online.sim(3000);let offline=ctx({disk:new Map([['everforge01',saved]]),now:START+600000,launch:true});
 check('Ten-minute adaptive offline exact parity',util.isDeepStrictEqual(state(online),state(offline)));
 check('Adaptive policy persisted',offline.ev('autoPolicy()==="adaptive"'));
 // Real forecast and offline parity through qualified frontier retry.
 c=ctx();begin(c);train(c);c.ev('save()');saved=c.disk.get('everforge01');
 check('Qualified training real forecast deems frontier safe',c.ev('autoPushRisk(5,0,true)'));
 online=ctx({disk:new Map([['everforge01',saved]])});online.sim(1500);offline=ctx({disk:new Map([['everforge01',saved]]),now:START+300000,launch:true});
 check('Five-minute online/offline parity through real frontier retry',util.isDeepStrictEqual(state(online),state(offline))&&online.ev('s.cleared>=5'));
 c=ctx();begin(c);train(c);c.ev('s.automation.frontier.power=autoPower();s.automation.frontier.epoch=s.automation.epoch;let imported=JSON.stringify(s)');
 check('Import does not masquerade as combat improvement',await c.ev('importSave({text:async()=>imported})')===true&&c.ev('s.automation.frontier.epoch===s.automation.epoch&&!s.running&&!adaptiveRetry()'));
 // Boss option and malformed retry data guarded on migration.
 c=ctx();begin(c,9);c.ev('s.automation.frontier={floor:10,used:"bad"};let bad=JSON.parse(JSON.stringify(s));initAutomation(bad)');
 check('Malformed retry budget disables adaptive and pauses',c.ev('bad.automation===undefined&&!bad.running'));
 check('Adaptive UI includes policy/boss control',c.ev('automationUI().includes("Adaptive Progression")&&automationUI().includes("Allow automatic bosses")'));
 console.log('Summary: '+pass+' passed, '+fail+' failed.');process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);process.exitCode=1});
