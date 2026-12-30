/* Local-only smoke suite. No real user account or production writes.
 * Usage: node foundation_smoke.cjs /path/to/verified/index.html
 * Requires Playwright and a local Chromium. */
const fs=require('node:fs'), assert=require('node:assert/strict'), {chromium}=require('playwright');
const html=fs.readFileSync(process.argv[2],'utf8');
let passed=0, failed=0, findings=0;
const check=(name,condition)=>{if(!condition){failed++;console.log('FAIL '+name)}else{passed++;console.log('PASS '+name)}};
const finding=(name,condition)=>{if(condition){findings++;console.log('REPRODUCED '+name)}else console.log('NOT REPRODUCED '+name)};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
 let errors=[];
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());
  if(u.hostname!=='everforge.test')return route.abort();
  if(u.pathname==='/version.json')return route.fulfill({json:{version:'0.4.3',revision:0}});
  return route.fulfill({contentType:'text/html',body:html});
 });
 const ev=(code)=>page.evaluate(code);
 await page.goto('http://everforge.test/');
 await page.getByRole('button',{name:'Choose Sword',exact:true}).click();
 check('Choose Sword through UI',await ev('s.chosen && s.items[0].family==="Sword"'));
 await page.getByRole('button',{name:'Start combat',exact:true}).click();
 await page.waitForTimeout(450);
 check('Start combat advances runtime',await ev('s.running && s.time>0'));
 await page.getByRole('button',{name:'Pause',exact:true}).click();
 check('Pause combat',await ev('!s.running'));
 check('Saved chosen weapon',await ev('JSON.parse(localStorage.getItem("everforge01")).items[0].family==="Sword"'));
 for(const [w,h] of [[320,640],[390,844],[844,390],[1280,800]]){
  await page.setViewportSize({width:w,height:h});
  for(const tab of ['Equipment','Merchant','Relics','Bestiary','Journal','Save']){
   await page.getByRole('button',{name:tab,exact:true}).first().click();
   check(w+'×'+h+' '+tab+' fits viewport',await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
  }
 }
 await ev('s=fresh("Sword");s.chosen=true;s.running=true; Math.random=()=>0.4; for(let n=0;n<1500;n++)tick(.2); s.running=false;save();render()');
 check('Seeded combat grants kills, gold and weapon XP',await ev('s.kills>0 && s.gold>50 && (s.items[0].xp>0||s.items[0].level>0)'));
 check('Combat analytics recorded time',await ev('s.efficiency.runMs>0'));
 await ev('s.cleared=5;s.floor=6;s.running=false;farm(3);s.running=false;save();render()');
 check('Cleared floor farming',await ev('s.floor===3 && s.mode==="farm"'));
 await ev('farm(6)');
 check('Uncleared floor blocked',await ev('s.floor===3 && !s.running'));
 await ev('push();s.running=false;save();render()');
 check('Push resumes next frontier',await ev('s.floor===6 && s.mode==="push"'));
 await ev('s=fresh("Sword");s.chosen=true;s.selected=0;s.items[0].sp=4;s.materials.Ore=4;synth("Ore",2)');
 check('Synthesis consumes exact material and SP',await ev('s.items[0].sp===2 && s.materials.Ore===2 && stat(s.items[0],"Attack")===4'));
 await ev('s.items[0].level=5;s.items[0].stats.Smash=12;s.gold=500;s.cores=1;evolve(0)');
 check('Evolution preserves identity and charges existing cost',await ev('s.items[0].grade===1 && s.items[0].identity==="Smash" && s.items[0].level===0 && s.gold===250 && s.cores===0'));
 await ev('s.items.push(Object.assign(item("Donor","weapon","Sword"),{level:5,stats:{Attack:20}}));s.selected=3;save();');
 check('Unequipped donor eligible',await ev('canDonor(3)'));
 await ev('spectrum(3)');
 check('Spectrum donor consumed once, crystal retained',await ev('s.items.length===3 && s.crystals.length===1'));
 await ev('s.selected=0;s.items[0].sp=5;transfer(0,"Attack")');
 check('Transfer uses matching category and capacity',await ev('s.crystals.length===0 && s.items[0].sp===4 && stat(s.items[0],"Attack")>4'));
 await ev('s.gold=321;s.running=false;save();render();setTab("save")');
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export save',exact:true}).click();const dl=await download; const json=fs.readFileSync(await dl.path());
 check('Actual export downloaded valid save',JSON.parse(json).gold===321);
 await ev('s.gold=1;save();render()');
 await page.locator('input[type=file]').setInputFiles({name:'test.json',mimeType:'application/json',buffer:json});
 await page.waitForFunction('s.gold===321');
 check('Actual import restores exported save, paused',await ev('s.gold===321 && !s.running'));
 await page.reload();
 check('Reload preserves imported progression',await ev('s.gold===321 && s.items[0].grade===1'));
 await ev('s=fresh("Hammer");s.chosen=true;s.cleared=3;s.floor=1;s.mode="farm";s.running=true;s.items[0].stats.Attack=30;save();let offline=JSON.parse(localStorage.getItem("everforge01"));offline.savedAt=Date.now()-120000;localStorage.setItem("everforge01",JSON.stringify(offline))');
 await page.reload();
 check('Offline boot simulates elapsed combat',await ev('s.kills>0 && s.efficiency.runMs>=119000 && s.efficiency.runMs<=122000'));
 check('Offline report opens',await page.locator('#offlineDialog').evaluate(d=>d.open));
 await ev('s.running=false;save();document.getElementById("offlineDialog").close()');
 await ev('s=fresh("Bracelet");s.chosen=true;s.gold=777;save();let old=JSON.parse(localStorage.getItem("everforge01"));delete old.efficiency;localStorage.setItem("everforge01",JSON.stringify(old))');
 await page.reload();
 check('Synthetic pre-analytics save migrates without gold/gear loss',await ev('s.gold===777 && s.items[0].family==="Bracelet" && s.efficiency.schema===1 && !s.efficiency.complete'));
 check('Pre-analytics backup retained',await ev('JSON.parse(localStorage.getItem("everforge01-v0.4.2-backup")).gold===777'));
 await ev('s=fresh("Sword");s.chosen=true;s.cleared=20;s.floor=21;s.gold=1000;s.items[0].sp=10;s.materials.Ore=10;save();');
 check('Prestige succeeds',await ev('performPrestige()'));
 check('Prestige retains resources and gear',await ev('s.gold===1000 && s.items[0].sp===10 && s.prestige.count===1 && !s.running && s.prestige.relics>0'));
 check('Prestige backup includes previous frontier',await ev('JSON.parse(localStorage.getItem("everforge01-preprestige")).cleared===20'));
 await ev('s=fresh("Sword");s.chosen=true;s.items[0].sp=5;s.materials.Ore=5;save(); window.realSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="everforge01")throw new DOMException("Injected failure","QuotaExceededError");return window.realSetItem.call(this,k,v)};synth("Ore",1)');
 finding('Synthesis mutates in memory despite failed save',await ev('s.items[0].sp===4 && JSON.parse(localStorage.getItem("everforge01")).items[0].sp===5'));
 await ev('Storage.prototype.setItem=window.realSetItem;s=fresh("Sword");s.chosen=true;s.items.push(Object.assign(item("Donor","weapon","Sword"),{level:5,stats:{Attack:20}}));save();Storage.prototype.setItem=function(k,v){if(k==="everforge01")throw new DOMException("Injected failure","QuotaExceededError");return window.realSetItem.call(this,k,v)};spectrum(3)');
 finding('Spectrumization consumes donor in memory despite failed save',await ev('s.items.length===3 && JSON.parse(localStorage.getItem("everforge01")).items.length===4'));
 await ev('Storage.prototype.setItem=window.realSetItem;s=fresh("Sword");s.chosen=true;s.items[0].sp=5;s.crystals=[{name:"Donor",cat:"weapon",stats:{Attack:7},abilities:{}}];save();Storage.prototype.setItem=function(k,v){if(k==="everforge01")throw new DOMException("Injected failure","QuotaExceededError");return window.realSetItem.call(this,k,v)};transfer(0,"Attack")');
 finding('Crystal transfer mutates despite failed save',await ev('s.crystals.length===0 && JSON.parse(localStorage.getItem("everforge01")).crystals.length===1'));
 await ev('Storage.prototype.setItem=window.realSetItem;s=fresh("Sword");s.chosen=true;s.cleared=20;s.floor=21;save();Storage.prototype.setItem=function(k,v){if(k==="everforge01")throw new DOMException("Injected failure","QuotaExceededError");return window.realSetItem.call(this,k,v)};');
 check('Prestige cancels on storage failure',await ev('performPrestige()===false && s.cleared===20 && s.prestige.count===0'));
 await ev('Storage.prototype.setItem=window.realSetItem;save();setTab("save");checkUpdate()');
 check('Current version not offered as update',await ev('!updateReady'));
 check('No uncaught page errors: '+errors.join(' | '),errors.length===0);
 console.log('Summary: '+passed+' passed, '+failed+' failed, '+findings+' reproduced defects.');
 process.exitCode=failed?1:0;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
