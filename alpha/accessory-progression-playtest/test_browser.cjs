const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
const server=http.createServer((req,res)=>{const f=path.join(__dirname,req.url==='/'?'index.html':req.url.split('?')[0]);if(!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end()}res.setHeader('Content-Type',f.endsWith('.html')?'text/html':f.endsWith('.css')?'text/css':f.endsWith('.json')?'application/json':'image/png');res.end(fs.readFileSync(f))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+server.address().port);await p.waitForFunction(()=>typeof choose==='function');await p.evaluate(()=>{choose('Sword');s.gold=20000;s.materials.CopperDust=100;s.materials.PolishedQuartz=100;s.materials.Fabric=100;s.materials.Fiber=100;s.pilotWorld.clearedThrough={'r01-b01':60};s.pilotWorld.position={floor:61,mode:'push'};syncPosition();save()});
 await p.getByRole('button',{name:'Merchant',exact:true}).click();
 // select by label as rendered.
 await p.locator('select').filter({has:p.locator('option[value="Tier I accessories"]')}).selectOption('Tier I accessories');
 await p.getByRole('button',{name:'Buy signature · 100g'}).click();await p.getByRole('button',{name:'Craft Common · 100g'}).click();
 await p.getByRole('button',{name:'Equipment',exact:true}).click();await p.getByRole('button',{name:'Equip Ring I',exact:true}).click();
 assert.equal(await p.locator('[data-slot="accessory-ring-1"]').innerText().then(v=>v.includes('Ducat')),true);
 assert.equal(await p.locator('[data-slot]').count(),13);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 await p.evaluate(()=>{buySignature('EF-ACC-R-T1-02');craftAccessory('EF-ACC-R-T1-02');equipAccessory(s.selected,2);setTab('equipment');save()});assert.match(await p.locator('[data-slot="accessory-ring-2"]').innerText(),/Honeycomb/);
 await p.evaluate(()=>{setTab('equipment');s.running=true;save()});await p.waitForTimeout(700);assert.equal(await p.locator('#combat').isVisible(),false);await p.evaluate(()=>{s.running=false;save()});
 await p.reload();await p.waitForFunction(()=>typeof choose==='function');await p.getByRole('button',{name:'Equipment',exact:true}).click();
 assert.match(await p.locator('[data-slot="accessory-ring-1"]').innerText(),/Ducat/);assert.match(await p.locator('[data-slot="accessory-ring-2"]').innerText(),/Honeycomb/);assert.deepEqual(errors,[]);console.log('PASS Chromium 390px mobile — actual shop selection and craft clicks, equip, 13 slots, no horizontal overflow, combat isolated, reload preserved both rings, no JS errors');
}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
