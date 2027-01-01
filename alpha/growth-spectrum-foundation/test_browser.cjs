'use strict';
// Optional real-browser gate; requires playwright and installed Chromium.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {legacyFixture,KEY}=require('./harness.cjs');
let chromium;try{({chromium}=require('playwright'))}catch{({chromium}=require('playwright-core'))}
const html=fs.readFileSync(path.join(__dirname,'index.html'));let server,browser;
(async()=>{
 server=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html)});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox'],headless:true});
 const ctx=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 const url='http://127.0.0.1:'+server.address().port+'/';await p.goto(url);await p.getByRole('button',{name:'Choose Sword'}).click();await p.getByRole('button',{name:'Start combat',exact:true}).click();await p.waitForTimeout(500);await p.getByRole('button',{name:'Pause',exact:true}).click();assert.equal(await p.evaluate(()=>s.chosen),true);assert(await p.getByText('Tier I · Common',{exact:true}).count()>0);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const second=await ctx.newPage();await second.goto(url);await second.getByText(/already open in another tab/).waitFor();assert.equal(await second.evaluate(()=>typeof globalThis.AlphaSession),'undefined');await second.close();
 // Set import input via actual upload. Initial export is synthetic.
 await p.evaluate(()=>setTab('save'));await p.locator('input[type=file]').setInputFiles({name:'synthetic-legacy.json',mimeType:'application/json',buffer:Buffer.from(legacyFixture(81,80))});
 await p.waitForFunction(()=>s.pilotWorld.route==='legacy');await p.getByRole('button',{name:/Ironroot Mines/}).click();assert.equal(await p.evaluate(()=>s.floor),201);
 await p.getByRole('button',{name:/Ashen Barrens/}).click();assert.equal(await p.evaluate(()=>s.floor),401);
 await p.getByRole('button',{name:/Frostveil Ruins/}).click();assert.equal(await p.evaluate(()=>s.floor),601);
 await p.getByRole('button',{name:/Hollow Citadel/}).click();assert.equal(await p.evaluate(()=>s.floor),801);assert(await p.getByText(/Realm I: 0\/1000 actual clears/).isVisible());
 await p.getByRole('button',{name:'Return to original expedition'}).click();assert.equal(await p.evaluate(()=>s.floor),81);
 const snap=await p.evaluate(()=>localStorage.getItem('everforge-alpha-growth-spectrum-a4ab-v1'));await p.reload();await p.waitForFunction(()=>typeof s!=='undefined'&&s.pilotWorld.route==='legacy');const old=JSON.parse(snap);assert.equal(await p.evaluate(()=>s.gold),old.gold);assert.equal(await p.evaluate(()=>s.alphaOrigin.originalExport),old.alphaOrigin.originalExport);assert.equal(await p.evaluate(()=>localStorage.getItem('everforge01')),null);assert.deepEqual(errors,[]);
 console.log('PASS actual Chromium mobile-width combat controls, exclusive two-tab lock, file import, route switching and reload; production key untouched')
})().catch(e=>{console.error(String(e).slice(0,2000));process.exitCode=1}).finally(async()=>{if(browser)await browser.close();if(server)await new Promise(r=>server.close(r))})
