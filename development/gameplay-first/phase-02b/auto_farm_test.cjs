/* Phase 02B integrated engine tests. Synthetic clock, storage, and DOM; no real player data.
 * Usage: node auto_farm_test.cjs phase-01c/index.html phase-02b/index.html */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const base=process.argv[2],candidate=process.argv[3],START=1700000000000;
function ctx(path=candidate,{disk=new Map(),now=START,launch=false,seed=71}={}){
 const source=fs.readFileSync(path,'utf8').split('<script>')[1].split('</script>')[0],end=source.lastIndexOf('render();catchup(away);save();');
 let time=now,fail=false,alerts=[],writes=0;
 class Clock extends Date{static now(){return time}constructor(...args){super(...(args.length?args:[time]))}}
 const c=vm.createContext({console,Date:Clock,Blob,URL,localStorage:{getItem:k=>disk.get(k)??null,setItem(k,v){if(fail&&k==='everforge01')throw Error('injected storage failure');disk.set(k,v);writes++}},confirm:()=>true,alert:m=>alerts.push(m),setInterval(){},setTimeout(){},window:{addEventListener(){}},document:{hidden:false,addEventListener(){},getElementById(){return null}}});
 const ev=x=>vm.runInContext(x,c);ev(source.slice(0,end));ev('render=()=>{};let autoSeed='+seed+';Math.random=()=>{autoSeed=(autoSeed*1664525+1013904223)>>>0;return autoSeed/4294967296}');if(launch)ev(source.slice(end));
 return {ev,disk,alerts,writes:()=>writes,fail(v){fail=v},advance(ms){time+=ms},simulate(n){ev('for(let j=0;j<'+n+';j++)tick(.2)')}};
}
let pass=0,fail=0;function check(n,ok){console.log((ok?'PASS ':'FAIL ')+n);ok?pass++:fail++}
function state(c,stripAuto=false){let x=JSON.parse(c.ev('JSON.stringify(s)'));delete x.savedAt;if(stripAuto)delete x.automation;return x}
function equal(a,b){return require('util').isDeepStrictEqual(a,b)}
function strong(c,cleared=10){c.ev(`s=fresh('Sword');s.chosen=true;s.cleared=${cleared};s.prestige.lifetime=${cleared};s.floor=1;s.mode='farm';s.gold=1000;s.hp=vit();Object.assign(s.items[0],{stats:{Attack:30,Smash:20,Beast:20,Exorcism:20}});for(let i of s.items.slice(1))i.stats={Vitality:30,Defense:30,Ward:30};s.hp=vit();save()`)}
function sample(c,f,rateGold=100,extra=''){c.ev(`s.automation.rows[${f}]={...emptyEff(),ms:300000,kills:30,gold:${rateGold},last:${f},${extra}}`)}
(async()=>{
 let c=ctx();check('Legacy fresh default Off without extra schema',c.ev('autoPolicy()==="off"&&s.automation===undefined'));
 let old=ctx(base);strong(old);strong(c);old.ev('farm(1)');c.ev('farm(1)');old.simulate(1500);c.simulate(1500);
 check('Manual/Off exact seeded gameplay parity',equal(state(old),state(c)));
 c=ctx();c.ev('choose("Sword")');check('Opt-in policy choice pauses and persists',c.ev('setAutomationPolicy("farm")')===true&&c.ev('!s.running&&s.automation.policy==="farm"&&JSON.parse(localStorage.getItem("everforge01")).automation.policy==="farm"'));
 check('No cleared floor blocks Auto Farm',c.ev('startAutoFarm();!s.running&&s.floor===1&&s.automation.reason.includes("Clear a floor")'));
 c=ctx();strong(c);c.ev('s.floor=4;s.mode="push";s.count=3;setAutomationPolicy("farm")');
 check('Choosing policy preserves partial push and pauses',c.ev('s.floor===4&&s.count===3&&s.mode==="push"&&!s.running'));
 c.ev('setAutomationCeiling(3);setAutomationFloor(2)');check('Start chooses explicitly selected cleared floor',c.ev('startAutoFarm()')===true&&c.ev('s.floor===2&&s.mode==="farm"&&s.running'));
 check('Weapon strategy unaffected by route policy',c.ev('strategy()==="Adaptive"'));
 check('Ceiling change pauses and prevents out-of-limit floor',c.ev('setAutomationCeiling(1);!s.running&&s.automation.preferred===0;startAutoFarm();s.floor===1&&s.running'));
 check('Manual farm overrides automation',c.ev('farm(3);autoPolicy()==="off"&&s.floor===3&&s.running'));
 c.ev('setAutomationPolicy("farm");startAutoFarm();push()');check('Manual push overrides automation',c.ev('autoPolicy()==="off"&&s.floor===11&&s.mode==="push"'));
 // Stable farming route matches manual combat & exact analytics counters without extra writes.
 c=ctx();old=ctx(base);strong(c);strong(old);
 c.ev('setAutomationPolicy("farm");setAutomationFloor(1);startAutoFarm()');old.ev('farm(1)');let writes=c.writes();
 c.simulate(1500);old.simulate(1500);
 check('Auto Farm no extra per-tick storage writes',c.writes()===writes);
 check('Auto Farm route measured exact gameplay parity',equal(state(c,true),state(old)));
 check('Auto Farm exact row time/kill/gold/XP matches analytics',c.ev('(()=>{let a=s.automation.rows[1],g=s.efficiency.floors[1];return ["ms","kills","gold","primaryXP","primaryMastery","armorXP"].every(k=>a[k]===g[k])&&JSON.stringify(a.materials)===JSON.stringify(g.materials)})()'));
 c.simulate(20);check('Qualified current-build trial becomes sustained route',c.ev('s.automation.trial===null&&autoQualified(1)&&s.running'));
 check('No boss spawned on cleared floor',c.ev('!s.enemy||!s.enemy.boss'));
 check('UI contains opt-in controls and measurements',c.ev('automationUI().includes("Dungeon automation")&&automationUI().includes("Current-build sample")&&automationUI().includes("Gold")'));
 // Use controlled measured-route fixtures: no fabricated counters occur in production.
 c=ctx();strong(c);c.ev('setAutomationPolicy("farm");setAutomationFloor(1);startAutoFarm();s.automation.trial=null;s.automation.dwellMs=300000;s.automation.dwellKills=20');sample(c,1,100);sample(c,2,114);
 check('14% improvement does not switch',c.ev('autoBoundary();s.floor===1'));
 sample(c,2,116);c.ev('s.automation.dwellMs=299999');check('Insufficient dwell blocks switching',c.ev('autoBoundary();s.floor===1'));
 c.ev('s.automation.dwellMs=300000;s.automation.dwellKills=19');check('Insufficient kills blocks switching',c.ev('autoBoundary();s.floor===1'));
 c.ev('s.automation.dwellKills=20;s.wait=2;let prior=s.wait;tick(.2)');check('Existing wait not skipped for route switch',c.ev('s.floor===1&&s.wait<prior&&s.wait>0'));
 c.ev('s.wait=0;spawn();let target=s.enemy;tick(.2)');check('Current enemy not interrupted by policy',c.ev('s.floor===1&&s.enemy===target'));
 c.ev('s.enemy=null;s.wait=0');check('Better measured route switches at boundary',c.ev('tick(.2);s.floor===2&&s.automation.reason.includes("Better measured")&&s.running'));
 check('Switch does not heal or modify equipped roles',c.ev('weapons().length===1&&s.items[0].family==="Sword"&&strategy()==="Adaptive"'));
 // Exclude defeated samples, over-ceiling, short samples.
 c=ctx();strong(c);c.ev('setAutomationPolicy("farm");setAutomationFloor(1);setAutomationCeiling(3);startAutoFarm();s.automation.trial=null;s.automation.dwellMs=300000;s.automation.dwellKills=30');sample(c,1,100);sample(c,2,500,'defeats:1');sample(c,3,200,'ms:100');sample(c,4,10000);
 check('Unqualified and inaccessible rows cannot win',c.ev('autoRank().length===1&&autoRank()[0]===1'));
 // Resource-specific scoring and no automatic boss on an already-cleared boss floor.
 c=ctx();strong(c,20);c.ev('setAutomationPolicy("farm");setAutomationFloor(1);setAutomationGoal("mat:Ore");startAutoFarm();s.automation.trial=null;s.automation.dwellMs=300000;s.automation.dwellKills=30');
 sample(c,1,900,'materials:{Ore:20}');sample(c,2,50,'materials:{Ore:30}');sample(c,3,99999,'materials:{Fang:1000}');
 check('Material-specific goal ranks actual target rather than gold/total mats',c.ev('autoBoundary();s.floor===2&&s.automation.goal==="mat:Ore"'));
 c.ev('setAutomationFloor(10);startAutoFarm();s.count=100;s.enemy=null;s.wait=0;spawn()');
 check('Auto Farm cleared boss floor still spawns normal encounter',c.ev('s.mode==="farm"&&s.floor===10&&!s.enemy.boss'));
 c.ev('s.automation.needsRoute=false;s.automation.trial=null;save()');let manualBefore=state(c);c.fail(true);
 check('Failed explicit manual override retains automation and route',c.ev('farm(3)')===false&&equal(manualBefore,state(c)));c.fail(false);
 // Combat-affecting transaction resets epoch only when persisted. Natural XP and cosmetic shopping do not.
 c=ctx();strong(c);c.ev('setAutomationPolicy("farm");startAutoFarm();s.automation.rows[1]={...emptyEff(),ms:300000,kills:30,gold:100,last:1};s.items[0].sp=5;s.materials.Stone=5;save()');
 let epoch=c.ev('s.automation.epoch'),before=state(c);
 c.fail(true);check('Failed synth rolls back automation epoch and sample',c.ev('synth("Stone",1)')===false&&equal(before,state(c)));
 c.fail(false);check('Successful synthesis invalidates telemetry',c.ev('synth("Stone",1)')===true&&c.ev('Object.keys(s.automation.rows).length===0&&s.automation.needsRoute'));
 check('Epoch increment exact',c.ev('s.automation.epoch')===epoch+1);
 c.ev('let ep=s.automation.epoch;buyWeapon("Hammer")');check('Bag purchase does not invalidate',c.ev('s.automation.epoch===ep'));
 c.ev('let ep2=s.automation.epoch;gain(s.items[0],xp(s.items[0])-s.items[0].xp,true)');check('Natural level gain does not invalidate',c.ev('s.automation.epoch===ep2'));
 c.ev('setStrategy("Defensive")');check('Weapon strategy change invalidates current-build samples',c.ev('s.automation.epoch===ep2+1&&strategy()==="Defensive"'));
 // Pause/reload and trial bounds.
 c=ctx();strong(c);c.ev('setAutomationPolicy("farm");setAutomationFloor(1);startAutoFarm();s.automation.trial.ms=600000; s.automation.rows[1].ms=600000;s.automation.rows[1].kills=100;s.automation.rows[1].gold=0;s.automation.goal="mat:Gemstone";s.enemy=null;s.wait=0');
 check('Zero-yield trial stops after ten minutes without inventing rate',c.ev('autoBoundary()')===false&&c.ev('!s.running&&s.automation.reason.includes("Trial ended")'));
 c=ctx();strong(c);c.ev('setAutomationPolicy("farm");setAutomationFloor(5);startAutoFarm();s.automation.trial.ms=600000;s.automation.rows[5].ms=600000;s.automation.rows[5].kills=30;s.automation.rows[5].gold=0;s.enemy=null;s.wait=0');
 check('Failed trial can fall back to lower cleared floor',c.ev('autoBoundary()')===true&&c.ev('s.floor<5&&s.running'));
 c=ctx();strong(c);c.ev('setAutomationPolicy("farm");setAutomationFloor(5);startAutoFarm();s.hp=1;s.enemy=null;s.wait=0');
 check('Low-health safety guard pauses if no safe lower floor',c.ev('autoBoundary()')===false&&c.ev('!s.running&&s.hp===1'));
 c=ctx();strong(c);c.ev('setAutomationPolicy("farm");setAutomationFloor(5);startAutoFarm();s.hp=1;s.enemy={name:"Wolf",hp:1e14,max:1e14,atk:1e14,xp:1,gold:1,mat:"Ore",boss:false,weapon:0};s.enemyClock=2;s.clock=0;s.wait=0;tick(.2)');
 check('Actual defeat recorded on origin; prior retreat wait retained',c.ev('s.automation.rows[5].defeats===1&&s.floor===8&&s.wait===5&&s.automation.needsRoute&&s.automation.rejected===5'));
 c.simulate(26);check('After recovery Auto Farm avoids defeated floor',c.ev('s.floor!==5&&s.automation.rows[5].defeats===1'));
 // Bound saved sample records and malformed legacy configs.
 c=ctx();strong(c,60);c.ev('setAutomationPolicy("farm");for(let i=1;i<=40;i++)autoRow(i)');
 check('Sample map bounded at 12 rows',c.ev('Object.keys(s.automation.rows).length===12'));
 c.ev('let corrupt=JSON.parse(JSON.stringify(s));corrupt.automation.policy="unknown";initAutomation(corrupt)');
 check('Malformed policy sanitized to Off',c.ev('corrupt.automation===undefined'));
 c.ev('let oversized=JSON.parse(JSON.stringify(s));oversized.automation.rows={};for(let i=1;i<100;i++)oversized.automation.rows[i]={...emptyEff(),last:i};initAutomation(oversized)');
 check('Oversized saved telemetry capped on load',c.ev('Object.keys(oversized.automation.rows).length===12'));
 // Settings failure and gear change missing goal.
 c=ctx();strong(c);c.ev('setAutomationPolicy("farm");setAutomationFloor(1);startAutoFarm()');let config=state(c);c.fail(true);
 check('Setting save failure restores active state',c.ev('setAutomationCeiling(2)')===false&&equal(config,state(c)));c.fail(false);
 check('Unavailable secondary goal rejected',c.ev('setAutomationGoal("secondaryXP")')===false);
 c.ev('s.items.push(item("Hammer","weapon","Hammer"));s.equipped.push(3);setAutomationGoal("secondaryXP");startAutoFarm();s.equipped=s.equipped.filter(j=>j!==3);s.enemy=null;s.wait=0');
 check('Missing target role pauses instead of switching goal',c.ev('autoBoundary()')===false&&c.ev('s.automation.goal==="secondaryXP"&&!s.running'));
 // Persist/reload and deterministic offline equivalent for actual Auto Farm policy.
 c=ctx();strong(c);c.ev('setAutomationPolicy("farm");setAutomationFloor(1);startAutoFarm();save()');const saved=c.disk.get('everforge01');
 const direct=ctx(candidate,{disk:new Map([['everforge01',saved]])});direct.simulate(3000);
 const offline=ctx(candidate,{disk:new Map([['everforge01',saved]]),now:START+600000,launch:true});
 check('Ten-minute offline Auto Farm exactly matches direct ticks',equal(state(direct),state(offline)));
 check('Offline policy stays selected',offline.ev('autoPolicy()==="farm"'));
 offline.ev('toggleCombat()');const paused=offline.disk.get('everforge01');let pausedReload=ctx(candidate,{disk:new Map([['everforge01',paused]]),now:START+1200000,launch:true});
 check('Paused automated account remains paused offline',equal(state(pausedReload),state(offline)));
 // Saved state containing a pending measured switch must make the same decision online/offline.
 c=ctx();strong(c);c.ev('setAutomationPolicy("farm");setAutomationFloor(1);startAutoFarm();s.automation.trial=null;s.automation.dwellMs=300000;s.automation.dwellKills=20;s.wait=2');
 sample(c,1,100);sample(c,2,150);c.ev('save()');let pending=c.disk.get('everforge01');
 let onlineSwitch=ctx(candidate,{disk:new Map([['everforge01',pending]])});onlineSwitch.simulate(600);
 let offlineSwitch=ctx(candidate,{disk:new Map([['everforge01',pending]]),now:START+120000,launch:true});
 check('Offline measured route switching exactly matches foreground ticks',equal(state(onlineSwitch),state(offlineSwitch))&&offlineSwitch.ev('s.floor===2'));
 // Import current opted-in save: pause, invalidate measurements, keep explicitly selected policy.
 c=ctx();strong(c);c.ev('let imported=JSON.parse(JSON.stringify(s));imported.automation=newAutomation();imported.automation.policy="farm";imported.automation.rows[1]={...emptyEff(),ms:300000,kills:20,gold:100,last:1};imported.running=true');
 check('Import paused with current-build rows invalidated',await c.ev('importSave({text:async()=>JSON.stringify(imported)})')===true&&c.ev('!s.running&&autoPolicy()==="farm"&&Object.keys(s.automation.rows).length===0'));
 c.ev('s.cleared=20;s.floor=21;s.prestige.lifetime=20;s.running=false;save()');
 check('Prestige disables automation and clears route data',c.ev('performPrestige()')===true&&c.ev('!s.running&&autoPolicy()==="off"&&Object.keys(s.automation.rows).length===0'));
 console.log('Summary: '+pass+' passed, '+fail+' failed.');process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);process.exitCode=1});
