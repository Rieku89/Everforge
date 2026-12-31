/* Local-only Chromium mobile viewport smoke, real DOM, localStorage and Web Locks.
   No production calls or real player data. Use node browser_smoke.cjs [candidate]. */
const {chromium}=require('playwright'), http=require('http'),fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||__dirname+'/index.html');
const server=http.createServer((q,r)=>{r.writeHead(200,{'Content-Type':q.url==='/'?'text/html; charset=utf-8':'text/plain'});r.end(q.url==='/'?html:'')});
let count=0;
function check(name,x){assert.ok(x,name);console.log('PASS '+name);count++}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const page=await ctx.newPage();let errors=[];page.on('pageerror',err=>errors.push(err.message));page.on('dialog',d=>d.accept());
  await page.goto(url);await page.getByRole('button',{name:'Choose Sword',exact:true}).waitFor();
  check('Secure local origin exposes real Web Locks',await page.evaluate(()=>isSecureContext&&!!navigator.locks&&efOwner&&saveLock===''));
  await page.getByRole('button',{name:'Choose Sword',exact:true}).click();
  check('Starter choice persists to real browser storage',await page.evaluate(()=>JSON.parse(localStorage.getItem('everforge01')).items[0].name==='Rusty Sword'));
  await page.getByRole('button',{name:'Start combat',exact:true}).click();
  await page.waitForFunction(()=>!!s.enemy);
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  await page.getByRole('button',{name:'Enemy details',exact:true}).click();
  check('Real combat and encounter detail render after pause',await page.locator('.enemy-info').first().isVisible()&&await page.evaluate(()=>!s.running&&!!s.enemy));
  for(const name of ['Equipment','Merchant','Relics','Bestiary','Journal','Save']){await page.getByRole('button',{name,exact:true}).first().click();check('Mobile navigation: '+name,await page.locator('#panel-'+name.toLowerCase()).isVisible())}
  for(const w of [320,390,430,1024]){
   await page.setViewportSize({width:w,height:844});let ok=true;
   for(const name of ['Equipment','Merchant','Relics','Bestiary','Journal','Save']){
    await page.getByRole('button',{name,exact:true}).first().click();
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
    if(overflow){console.log('OVERFLOW '+w+' '+name);ok=false}
   }
   check('No document-level horizontal overflow at '+w+'px',ok);
  }
  const original=await page.evaluate(()=>localStorage.getItem('everforge01'));const old=JSON.parse(original);
  const p2=await ctx.newPage();await p2.goto(url);await p2.getByText('Save protection',{exact:true}).waitFor();
  check('Actual second tab cannot obtain writer lock',await p2.evaluate(()=>saveLock==='busy'&&!efOwner));
  check('Second tab preserved exact primary bytes',await p2.evaluate(()=>localStorage.getItem('everforge01'))===original);
  await p2.close();
  const bad=JSON.parse(original);bad.enemy.atk='invalid';
  await page.getByRole('button',{name:'Save',exact:true}).first().click();
  await page.locator('input[type=file]').first().setInputFiles({name:'corrupt.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bad))});
  await page.waitForFunction(()=>notice.includes('Invalid save'));
  check('Corrupted file import is rejected through actual DOM input',await page.evaluate(()=>localStorage.getItem('everforge01'))===original);
  // Valid file import checks exact previous stored state, pauses, and retains IDs.
  const valid=structuredClone(old);valid.gold+=77;
  await page.locator('input[type=file]').first().setInputFiles({name:'valid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(valid))});
  await page.waitForFunction(()=>notice.includes('Save imported'));
  check('Valid file import preserves physical gear and backup',await page.evaluate(({gold,ids,original})=>s.gold===gold&&!s.running&&JSON.stringify(s.items.map(i=>i.itemId))===JSON.stringify(ids)&&localStorage.getItem('everforge01-pre-foundation-import')===original,{gold:valid.gold,ids:old.items.map(i=>i.itemId),original}));
  await page.reload();await page.waitForFunction(()=>efOwner&&!saveLock&&s?.chosen);
  check('Reload retains imported gold and physical IDs',await page.evaluate(({gold,ids})=>s.gold===gold&&JSON.stringify(s.items.map(i=>i.itemId))===JSON.stringify(ids),{gold:valid.gold,ids:old.items.map(i=>i.itemId)}));
  // Test a corrupted primary in an isolated new browser context, not in the valid session.
  const recovery=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const q=await recovery.newPage();q.on('pageerror',e=>errors.push(e.message));q.on('dialog',d=>d.accept());await q.addInitScript(raw=>{if(!localStorage.getItem('everforge01'))localStorage.setItem('everforge01',raw)},JSON.stringify(bad));
  await q.goto(url);await q.getByText('Save protection',{exact:true}).waitFor();
  check('Corrupt primary displays recovery and retains exact bytes',await q.evaluate(raw=>saveLock==='recovery'&&localStorage.getItem('everforge01')===raw,JSON.stringify(bad)));
  await q.locator('input[type=file]').setInputFiles({name:'recovery.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(valid))});
  await q.waitForFunction(()=>!saveLock&&s?.chosen);
  check('Real recovery UI restores a valid file without resetting account',await q.evaluate(gold=>s.gold===gold&&!s.running,valid.gold));
  await recovery.close();
  check('No uncaught DOM or script exceptions',errors.length===0);
  console.log('Summary: '+count+' passed, 0 failed.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
