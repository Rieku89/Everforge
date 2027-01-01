'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto'),{context,legacyFixture,KEY}=require('./harness.cjs');
const html=fs.readFileSync(require('node:path').join(__dirname,'index.html'),'utf8'),boot=html.split('<script id="alphaBoot">')[1].split('</script>')[0];
function mockBoot({storage=new Map(),locks,crypto=webcrypto}={}){
 let app={textContent:''},started=0,opts;
 const ctx=vm.createContext({console,TextEncoder,crypto,navigator:{locks:locks&&{request:(key,o,callback)=>{opts={key,...o};return locks.request(key,o,callback)}}},localStorage:{getItem:k=>storage.get(k)??null},document:{getElementById:k=>k==='app'?app:{textContent:'mock actual game'},createElement:()=>({}),body:{appendChild(){started++}}}});
 const promise=vm.runInContext(boot,ctx);return {ctx,app,promise,started:()=>started,opts:()=>opts}
}
(async()=>{
 const shared={held:false,async request(k,o,cb){assert.equal(k,KEY);assert.equal(o.mode,'exclusive');assert.equal(o.ifAvailable,true);if(this.held)return cb(null);this.held=true;return cb({name:k})}};
 const first=mockBoot({locks:shared});await new Promise(r=>setImmediate(r));assert.equal(first.started(),1);assert.equal(first.ctx.AlphaSession.locked,true);assert.equal(first.ctx.AlphaSession.verifiedRaw,null);
 const second=mockBoot({locks:shared});await second.promise;assert.equal(second.started(),0);assert.match(second.app.textContent,/already open/);
 const absent=mockBoot({});await absent.promise;assert.equal(absent.started(),0);assert.match(absent.app.textContent,/Web Locks/);
 const c=context();c.ev('globalThis.raw='+JSON.stringify(legacyFixture()));assert(await c.ev('importSave({text:()=>Promise.resolve(raw)})'));
 const storage=new Map([[KEY,JSON.stringify({...c.saved(),alphaOrigin:{...c.saved().alphaOrigin,hash:'a'.repeat(64)}})]]);
 const bad=mockBoot({storage,locks:{request:async(k,o,cb)=>cb({name:k})}});await bad.promise;assert.equal(bad.started(),0);assert.match(bad.app.textContent,/checksum mismatch/);
 console.log('PASS boot lock granted only to first simulated tab; second tab and unavailable lock fail closed; tampered original backup rejected before gameplay');
 console.log('TOTAL 4 mocked browser boot checks passed; actual Web Locks behavior still requires Chromium/Safari')
})().catch(e=>{console.error(e);process.exitCode=1})
