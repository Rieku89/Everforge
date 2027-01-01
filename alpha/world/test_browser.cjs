'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const {createCandidate,OLD_KEY,ALPHA_KEY}=require('./migration.cjs');
const raw=fs.readFileSync(path.join(__dirname,'fixtures/v0.4.3-synthetic.json'),'utf8');
const bundle=fs.readFileSync(path.join(__dirname,'world-browser.js'));
let server,browser;
(async()=>{
 server=http.createServer((req,res)=>{
  if(req.url==='/world-browser.js'){res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8'});res.end(bundle)}
  else if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end('<!doctype html><meta charset="utf-8"><script src="/world-browser.js"></script><title>Everforge alpha storage harness</title>')}
  else{res.writeHead(404);res.end()}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox'],headless:true});
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const page=await context.newPage();await page.goto(url);
 assert.equal(await page.evaluate(()=>!!globalThis.crypto?.subtle),true);
 const initial=await page.evaluate(async({raw,oldKey})=>{
  localStorage.setItem(oldKey,raw);localStorage.setItem('everforge01-v0.4.2-backup','legacy backup');
  const A=globalThis.EverforgeAlphaWorld;
  return A.migrateFromStorage(localStorage);
 },{raw,oldKey:OLD_KEY});
 assert.deepEqual(initial,createCandidate(raw));
 console.log('PASS Chromium Web Crypto digest and migration match Node byte-for-byte');
 const action=async(rev,action,cap=200)=>page.evaluate(({rev,action,cap})=>EverforgeAlphaWorld.commitAction(localStorage,rev,action,cap),{rev,action,cap});
 let r=await action(0,{type:'enter-biome',biomeId:'r01-b01'});
 assert.equal(r.candidate.revision,1);
 r=await action(1,{type:'combat-clear',event:{floor:1,milestone:'regular'}});
 assert.equal(r.firstClear.id,'expanded-floor-0001');assert.equal(r.candidate.revision,2);
 await page.reload();
 const persisted=await page.evaluate(async()=>EverforgeAlphaWorld.loadCandidate(localStorage));
 assert.deepEqual(persisted,r.candidate);
 assert.equal(await page.evaluate(async()=>EverforgeAlphaWorld.exportOriginal(await EverforgeAlphaWorld.loadCandidate(localStorage))),raw);
 console.log('PASS Chromium actual localStorage transition, reload and exact rollback export');
 const before=await page.evaluate(key=>localStorage.getItem(key),ALPHA_KEY);
 const failure=await page.evaluate(async()=>{
  const original=Storage.prototype.setItem;
  Storage.prototype.setItem=function(){throw new DOMException('simulated full storage','QuotaExceededError')};
  try{await EverforgeAlphaWorld.commitAction(localStorage,2,{type:'combat-clear',event:{floor:2,milestone:'regular'}},200);return 'unexpected success'}
  catch(e){return e.name}finally{Storage.prototype.setItem=original}
 });
 assert.equal(failure,'QuotaExceededError');assert.equal(await page.evaluate(key=>localStorage.getItem(key),ALPHA_KEY),before);
 r=await action(2,{type:'combat-clear',event:{floor:2,milestone:'regular'}});
 assert.equal(r.firstClear.id,'expanded-floor-0002');
 const replay=await action(3,{type:'combat-clear',event:{floor:2,milestone:'regular'}});
 assert.equal(replay.changed,false);assert.equal(replay.firstClear,null);
 console.log('PASS Chromium failed write, retry and duplicate event idempotence');
 const other=await context.newPage();await other.goto(url);
 const snap=await other.evaluate(()=>EverforgeAlphaWorld.loadCandidate(localStorage));assert.equal(snap.revision,3);
 r=await action(3,{type:'return-legacy'});assert.equal(r.candidate.revision,4);
 const stale=await other.evaluate(async()=>{
  try{await EverforgeAlphaWorld.commitAction(localStorage,3,{type:'enter-biome',biomeId:'r01-b01'},200);return 'unexpected success'}
  catch(e){return e.message}
 });
 assert.match(stale,/Stale/);assert.equal(await page.evaluate(key=>localStorage.getItem(key),OLD_KEY),raw);
 assert.equal(await page.evaluate(()=>localStorage.getItem('everforge01-v0.4.2-backup')),'legacy backup');
 assert.deepEqual(r.candidate.account,JSON.parse(raw));assert.equal(r.candidate.world.route,'legacy');
 console.log('PASS Chromium sequential second-tab stale revision rejected; original save and backup untouched');
 const state=await page.evaluate(key=>localStorage.getItem(key),ALPHA_KEY);
 await page.evaluate(({key,raw})=>localStorage.setItem(key,raw+' '),{key:OLD_KEY,raw});
 const conflict=await page.evaluate(async()=>{
  try{await EverforgeAlphaWorld.migrateFromStorage(localStorage);return 'unexpected success'}
  catch(e){return e.message}
 });
 assert.notEqual(conflict,'unexpected success');
 assert.equal(await page.evaluate(key=>localStorage.getItem(key),ALPHA_KEY),state);
 console.log('PASS Chromium modified legacy source blocked without overwriting alpha checkpoint');
 console.log('TOTAL 5 Chromium integration suites passed (390x844 harness; no gameplay UI)');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();if(server)await new Promise(resolve=>server.close(resolve))});
