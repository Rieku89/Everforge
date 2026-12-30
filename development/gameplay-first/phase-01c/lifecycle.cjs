/* Synthetic browser lifecycle/clock/storage contexts using the actual game engine and event registration.
 * Usage: node lifecycle.cjs phase-01b/index.html phase-01c/index.html */
const fs=require('node:fs'),vm=require('node:vm');
const base=process.argv[2],candidate=process.argv[3];
const START=1700000000000;
function make(path,{disk=new Map(),now=START,readFail=false,writeFail=null,hidden=false,launch=true,seed=71}={}){
 const src=fs.readFileSync(path,'utf8').split('<script>')[1].split('</script>')[0],offset=src.lastIndexOf('render();catchup(away);save();');
 if(offset<0)throw Error('Unknown bootstrap');
 let time=now,failRead=readFail,failWrite=writeFail,alerts=[],downloads=[],blobs=[],docEvents={},winEvents={},intervals=[],reports=0,renderCount=0;
 class FakeDate extends Date {constructor(...args){super(...(args.length?args:[time]))} static now(){return time}}
 const document={hidden,addEventListener(n,fn){docEvents[n]=fn},getElementById(id){if(id==='offlineReport')return {};if(id==='offlineDialog')return {open:false,showModal(){reports++}};return null},createElement(){return {click(){downloads.push(this.download)}}}};
 const c=vm.createContext({console,Date:FakeDate,Blob,URL:{createObjectURL(b){blobs.push(b);return 'blob:test'},revokeObjectURL(){}},localStorage:{getItem(k){if(failRead)throw Error('read failure');return disk.has(k)?disk.get(k):null},setItem(k,v){if(failWrite===k)throw Error('write failure');disk.set(k,v)}},confirm:()=>true,alert:m=>alerts.push(m),setInterval(fn,ms){intervals.push({fn,ms})},setTimeout(){},window:{addEventListener(n,fn){winEvents[n]=fn}},document,location:{protocol:'file:',reload(){}}});
 const ev=x=>vm.runInContext(x,c);
 ev(src.slice(0,offset));ev('render=()=>{};let lifecycleSeed='+seed+';Math.random=()=>{lifecycleSeed=(lifecycleSeed*1664525+1013904223)>>>0;return lifecycleSeed/4294967296}');
 if(launch)ev(src.slice(offset));
 return {ev,disk,alerts,downloads,blobs,reports:()=>reports,advance(ms){time+=ms},now:()=>time,readFail(v){failRead=v},writeFail(k){failWrite=k},visibility(v){document.hidden=v;docEvents.visibilitychange?.()},event(n,e={}){winEvents[n]?.(e)},timer(ms){for(const entry of intervals)if(entry.ms===ms)entry.fn()},simulate(n){ev('for(let j=0;j<'+n+';j++)tick(.2)')}};
}
let pass=0,fail=0,defects=0;
function check(name,ok){if(ok){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name)}}
function defect(name,ok){if(ok){defects++;console.log('BASELINE DEFECT '+name)}else console.log('BASELINE NOT REPRODUCED '+name)}
function fixture(path=candidate,running=true){const c=make(path,{launch:false});c.ev('s=fresh("Sword");s.chosen=true;s.cleared=1;s.floor=1;s.mode="farm";s.running='+running+';s.items[0].stats.Attack=30;s.savedAt=Date.now()');return c.ev('JSON.stringify(s)')}
function view(c){return c.ev('(()=>{let v=JSON.parse(JSON.stringify(s));delete v.savedAt;return JSON.stringify(v)})()')}
(async()=>{
 // Reproduce actual prior candidate's silent corruption and stale tab overwrite.
 for(const [name,raw] of [['malformed JSON','{broken'],['unsupported version',JSON.stringify({version:99,secret:'retain'})],['invalid root structure',JSON.stringify({version:2,gold:42})]]){
  const disk=new Map([['everforge01',raw]]);
  try{make(base,{disk});defect(name+' replaces primary',disk.get('everforge01')!==raw)}catch(e){defect(name+' prevents startup',true)}
  const safeDisk=new Map([['everforge01',raw]]),safe=make(candidate,{disk:safeDisk});
  check(name+' primary bytes retained',safeDisk.get('everforge01')===raw);
  check(name+' recovery lock',safe.ev('saveLock==="recovery"&&!s.running'));
  check(name+' starter/overwrite blocked',safe.ev('choose("Hammer")')===false&&safeDisk.get('everforge01')===raw);
  check(name+' raw recovery export',safe.ev('exportSave()')===true&&safe.downloads.at(-1)==='everforge-recovery-original.json'&&await safe.blobs.at(-1).text()===raw);
 }
 const raw=fixture(candidate,false),legacy=JSON.parse(raw);
 delete legacy.efficiency;delete legacy.masterySchema;delete legacy.expansion;delete legacy.prestige;
 const legacyRaw=JSON.stringify(legacy);
 let d=new Map([['everforge01',legacyRaw]]),c=make(candidate,{disk:d,writeFail:'everforge01-v0.4.2-backup'});
 check('Failed required migration backup preserves original',d.get('everforge01')===legacyRaw&&c.ev('saveLock==="recovery"'));
 c=make(candidate,{disk:d});check('Reload retries successful migration',c.ev('!saveLock&&s.efficiency.schema===1&&s.masterySchema===1&&s.gold===50'));
 check('Migration backup retains exact original bytes',d.get('everforge01-v0.4.2-backup')===legacyRaw);
 d=new Map([['everforge01',raw]]);c=make(candidate,{disk:d,readFail:true});
 check('Unreadable boot never overwrites primary',d.get('everforge01')===raw&&c.ev('saveLock==="unreadable"'));
 c.readFail(false);c.timer(5000);check('Read recovery requires reload; no silent overwrite',d.get('everforge01')===raw&&c.ev('manualSave()')===false);
 c=make(candidate,{disk:d});check('Reload after read error resumes original account',c.ev('s.chosen&&!saveLock&&s.gold===50'));
 // Recovery import must preserve raw corrupted data, including failed primary write.
 d=new Map([['everforge01','corrupted original']]);c=make(candidate,{disk:d});
 c.ev('let replacement=fresh("Hammer");replacement.chosen=true;replacement.gold=888;let incoming={text:async()=>JSON.stringify(replacement)}');
 c.writeFail('everforge01');check('Recovery import failure preserves raw primary',await c.ev('importSave(incoming)')===false&&d.get('everforge01')==='corrupted original'&&c.ev('saveLock==="recovery"'));
 c.writeFail(null);check('Explicit valid recovery import succeeds',await c.ev('importSave(incoming)')===true&&c.ev('!saveLock&&s.gold===888&&s.items[0].family==="Hammer"&&!s.running'));
 check('Recovery backup holds exact damaged original',d.get('everforge01-preimport')==='corrupted original');
 // Same-storage tabs: old build stale overwrite, new build preserves newer account and locks stale writer.
 d=new Map([['everforge01',raw]]);let a=make(base,{disk:d}),b=make(base,{disk:d});a.ev('s.gold=1000;save()');b.ev('s.gold=60;save()');
 defect('stale tab overwrites newer account',JSON.parse(d.get('everforge01')).gold===60);
 d=new Map([['everforge01',raw]]);a=make(candidate,{disk:d,launch:false});b=make(candidate,{disk:d,launch:false});
 a.ev('s.gold=1000;save()');b.ev('s.gold=60');
 check('Stale manual save rejected',b.ev('manualSave()')===false&&JSON.parse(d.get('everforge01')).gold===1000);
 check('Stale tab locked and paused',b.ev('saveLock==="conflict"&&!s.running'));
 check('Locked tab cannot spend',b.ev('buy("Ore",1)')===false&&JSON.parse(d.get('everforge01')).gold===1000);
 check('Locked tab can export its own in-memory progress',b.ev('exportSave()')===true&&JSON.parse(await b.blobs.at(-1).text()).gold===60);
 b=make(candidate,{disk:d,launch:false});check('Reload reads newest save',b.ev('s.gold===1000&&!saveLock'));
 b.ev('s.gold=1100;save()');a.ev('s.gold=999');
 check('Stale import cannot overwrite newer tab',await a.ev('importSave({text:async()=>JSON.stringify(s)})')===false&&JSON.parse(d.get('everforge01')).gold===1100);
 // Actual registered storage handler. Open both before writing bootstrap by starting at same durable checkpoint.
 d=new Map([['everforge01',fixture(candidate,true)]]);
 a=make(candidate,{disk:d});b=make(candidate,{disk:d});b.advance(5000);b.timer(200);b.timer(5000);
 a.event('storage',{key:'everforge01'});
 check('Storage event stops stale running tab',a.ev('saveLock==="conflict"&&!s.running'));
 let state=view(a);a.timer(200);a.timer(5000);check('Locked intervals cannot advance or overwrite',view(a)===state&&a.ev('saveLock==="conflict"'));
 // Guard other directly writing operations (prestige and update).
 d=new Map([['everforge01',raw]]);a=make(candidate,{disk:d,launch:false});b=make(candidate,{disk:d,launch:false});
 a.ev('s.gold=1000;save()');b.ev('s.cleared=20;s.floor=21;s.running=false');
 check('Stale prestige rejected before backup write',b.ev('performPrestige()')===false&&!d.has('everforge01-preprestige')&&JSON.parse(d.get('everforge01')).gold===1000);
 d=new Map([['everforge01',raw]]);a=make(candidate,{disk:d,launch:false});b=make(candidate,{disk:d,launch:false});
 a.ev('s.gold=1000;save()');b.ev('updateReady=true;applyUpdate()');check('Stale update rejected before backup',!d.has('everforge01-preupdate')&&JSON.parse(d.get('everforge01')).gold===1000);
 // Seeded direct ticks versus offline for 2 hours; exact state except savedAt.
 for(const hours of [0.03333333333333333,2]){
  const initial=fixture(candidate,true),ms=Math.round(hours*3600000),steps=Math.floor(ms/200);
  const online=make(candidate,{disk:new Map([['everforge01',initial]]),launch:false});
  online.simulate(steps);
  const offline=make(candidate,{disk:new Map([['everforge01',initial]]),now:START+ms});
  check(hours+'h offline matches direct fixed-step combat exactly',view(offline)===view(online));
  check(hours+'h offline persisted once',offline.ev('JSON.stringify(s)')===offline.disk.get('everforge01'));
  const before=view(offline);offline.ev('catchup('+START+')');check(hours+'h duplicate catchup ignored',view(offline)===before);
 }
 // Cap: 10 elapsed hours; simulate exactly cap and then discard excess, not repeated.
 let initial=fixture(candidate,true),online=make(candidate,{disk:new Map([['everforge01',initial]]),launch:false});
 const cap=online.ev('capSeconds()');online.simulate(Math.floor(cap*5));
 let offline=make(candidate,{disk:new Map([['everforge01',initial]]),now:START+10*3600000});
 check('10h absence clamps at existing armor-adjusted cap',view(offline)===view(online)&&offline.ev('s.efficiency.runMs')===cap*1000);
 const capState=view(offline);offline.ev('catchup('+START+')');check('Excess capped hours cannot be replayed',view(offline)===capState);
 // Reproduce old hidden-save timestamp loss, then verify the corrected lifecycle.
 let prior=make(base,{disk:new Map([['everforge01',initial]])});prior.visibility(true);prior.advance(30000);prior.ev('manualSave()');prior.advance(30000);prior.visibility(false);
 defect('hidden save discards first half of offline interval',prior.ev('s.efficiency.runMs===30000'));
 // Hidden/pagehide duplicates; hidden save/export anchors should not erase pending offline time.
 c=make(candidate,{disk:new Map([['everforge01',initial]])});c.advance(1000);c.visibility(true);
 const checkpoint=c.ev('s.savedAt');c.advance(30000);c.event('pagehide');c.ev('manualSave()');c.timer(200);c.timer(5000);
 check('Hidden duplicate pagehide/save preserves first suspension anchor',c.ev('s.savedAt')===checkpoint&&c.ev('s.efficiency.runMs===0'));
 c.advance(30000);c.visibility(false);check('First resume applies exactly 60 seconds',c.ev('s.efficiency.runMs===60000'));
 let after=view(c);c.event('pageshow');c.visibility(false);check('Repeated resume events do not apply rewards',view(c)===after);
 c.advance(1000);c.timer(200);check('Foreground tick resumes',c.ev('s.efficiency.runMs===60200'));
 // BFCache-like pagehide without visibilitychange and return via pageshow.
 c.event('pagehide');c.advance(60000);c.timer(200);c.event('pageshow');check('Pagehide/pageshow applies offline once even without visibility event',c.ev('s.efficiency.runMs===120200'));
 // Failed offline persist: replay in memory once; recover by persisting same state; reload no duplicate.
 d=new Map([['everforge01',initial]]);c=make(candidate,{disk:d,now:START+60000,writeFail:'everforge01'});
 check('Offline write failure keeps durable checkpoint unchanged',d.get('everforge01')===initial&&c.ev('s.efficiency.runMs===60000'));
 let afterFailed=view(c);c.ev('catchup('+START+')');check('Failed write does not replay same interval in memory',view(c)===afterFailed);
 c.writeFail(null);check('Recovered storage persists existing offline rewards once',c.ev('manualSave()')===true&&JSON.parse(d.get('everforge01')).efficiency.runMs===60000);
 c=make(candidate,{disk:d,now:START+60000});check('Immediate reload does not duplicate committed offline rewards',c.ev('s.efficiency.runMs===60000'));
 // A temporary read failure on resume must not erase a known account's pending interval.
 d=new Map([['everforge01',initial]]);c=make(candidate,{disk:d});c.visibility(true);c.advance(60000);c.readFail(true);c.visibility(false);
 check('Temporary read failure still accounts known offline interval in memory',c.ev('s.efficiency.runMs===60000')&&JSON.parse(d.get('everforge01')).efficiency.runMs===0);
 c.readFail(false);c.timer(5000);check('Read recovery commits pending offline rewards once',JSON.parse(d.get('everforge01')).efficiency.runMs===60000);
 // If process is killed prior to successful write, old durable snapshot is authoritative; re-simulate once.
 d=new Map([['everforge01',initial]]);c=make(candidate,{disk:d,now:START+60000,writeFail:'everforge01'});
 c=make(candidate,{disk:d,now:START+60000});check('Reload after failed offline write restores one durable interval',c.ev('s.efficiency.runMs===60000')&&JSON.parse(d.get('everforge01')).efficiency.runMs===60000);
 c=make(candidate,{disk:new Map([['everforge01',fixture(candidate,false)]]),now:START+3600000});
 check('Paused save receives zero offline combat',c.ev('s.efficiency.runMs===0&&!s.running'));
 c=make(candidate,{disk:new Map([['everforge01',initial]]),now:START-60000});check('Backward clock earns no negative or extra rewards',c.ev('s.efficiency.runMs===0'));
 console.log('Summary: '+pass+' passed, '+fail+' failed; '+defects+' baseline lifecycle defects reproduced.');process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);process.exitCode=1});
