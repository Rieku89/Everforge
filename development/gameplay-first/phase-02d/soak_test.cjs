/* Phase 02D deterministic engine soak and targeted corruption regression.
   node soak_test.cjs <candidate.hml> [baseline.html] */
const fs=require('node:fs'),vm=require('node:vm'),util=require('node:util');
const path=process.argv[2],baseline=process.argv[3],START=1700000000000;
function ctx({file=path,disk=new Map(),now=START,launch=false,seed=71,fail=false}={}){
 const src=fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0],offset=src.lastIndexOf('render();catchup(away);save();');
 if(offset<0)throw Error('bootstrap missing');let time=now,reject=fail,writes=0,events={};
 class Clock extends Date{static now(){return time}constructor(...args){super(...(args.length?args:[time]))}}
 const c=vm.createContext({console,Date:Clock,Blob,URL,localStorage:{getItem:k=>disk.get(k)??null,setItem(k,v){if(reject&&k==='everforge01')throw Error('injected storage failure');disk.set(k,v);writes++}},confirm:()=>true,alert(){},setInterval(){},setTimeout(){},window:{addEventListener(n,fn){events[n]=fn}},document:{hidden:false,addEventListener(n,fn){events[n]=fn},getElementById(){return null}}});
 const ev=x=>vm.runInContext(x,c);ev(src.slice(0,offset));ev('render=()=>{};let seed='+seed+';Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}');if(launch)ev(src.slice(offset));
 return {ev,disk,fail(v){reject=v},writes:()=>writes,sim(n){ev('for(let j=0;j<'+n+'&&s.running;j++)tick(.2)')},event(n,x){events[n]?.(x)}};
}
let pass=0,fail=0;function check(name,ok){console.log((ok?'PASS ':'FAIL ')+name);ok?pass++:fail++}
function state(c){let x=JSON.parse(c.ev('JSON.stringify(s)'));delete x.savedAt;return x}
function fixture(c,{family='Sword',strong=false,cleared=0,dual=false,policy='adaptive',ceiling=200,boss=true,goal='gold'}={}){
 c.ev(`s=fresh(${JSON.stringify(family)});s.chosen=true;s.cleared=${cleared};s.prestige.lifetime=${cleared};s.floor=${cleared+1};s.mode="push";s.gold=1000;`);
 if(strong)c.ev('s.items[0].stats={Attack:30,Smash:20,Beast:20,Exorcism:20};for(let i of s.items.slice(1))i.stats={Vitality:30,Defense:30,Ward:30}');
 if(dual)c.ev('s.items.push(item("Copper Bracelet","weapon","Bracelet"));s.items.at(-1).stats={Attack:35,Smash:15,Beast:15,Exorcism:15};s.equipped.push(s.items.length-1);');
 c.ev(`s.hp=vit();save();setAutomationPolicy(${JSON.stringify(policy)});setAutomationCeiling(${ceiling});setAutomationGoal(${JSON.stringify(goal)});setAutoBosses(${boss});if(autoPolicy()==="adaptive")startAdaptive();if(autoPolicy()==="farm"){setAutomationFloor(1);startAutoFarm()}save()`);
 return c.disk.get('everforge01');
}
const equal=(a,b)=>util.isDeepStrictEqual(state(a),state(b));
function soak(c,steps){
 const result=c.ev(`(()=>{let prev=s.cleared,gold=s.gold,kills=s.kills,mode=s.mode,floor=s.floor,route=0,used=0,lastUsed=false,violations=[],ticks=0,maxRows=0,strategy0=strategy(),gear0=weapons().map(w=>w.family).join();const budget={};for(let j=0;j<${steps}&&s.running;j++){tick(.2);ticks++;let a=s.automation,b=a?.frontier;maxRows=Math.max(maxRows,Object.keys(a?.rows||{}).length);if(prev>s.cleared||gold>s.gold||kills>s.kills)violations.push("reversed progress");if(s.cleared>prev+1)violations.push("skipped floor");if(s.hp<0||s.hp>vit()+1e-6||!Number.isFinite(s.hp+s.gold+s.time))violations.push("invalid HP or economy");if(s.floor<1||s.floor>MAX_FLOOR||s.cleared>MAX_FLOOR)violations.push("invalid floor");if(s.mode==="farm"&&s.enemy?.boss)violations.push("boss in farm");if(s.mode==="farm"&&s.enemy&&s.floor>s.cleared)violations.push("uncleared farm enemy");if(s.enemy?.boss&&a?.allowBoss===false)violations.push("boss with permission disabled");if(a&&s.enemy&&s.floor>a.ceiling)violations.push("enemy above ceiling");if(strategy()!==strategy0||weapons().map(w=>w.family).join()!==gear0)violations.push("weapon role changed");if(b?.used&&!budget[b.floor]){budget[b.floor]=1;used++}if(lastUsed&&b&&b.floor===prev+1&&!b.used&&s.cleared===prev)violations.push("retry budget reset");lastUsed=!!b?.used;if(mode!==s.mode||floor!==s.floor)route++;prev=s.cleared;gold=s.gold;kills=s.kills;floor=s.floor;mode=s.mode;if(violations.length)break;}return JSON.stringify({violations,ticks,kills:s.kills,cleared:s.cleared,floor:s.floor,mode:s.mode,running:s.running,hp:Math.round(s.hp),maxHP:vit(),gold:s.gold,used,route,maxRows,reason:s.automation?.reason})})()`);
 return JSON.parse(result);
}
function malformed(file,mutate){
 let c=ctx({file});let raw=fixture(c,{strong:true,cleared:4});let x=JSON.parse(raw);mutate(x);x.running=true;
 return ctx({file,disk:new Map([['everforge01',JSON.stringify(x)]]),now:START+60000,launch:true});
}
(async()=>{
 // Known corrupted configurations must fail closed with no offline gains.
 const corruptions=[
 ['unknown policy',x=>x.automation.policy='unrecognized'],
 ['out-of-range ceiling',x=>x.automation.ceiling=0],
 ['nonboolean boss toggle while farm selected',x=>{x.automation.policy='farm';x.automation.allowBoss='bad'}],
 ['malformed retry flag while Off',x=>{x.automation.policy='off';x.automation.frontier={floor:5,ms:0,kills:0,epoch:1,power:0,used:'bad'}}],
 ['future blocked frontier',x=>x.automation.frontier={floor:9,ms:0,kills:0,epoch:1,power:0,used:false}],
 ['invalid current-build epoch',x=>x.automation.epoch='bad'],
 ['future retry epoch',x=>x.automation.frontier={floor:5,ms:300000,kills:20,epoch:x.automation.epoch+1,power:0,used:false}]
 ];
 for(const [name,mutate] of corruptions){
  if(baseline){let old=malformed(baseline,mutate);console.log('BASELINE '+name+': '+JSON.stringify({running:old.ev('s.running'),policy:old.ev('autoPolicy()'),gained:old.ev('s.kills'),frontier:old.ev('s.automation?.frontier')??null}));}
  const c=malformed(path,mutate);check('Corrupt '+name+' fails closed without offline gains',c.ev('!s.running&&autoPolicy()==="off"&&s.kills===0&&s.cleared===4'));
 }
 // 18 half-hour scenario/seed combinations; unchanged rules and no simulated wall clock claims.
 for(const family of ['Sword','Hammer','Bracelet'])for(const seed of [7,71,2026])for(const strong of [false,true]){
  const c=ctx({seed});fixture(c,{family,strong,boss:seed!==7,ceiling:seed===2026?3:200});
  const out=soak(c,9000);console.log('SOAK '+JSON.stringify({family,seed,strong,...out}));
  check(family+' seed '+seed+' '+(strong?'upgraded':'starter')+' 30min invariants',out.violations.length===0&&out.maxRows<=12);
 }
 // Dual equipped goals, real route and offline fixed-step calculation for 30min.
 for(const [family,seed,policy,goal] of [['Sword',71,'farm','secondaryXP'],['Hammer',7,'adaptive','gold'],['Bracelet',2026,'farm','mat:Ore']]){
  let a=ctx({seed});const initial=fixture(a,{family,strong:true,cleared:4,dual:true,policy,goal,ceiling:12,boss:false});
  const direct=ctx({disk:new Map([['everforge01',initial]]),seed});const out=soak(direct,9000);
  const off=ctx({disk:new Map([['everforge01',initial]]),seed,now:START+1800000,launch:true});
  console.log('PARITY '+JSON.stringify({family,policy,goal,...out}));check(family+' '+policy+' dual weapon half-hour exact offline parity',equal(direct,off)&&out.violations.length===0);
  const before=state(off);off.ev('catchup('+START+')');check(family+' duplicate catchup gives no gains',util.isDeepStrictEqual(before,state(off)));
  off.ev('toggleCombat()');if(off.ev('s.running'))off.ev('toggleCombat()');const paused=off.disk.get('everforge01');
  let reload=ctx({disk:new Map([['everforge01',paused]]),seed,now:START+3600000,launch:true});check(family+' paused automated save remains paused and unchanged',equal(reload,off)&&!reload.ev('s.running'));
 }
 // Storage failure during automatic offline progress: preserve old disk and commit once.
 let c=ctx({seed:71});let raw=fixture(c,{strong:true,cleared:4,policy:'farm'});let direct=ctx({disk:new Map([['everforge01',raw]])});direct.sim(3000);
 let disk=new Map([['everforge01',raw]]);let off=ctx({disk,now:START+600000,launch:true,fail:true});
 check('Failed auto offline write retains durable save and simulated state',disk.get('everforge01')===raw&&equal(direct,off));
 let pending=state(off);off.ev('catchup('+START+')');check('Failed automated offline write cannot replay in memory',util.isDeepStrictEqual(pending,state(off)));
 off.fail(false);check('Recovered storage persists automated progress once',off.ev('manualSave()')===true);
 let reload=ctx({disk,now:START+600000,launch:true});check('Reload after recovered automated save does not duplicate',equal(reload,off));
 // Synthetic stale tab: actual storage event, no reward or spend after conflict.
 disk=new Map([['everforge01',raw]]);let tabA=ctx({disk,launch:true}),tabB=ctx({disk,launch:true});tabB.sim(500);tabB.ev('save()');let durable=disk.get('everforge01');tabA.event('storage',{key:'everforge01'});let stale=state(tabA);tabA.sim(500);check('Stale automation tab cannot advance or overwrite durable save',tabA.ev('saveLock==="conflict"&&!s.running')&&util.isDeepStrictEqual(stale,state(tabA))&&disk.get('everforge01')===durable);
 // Old 02B schema fields default without losing progress or switching policy.
 c=ctx();raw=fixture(c,{strong:true,cleared:4,policy:'farm'});let legacy=JSON.parse(raw);delete legacy.automation.allowBoss;delete legacy.automation.frontier;legacy.running=false;
 c=ctx({disk:new Map([['everforge01',JSON.stringify(legacy)]])});check('02B automation save migrates with boss default and no frontier',c.ev('autoPolicy()==="farm"&&s.automation.allowBoss===true&&s.automation.frontier===null&&s.cleared===4&&!s.running'));
 // Basic static UI contract (not a real layout or input test).
 c=ctx();fixture(c,{strong:true,cleared:4,policy:'adaptive'});const html=c.ev('automationUI()'),source=fs.readFileSync(path,'utf8');
 check('Automation controls have labeled native inputs and responsive width contract',html.includes('class="ability dungeon-automation"')&&html.includes('aria-label="Dungeon automation policy"')&&html.includes('aria-label="Automatic dungeon floor ceiling"')&&html.includes('aria-label="Allow automatic bosses"')&&source.includes('width:100%;max-width:100%;min-width:0;min-height:44px'));
 c.ev('setAutomationPolicy("farm")');check('Boss toggle hidden for Auto Farm',c.ev(`automationUI().includes('class="auto-boss-toggle" hidden')`));
 c.ev('setAutomationPolicy("off")');check('Manual mode does not render automation goal controls',!c.ev(`automationUI().includes('aria-label="Farming goal"')`));
 // Full existing offline cap applied to a real sustainable Auto Farm route (10 simulated elapsed hours).
 c=ctx();raw=fixture(c,{strong:true,cleared:4,policy:'farm'});direct=ctx({disk:new Map([['everforge01',raw]])});
 const cap=direct.ev('capSeconds()'),steps=Math.floor(cap*5);
 direct.sim(steps);console.log('LONG direct '+JSON.stringify({cap,steps,kills:direct.ev('s.kills'),running:direct.ev('s.running')}));
 off=ctx({disk:new Map([['everforge01',raw]]),now:START+10*3600000,launch:true});
 check('Full armor-adjusted offline cap matches direct Auto Farm simulation',equal(direct,off)&&off.ev('s.efficiency.runMs')===steps*200);
 const capped=state(off);off.ev('catchup('+START+')');check('Capped excess elapsed time cannot be replayed',util.isDeepStrictEqual(capped,state(off)));
 console.log('Summary: '+pass+' passed, '+fail+' failed.');process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);process.exitCode=1});
