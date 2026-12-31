/* Historical comparisons, retaining source suites unchanged. New contract changes:
 * compare gameplay fields (not ID/revision metadata) for cross-generation parity;
 * reload on pagehide ownership release, offline commit failure and read failure;
 * old Phase03C hash replaced by exact candidate hash check in dedicated manifest.
 * 06A: remove ONLY additive slot-schema/type metadata in the same existing
 * gameplay projection; exact storage and new dedicated slot/ID tests remain.
 * Run in the disposable repository at phase-05b path, never edit archived source.
 */
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const root=path.resolve(__dirname,'../../..'),p=path.resolve(__dirname,'..'),candidate=path.join(__dirname,'index.html'),adapter=path.join(__dirname,'historical_vm_adapter.cjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ef04b-reg-'));
const norm=`function gameState(x){if(!x||typeof x!=='object')return x;let y=JSON.parse(JSON.stringify(x));function clean(v){if(!v||typeof v!=='object')return;for(let k of ['itemId','crystalId','equipmentSchema','saveLineage','saveRevision','equipmentSlotSchema','slotType'])delete v[k];for(let n of Object.values(v))clean(n);if(Array.isArray(v.items)){for(let k of ['presets','carry','coins','crystals'])if(v[k]&&Object.keys(v[k]).length===0)delete v[k]}}clean(y);return y}`;
const jobs=[
 ['release','../../releases/v0.4.3/test_release.cjs',[candidate]],
 ['foundation','phase-01/foundation_engine.cjs',[candidate]],
 ['atomic','phase-01/forge_atomic.cjs',[candidate]],
 ['remaining','phase-01b/remaining_atomic.cjs',[path.join(p,'phase-01/index.html'),candidate]],
 ['lifecycle','phase-01c/lifecycle.cjs',[path.join(p,'phase-01b/index.html'),candidate]],
 ['autofarm','phase-02b/auto_farm_test.cjs',[path.join(p,'phase-01c/index.html'),candidate]],
 ['adaptive','phase-02c/adaptive_test.cjs',[candidate]],
 ['soak','phase-02d/soak_test.cjs',[candidate,path.join(p,'phase-02c/index.html')]],
 ['advanced','phase-03c/advanced_test.cjs',[candidate,path.join(p,'phase-03b/index.html'),path.join(p,'phase-03b/grade_proposal.json'),path.join(p,'phase-03a/weapon-registry.json')]],
 ['grade','phase-03c/grade_regression.cjs',[path.join(p,'phase-02d/index.html'),candidate]],
 ['roster','phase-03c/roster_regression.cjs',[candidate,path.join(root,'design/v0.4.4a/weapon_catalog.json'),path.join(p,'phase-03a/presentation-map.json'),path.join(dir,'roster.json')]],
 ['balance','phase-03c/balance_regression.cjs',[candidate,path.join(p,'phase-03b/grade_proposal.json')]],
];
function transform(name,s){
 if(name==='release'){
  s=norm+'\n'+s;
  s=s.replace(/root\+'\/\.\.\/([^']+)'/g,(_,rel)=>JSON.stringify(path.join(root,'releases',rel)));
  s=s.replace("read(root+'/index.html')","read("+JSON.stringify(candidate)+")");
  s=s.replace("require('util').isDeepStrictEqual(JSON.parse(JSON.stringify(x)),JSON.parse(JSON.stringify(y)))","require('util').isDeepStrictEqual(gameState(JSON.parse(JSON.stringify(x))),gameState(JSON.parse(JSON.stringify(y))))");s=s.replaceAll("filter(k=>k!=='savedAt')","filter(k=>!['savedAt','equipmentSchema','saveLineage','saveRevision','equipmentSlotSchema'].includes(k))");
 }

 // Compare only gameplay data in differential source comparisons. Existing exact raw and
 // per-item persistence checks remain untouched outside the named comparisons.
 if(name==='remaining'){s=norm+'\n'+s;s=s.replace("return c.ev('(()=>{let x=JSON.parse(JSON.stringify(s));delete x.savedAt;return JSON.stringify([x,bagView,evolutionChoice])})()')","return JSON.stringify(gameState(JSON.parse(c.ev('(()=>{let x=JSON.parse(JSON.stringify(s));delete x.savedAt;return JSON.stringify([x,bagView,evolutionChoice])})()'))))")}
 if(name==='autofarm'||name==='adaptive'||name==='soak'||name==='advanced'){s=norm+'\n'+s;s=s.replace(/delete ([xs])\.savedAt;/g,'delete $1.savedAt;delete $1.saveRevision;');if(name==='autofarm')s=s.replace("return require('util').isDeepStrictEqual(a,b)","return require('util').isDeepStrictEqual(gameState(a),gameState(b))");}
 if(name==='grade'){s=norm+'\n'+s;s=s.replace("same(run(baseline),run(candidate))","same(gameState(run(baseline)),gameState(run(candidate)))")}
 if(name==='roster'){s=s.replace("check('Runtime is exact Phase 03C candidate',blob(bytes)==='f9be825f01ffec9c489a9131375940428f080a25');","check('Runtime includes Phase04B writer bridge (exact disk hash verified separately)',bytes.toString().includes('function efStartWriter()'));")}
 if(name==='lifecycle'){
  s=norm+'\n'+s;s=s.replace("return c.ev('(()=>{let v=JSON.parse(JSON.stringify(s));delete v.savedAt;return JSON.stringify(v)})()')","return JSON.stringify(gameState(JSON.parse(c.ev('(()=>{let v=JSON.parse(JSON.stringify(s));delete v.savedAt;return JSON.stringify(v)})()'))))");
  s=s.replace("c.advance(30000);c.visibility(false);check('First resume applies exactly 60 seconds'","c.advance(30000);c=make(candidate,{disk:c.disk,now:c.now()});check('Reload after pagehide applies exactly 60 seconds'");
  s=s.replace("c.event('pagehide');c.advance(60000);c.timer(200);c.event('pageshow');check('Pagehide/pageshow applies offline once even without visibility event'","c.event('pagehide');c.advance(60000);c.timer(200);c=make(candidate,{disk:c.disk,now:c.now()});check('Pagehide/reload applies offline once even without visibility event'");
  s=s.replace("check('Offline write failure keeps durable checkpoint unchanged',d.get('everforge01')===initial&&c.ev('s.efficiency.runMs===60000'));","check('Offline write failure rolls back and freezes with durable checkpoint unchanged',d.get('everforge01')===initial&&c.ev('s.efficiency.runMs===0&&saveLock===\"recovery\"'));");
  s=s.replace("c.writeFail(null);check('Recovered storage persists existing offline rewards once',c.ev('manualSave()')===true&&JSON.parse(d.get('everforge01')).efficiency.runMs===60000);","c=make(candidate,{disk:d,now:START+60000});check('Reload after storage recovery earns offline rewards once',c.ev('!saveLock')&&JSON.parse(d.get('everforge01')).efficiency.runMs===60000);");
  s=s.replace("check('Temporary read failure still accounts known offline interval in memory',c.ev('s.efficiency.runMs===60000')&&JSON.parse(d.get('everforge01')).efficiency.runMs===0);","check('Temporary read failure retains durable checkpoint and freezes offline replay',c.ev('s.efficiency.runMs===0&&saveLock===\"recovery\"')&&JSON.parse(d.get('everforge01')).efficiency.runMs===0);");
  s=s.replace("c.readFail(false);c.timer(5000);check('Read recovery commits pending offline rewards once',JSON.parse(d.get('everforge01')).efficiency.runMs===60000);","c=make(candidate,{disk:d,now:START+60000});check('Reload after read recovery commits offline rewards once',JSON.parse(d.get('everforge01')).efficiency.runMs===60000);");
 }
 if(name==='soak'){
  s=s.replace("check('Failed auto offline write retains durable save and simulated state',disk.get('everforge01')===raw&&equal(direct,off));","check('Failed auto offline write preserves durable save and freezes original state',disk.get('everforge01')===raw&&off.ev('saveLock===\"recovery\"&&s.efficiency.runMs===0'));");
  s=s.replace("off.fail(false);check('Recovered storage persists automated progress once',off.ev('manualSave()')===true);","off=ctx({disk,now:START+600000,launch:true});check('Reload after storage recovery commits automated progress once',!off.ev('saveLock')&&equal(direct,off));");
 }
 return s
}
(async()=>{let results=[];await Promise.all(jobs.filter(j=>!process.argv[2]||process.argv.slice(2).includes(j[0])).map(async ([name,source,args])=>{
 let temp=path.join(dir,name+'.cjs');fs.writeFileSync(temp,transform(name,fs.readFileSync(path.join(p,source),'utf8')));
 await new Promise(resolve=>{const log=fs.createWriteStream(path.join(dir,name+'.txt'));const child=cp.spawn(process.execPath,['-r',adapter,temp,...args],{cwd:root});child.stdout.pipe(log,{end:false});child.stderr.pipe(log,{end:false});child.on('close',code=>{log.end(()=>{let contents=fs.readFileSync(path.join(dir,name+'.txt'),'utf8'),summary=contents.match(/Summary:.*$/m)?.[0]||contents.split('\n').slice(-5).join(' ');console.log(name,code,summary);for(const line of contents.split('\n').filter(l=>l.startsWith('FAIL ')))console.log(name,line);results.push({name,code,summary});resolve()})})})
 }));console.log('Logs:',dir);if(results.some(r=>r.code))process.exitCode=1})()
