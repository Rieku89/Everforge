'use strict';
// Browser-style sandbox using Node Web Crypto and an in-memory Storage double;
// this is NOT a real browser test. test_browser.cjs is the real Chromium harness.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {webcrypto}=require('node:crypto'),{TextEncoder}=require('node:util');
const M=require('./migration.cjs');
const bytes=fs.readFileSync(path.join(__dirname,'world-browser.js'),'utf8');
const raw=fs.readFileSync(path.join(__dirname,'fixtures/v0.4.3-synthetic.json'),'utf8');
const plain=x=>JSON.parse(JSON.stringify(x));
const data=new Map([[M.OLD_KEY,raw],['everforge01-v0.4.2-backup','backup']]);let fail=false;
const storage={getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>{if(fail)throw Error('quota');data.set(k,v)}};
let tail=Promise.resolve();
const locks={request:(name,options,fn)=>{assert.equal(name,M.ALPHA_KEY);assert.equal(options.mode,'exclusive');const work=tail.then(fn);tail=work.catch(()=>{});return work}};
function boot(withLocks=true){const ctx=vm.createContext({crypto:webcrypto,TextEncoder,navigator:withLocks?{locks}:{}});vm.runInContext(bytes,ctx);return ctx.EverforgeAlphaWorld}
(async()=>{
 let A=boot();
 let c=await A.migrateFromStorage(storage);assert.deepEqual(plain(c),M.createCandidate(raw));
 assert.equal(await A.exportOriginal(c),raw);
 console.log('PASS sandbox Web Crypto bundle and Node migration produce identical checkpoints');
 let r=await A.commitAction(storage,0,{type:'enter-biome',biomeId:'r01-b01'},200);
 assert.equal(r.candidate.revision,1);
 r=await A.commitAction(storage,1,{type:'combat-clear',event:{floor:1,milestone:'regular'}},200);
 assert.equal(r.firstClear.id,'expanded-floor-0001');A=boot();
 c=await A.loadCandidate(storage);assert.deepEqual(plain(c),plain(r.candidate));
 console.log('PASS bundle simulated reload and exact original export');
 const before=storage.getItem(M.ALPHA_KEY);fail=true;
 await assert.rejects(()=>A.commitAction(storage,2,{type:'combat-clear',event:{floor:2,milestone:'regular'}},200),/quota/);
 assert.equal(storage.getItem(M.ALPHA_KEY),before);fail=false;
 r=await A.commitAction(storage,2,{type:'combat-clear',event:{floor:2,milestone:'regular'}},200);
 assert.equal(r.firstClear.id,'expanded-floor-0002');
 r=await A.commitAction(storage,3,{type:'combat-clear',event:{floor:2,milestone:'regular'}},200);
 assert.equal(r.changed,false);assert.equal(r.firstClear,null);
 console.log('PASS bundle simulated quota failure, recovery and replay');
 const another=boot();
 await A.commitAction(storage,3,{type:'return-legacy'},200);
 await assert.rejects(()=>another.commitAction(storage,3,{type:'enter-biome',biomeId:'r01-b01'},200),/Stale/);
 assert.equal(storage.getItem(M.OLD_KEY),raw);assert.equal(storage.getItem('everforge01-v0.4.2-backup'),'backup');
 // Both contexts request the same revision; simulated origin lock serializes writes.
 const race=await Promise.allSettled([
  A.commitAction(storage,4,{type:'enter-biome',biomeId:'r01-b01'},200),
  another.commitAction(storage,4,{type:'enter-biome',biomeId:'r01-b02'},400)
 ]);
 assert.equal(race.filter(x=>x.status==='fulfilled').length,1);
 assert.equal(race.filter(x=>x.status==='rejected').length,1);
 assert.match(race.find(x=>x.status==='rejected').reason.message,/Stale/);
 assert.equal((await A.loadCandidate(storage)).revision,5);
 const noLock=boot(false);
 assert.deepEqual(plain(await noLock.loadCandidate(storage)),plain(await A.loadCandidate(storage)));
 await assert.rejects(()=>noLock.commitAction(storage,5,{type:'return-legacy'},200),/Web Locks unavailable/);
 console.log('PASS simulated exclusive lock serializes competing writes; absent Web Locks fail closed');
 const persisted=storage.getItem(M.ALPHA_KEY);data.set(M.OLD_KEY,raw+' ');
 await assert.rejects(()=>A.migrateFromStorage(storage),/changed/);
 assert.equal(storage.getItem(M.ALPHA_KEY),persisted);
 console.log('PASS bundle stale revision and changed-source conflict preserve original checkpoint');
 console.log('TOTAL 5 sandbox bundle suites passed; not real browser or Safari');
})().catch(e=>{console.error(e);process.exitCode=1});
