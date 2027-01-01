'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),E=require('../realm-one-complete/encounters.cjs');
const root=__dirname,baseline=fs.readFileSync(path.join(root,'../../releases/v0.4.3/index.html'),'utf8');
if(crypto.createHash('sha256').update(baseline).digest('hex')!=='9605de43c00965cfb7c965898d8ed390e9d4bd6105f3ac66afcab60755d6e0bc')throw Error('Baseline changed');
const sources={'../world/registry.json':'../world/registry.json','../world/world.cjs':'../world/world.cjs','../world/progression.cjs':'../world/progression.cjs','../world/legacy-core.cjs':'../world/legacy-core.cjs','./account.cjs':'./account.cjs','./registry.cjs':'./registry.cjs','./runtime-registry.json':'./runtime-registry.json','./trial.cjs':'./trial.cjs','./trial-balance.json':'./trial-balance.json'};
const modules=Object.entries(sources).map(([key,p])=>JSON.stringify(key)+':function(require,module,exports){\n'+(p.endsWith('.json')?'module.exports='+JSON.stringify(JSON.parse(fs.readFileSync(path.join(root,p),'utf8')))+';':fs.readFileSync(path.join(root,p),'utf8'))+'\n}').join(',');
const bundle=`const AlphaDomain=(()=>{const modules={${modules}},cache={};function load(id){if(cache[id])return cache[id].exports;const m=cache[id]={exports:{}};modules[id](n=>load(n.startsWith('../world/')?n:id.startsWith('../world/')&&n.startsWith('./')?'../world/'+n.slice(2):n),m,m.exports);return m.exports}return {Account:load('./account.cjs'),WorldProgress:load('../world/progression.cjs'),WorldTopology:load('../world/world.cjs'),EquipmentRegistry:load('./registry.cjs'),Trial:load('./trial.cjs')}})();const {Account,WorldProgress,WorldTopology,EquipmentRegistry,Trial}=AlphaDomain;`;
let html=baseline;const runtime=fs.readFileSync(path.join(root,'runtime.cjs'),'utf8')+'\n'+fs.readFileSync(path.join(root,'registry-ui.cjs'),'utf8');
function replace(a,b){if(html.split(a).length!==2)throw Error('Expected unique anchor '+a.slice(0,130));html=html.replace(a,()=>b)}
function segment(a,b,body){const i=html.indexOf(a),j=html.indexOf(b,i);if(i<0||j<=i)throw Error('Missing segment '+a);html=html.slice(0,i)+body+html.slice(j)}
function replaceAll(a,b){if(!html.includes(a))throw Error('Missing anchor '+a);html=html.split(a).join(b)}
html=html.replace(/<link rel="apple-touch-icon"[^>]*>/g,'').replace(/<link rel="icon"[^>]*>/g,'').replace(/<link rel="manifest"[^>]*>/g,'');
replace('<title>Everforge v0.4.3 · Forge Analytics</title>','<title>Everforge — Equipment foundation candidate</title>');
replace('.farm-row select{flex:0 0 auto}', '.farm-row select,.farm-row input{flex:0 0 auto}.farm-row input{width:84px;min-height:44px;border:1px solid #3b5358;border-radius:9px;padding:8px;background:#18252b;color:var(--ink);font:inherit}');
replace('<span class="build-label">v0.4.3</span>','<span class="build-label">A3a/b · Equipment foundation</span>');
replace('<p class="brand-subtitle">The Forgotten Frontier</p>','<p class="brand-subtitle">Isolated test · no production writes</p>');
replace('<script>','<script type="text/plain" id="alphaGame">\n'+bundle+'\nlet storageBlocked=false,batch=false,importing=false,lastRaw=null;\n');
const a=baseline.indexOf('const mobs='),b=baseline.indexOf('function profile(e)',a),legacy=baseline.slice(a,b);
const tableExports='return {MAX_FLOOR,mobs,pools,counts,bosses,affinities,realmTwoMagic,biome,regularHP,regularATK,regularXP,regularGold};';
segment('const mobs=','function profile(e)',`const LegacyTables=(()=>{${legacy}\n${tableExports}})();\nconst ExpandedTables=(()=>{${E.declarations()}\n${tableExports}})();\nlet MAX_FLOOR,mobs,pools,counts,bosses,affinities,realmTwoMagic,biome,regularHP,regularATK,regularXP,regularGold;selectTables('expanded');\n`);
replace("function lifetimeCleared(){return Math.max(s.cleared,s.prestige.lifetime)}","");
replace('function runEarned(){return Math.max(0,s.cleared-s.prestige.startFloor+1)}','function runEarned(){return expanded()?expandedTotal():Math.max(0,s.cleared-s.prestige.startFloor+1)}');
replace("<b>Floor ${lifetimeCleared()}</b><small class=\"block\">Lifetime cleared</small>","<b>${routeLifetime()}</b><small class=\"block\">${expanded()?'Expanded clears':'Legacy lifetime cleared'}</small>");
replace("<h3>Start a new run</h3><p>Run frontier: ${s.cleared} · Floors actually cleared this run: ${runEarned()}</p>","<h3>Optional legacy prestige</h3><p>${expanded()?'Expanded prestige is not implemented; permanent clears are retained.':'Run frontier: '+s.cleared+' · Floors actually cleared this run: '+runEarned()}</p>");
replace('function prestigeReward(){return s.cleared>=20','function prestigeReward(){return !expanded()&&s.cleared>=20');
replace('Math.floor(lifetimeCleared()*(.5+.01*artifactLevel(\'compass\')))','Math.floor(s.prestige.lifetime*(.5+.01*artifactLevel(\'compass\')))');
replace('function prestigeBlock(){','function legacyPrestigeBlock(){');
segment('function performPrestige(){','function confirmPrestige()', '');
segment('function exportMasteryBackup(){','function relicUI()', '');
segment('function exportEfficiencyBackup(){','function fresh(', '');
replace('function fresh(f=\'Sword\'){return initEfficiency(initPrestige(','function fresh(f=\'Sword\'){return Account.newAccount(initEfficiency(initPrestige(');
replace("selected:0}),true)};","selected:0}),true))};");
segment('let s;try{s=JSON.parse(localStorage.getItem(','let away=s.savedAt;',`let s;try{lastRaw=localStorage.getItem(Account.KEY);if(lastRaw!==globalThis.AlphaSession?.verifiedRaw)throw Error('Candidate changed before startup');s=lastRaw===null?fresh():Account.validate(JSON.parse(lastRaw));selectTables(activeRoute())}catch(e){document.getElementById('app').textContent='Candidate save unavailable. No data overwritten: '+e.message;throw e}\n`);
replace('let updateStatus="Version 0.4.3"','let updateStatus="Isolated candidate · updates disabled"');
segment('function save(){','function log(t)', '');
replace('function reward(){','function baseReward(){');
replace("let firstBoss=e.boss&&s.mode==='push'&&s.floor>lifetimeCleared()","let firstBoss=e.boss&&s.mode==='push'&&(expanded()?!actualFarmable(s.floor):s.floor>s.prestige.lifetime)");
replace('s.prestige.lifetime=Math.max(s.prestige.lifetime,s.cleared);','if(!expanded())s.prestige.lifetime=Math.max(s.prestige.lifetime,s.cleared);');
replace("if(s.floor===20)log('Verdant Hollow complete! Ironroot Mines unlocked.');if(s.floor%20===0&&s.floor>=40)log(biome(s.floor)+' complete!');if(s.floor===100)log('First realm complete! The Shattered Expanse unlocked.');","if(!expanded()){if(s.floor===20)log('Verdant Hollow complete! Ironroot Mines unlocked.');if(s.floor%20===0&&s.floor>=40)log(biome(s.floor)+' complete!');if(s.floor===100)log('First realm complete! The Shattered Expanse unlocked.')}");
replace("log('Second realm complete!')","log(expanded()?'Expanded content boundary reached.':'Original second realm complete!')");
replace("s.floor=Math.max(1,s.cleared-2);s.mode='farm';s.count=0;s.enemy=null;s.wait=5","defeatRoute()");
segment('function farm(f){','// Reconcile existing nodes',runtime+'\n');
replace("s=fresh(f);s.chosen=true;render();save()","s=fresh(f);selectTables('expanded');s.chosen=true;render();save()");
replaceAll('f<=s.cleared&&r.defeats===0','actualFarmable(f)&&r.defeats===0');
replaceAll("f>s.cleared?'","!actualFarmable(f)?'");
replace('Run frontier</span><b>${s.cleared}/${MAX_FLOOR}','Biome / run cleared</span><b>${expanded()?(s.pilotWorld.clearedThrough[WorldTopology.getFloor(s.floor).biomeId]||0):s.cleared}/200');
replace('Lifetime</span><b>${lifetimeCleared()}/${MAX_FLOOR}','Route clears</span><b>${routeLifetime()}/${MAX_FLOOR}');
replace('onclick="s.running=!s.running;save();render()"','onclick="if(!storageBlocked&&!importing){s.running=!s.running;save();render()}"');
replace("s.mode==='push'||s.cleared>=MAX_FLOOR?'disabled':''","!canPush()?'disabled':''");
segment('<div class="farm-row"><label for="farmChoice">','<div class="forecast-box">', `<div class="farm-row"><label for="farmChoice">Farm cleared floor</label><input id="farmChoice" type="number" inputmode="numeric" min="1" max="\${MAX_FLOOR}" value="\${safe(farmTarget===null?farmDefault():farmTarget)}" oninput="farmTarget=this.value" \${!hasFarmable()?"disabled":""} aria-describedby="farmRanges"><button \${!hasFarmable()?"disabled":""} onclick="farmFromInput()">Start farming</button></div><small id="farmRanges" class="block">Cleared ranges: \${safe(farmRanges())}</small><p class="notice">\${safe(notice)}</p>\n `);
replace("if(a.tagName==='SELECT'&&document.activeElement===a)continue;","if(a.tagName==='SELECT'&&document.activeElement===a)continue;if(a.tagName==='INPUT'&&a.id==='farmChoice'&&document.activeElement!==a&&a.value!==b.value)a.value=b.value;");
replace('${combatUI(e)}\n  </section>','${portalUI()}${combatUI(e)}\n  </section>');
replace('onclick="save();notice=\'Saved\';render()"','onclick="if(save())notice=\'Saved\';render()"');
for(const button of ['<button onclick="exportPrestigeBackup()">Export last pre-prestige backup</button>','<button onclick="exportExpansionBackup()">Export pre-4.1 backup</button>','<button onclick="exportMasteryBackup()">Export pre-4.2 backup</button>','<button onclick="exportEfficiencyBackup()">Export pre-4.3 backup</button>'])replace(button,'');
replace('<button onclick="exportSave()">Export save</button>','<button onclick="exportSave()">Export test save</button>${s.alphaOrigin?\'<button onclick="exportOriginal()">Export original legacy backup</button>\':\'\'}');
replace('<label>Import save <input','<label>Import legacy / previous pilot / test export (pause first) <input');
replace('Two realms: 200 floors. Mastery and realm balance are experimental.','Expanded test: Verdant Hollow through Hollow Citadel (1000 floors). Original route retained only for imported accounts. No production writes.');
// Temporary user-authorized hybrid test profile; original rates remain exact.
replace("const mats={","Object.assign(forms,Trial.forms());\nconst mats={");
replace("const abilities={","for(const f of Object.keys(Trial.balance.families))names[f]=Trial.trialName(f);const abilities={");
replace("return {name,cat,family,grade:0,level:0,xp:0,sp:0,stats:{}}","return {name,cat,family,grade:0,level:0,xp:0,sp:0,stats:{},...(cat==='weapon'&&Trial.isTrial(family)?{hybridTrial:true,generation:1}:{})}");
replace("item({Sword:'Rusty Sword',Hammer:'Wooden Mallet',Bracelet:'Copper Bracelet'}[f],'weapon',f)","item(names[f],'weapon',f)");
replace("function familyMult(w,e){let c=profile(e).classes;","function familyMult(w,e){let c=profile(e).classes;if(Trial.isTrial(w.family))return Trial.matchup(w.family,w.identity,c);");
replace("w.identity===k?w.grade*.1:0","identityContribution(w,k)");
replace("function matching(i,e){return !!i.identity&&profile(e).classes.includes(i.identity)}","function matching(i,e){return !!i.identity&&(isHybrid(i)?Trial.pair(i.family).some(k=>profile(e).classes.includes(k)):profile(e).classes.includes(i.identity))}");
replace("i.cat==='weapon'?['Smash','Beast','Exorcism']:i.cat==='armor'","i.cat==='weapon'?(isHybrid(i)?Trial.variants(i.family).map(v=>v.label):['Smash','Beast','Exorcism']):i.cat==='armor'");
replace("if(i.cat==='weapon')return id+' contribution +'+g*10+'%';","if(i.cat==='weapon')return isHybrid(i)?trialIdentityText(i,g,id):id+' contribution +'+g*10+'%';");
replace("if(i.cat==='accessory')return id+' bonus +'","if(i.cat==='accessory')return statLabel(id)+' bonus +'");
replace("stat(i,requirement(i))>=60","gradeRequirementMet(i,60)");
replace("stat(i,requirement(i))>=100","gradeRequirementMet(i,100)");
replace("if(!s.cores||stat(i,r[0])+(r[0]==='Attack'?f.base:0)<r[1])return;","if(!s.cores||!commonRequirementMet(i,j))return;");
replace("(!req||stat(i,k)>=req)","(!req||commonRequirementMet(i,j))");
replace("req?'· '+k+' '+req:''","req?'· '+commonRequirementText(i,j,req):''");
replace("requirement(i)+' 60'","gradeRequirementText(i,60)");
replace("requirement(i)+' 100'","gradeRequirementText(i,100)");
replace("Permanent identity: ${i.identity||'Unassigned'}","Permanent identity: ${safe(statLabel(i.identity||'Unassigned'))}");
replace("<h3>Choose a starting weapon</h3><div class=\"tabs\">${Object.keys(forms).map(f=>`<button onclick=\"choose('${f}')\">Choose ${f}</button>`).join('')}</div>","<h3>Choose a starting weapon</h3><div class=\"tabs\">${Object.keys(forms).filter(f=>!Trial.isTrial(f)).map(f=>`<button onclick=\"choose('${f}')\">Choose ${f}</button>`).join('')}</div><small class=\"block\">Temporary hybrid playtest starts (not final acquisition):</small><div class=\"tabs\">${Object.keys(Trial.balance.families).map(f=>`<button onclick=\"choose('${f}')\">Test ${f}</button>`).join('')}</div>");
replace("${names[f]} · 100g","${safe(names[f])} · 100g${Trial.isTrial(f)?' · trial':''}");
// User-approved terminology is display-only; ABS stays the persisted stat key.
replace('<h3>Evolution</h3><small>Optional free ability rank upgrade on evolution:</small>','<h3>Evolution</h3>${weaponRegistryUI(i)}<small>Optional free ability rank upgrade on evolution:</small>');
replace("<small>${grade} · ${role}","<small>${weaponTier(x)?weaponTier(x)+' · ':''}${grade} · ${role}");
replace("<span class=\"grade-label\">${gradeNames[i.grade]}</span>","<span class=\"grade-label\">${weaponTier(i)?weaponTier(i)+' · ':''}${gradeNames[i.grade]}</span>");
replace("aria-label=\"Equipment experience\"","aria-label=\"${i.cat==='weapon'?'Weapon EXP':'Equipment experience'}\"");
replace("${fmt(i.xp)}/${fmt(xp(i))} EXP ·","${fmt(i.xp)}/${fmt(xp(i))} ${i.cat==='weapon'?'Weapon EXP':'EXP'} ·");
replaceAll('percentage points ABS','percentage points Weapon EXP');
replaceAll("<b>${m[0]}</b>","<b>${statLabel(m[0])}</b>");
replaceAll("aria-label=\"${m[0]} attribute\"","aria-label=\"${statLabel(m[0])} attribute\"");
replaceAll("aria-label=\"${m[0]} synthesis progress\"","aria-label=\"${statLabel(m[0])} synthesis progress\"");
replaceAll("accessoryKeys.map(k=>k+' '","accessoryKeys.map(k=>statLabel(k)+' '");
replaceAll("Object.entries(preview.stats).map(([k,v])=>k+' +'","Object.entries(preview.stats).map(([k,v])=>statLabel(k)+' +'");
replaceAll(">${k} · ${identityText(i,i.grade,k)}",">${statLabel(k)} · ${identityText(i,i.grade,k)}");
replaceAll('Primary normal EXP','Primary Weapon EXP');
replaceAll('Secondary normal EXP','Secondary Weapon EXP');
replace("!i.identityPending||!identities(i)[j]","!needsIdentityChoice(i)||!identities(i)[j]");
replace("${i.identityPending?`<small>One-time free legacy selection.","${needsIdentityChoice(i)?`<small>One-time free legacy selection.");
replace('function render(){let i=','function render(){if(storageBlocked){const t=document.createElement("template");t.innerHTML=`<section class="ability"><h2>Test account paused</h2><p>Storage checkpoint failed. Reload to recover the last saved state.</p><button onclick="downloadRaw(lastRaw||JSON.stringify(s),\'everforge-last-persisted-test-save.json\')">Export last checkpoint</button><button onclick="location.reload()">Reload</button></section>`;patch(document.getElementById("app"),t.content);return}let i=');
replace('Reset account</h3><small class="block">Permanently resets the local save. Export a backup first.','Reset test account</h3><small class="block">Resets only the isolated candidate. Export a backup first.');
replace("{s=fresh();save();render()}","{if(!storageBlocked&&!importing){s=fresh();selectTables('expanded');save();render()}}");
segment('async function checkUpdate(){','function estimate()', 'function checkUpdate(){}function applyUpdate(){}\n');

const catchStart=html.lastIndexOf('function catchup(from){'),bootStart=html.indexOf('render();catchup(away);save();',catchStart);
if(catchStart<0||bootStart<0)throw Error('Original catchup anchor missing');html=html.slice(0,catchStart)+html.slice(bootStart);
replace("if(typeof location!=='undefined'&&/^https?:$/.test(location.protocol)){checkUpdate();setInterval(checkUpdate,60000)}","");
replace("if(!document.hidden&&s.running){tick(.2);render()}","if(!document.hidden&&s.running&&!importing&&!storageBlocked){tick(.2);render()}");
replace("if(!document.hidden)save()},5000)","if(!document.hidden&&!importing)save()},5000)");
// Acquire a session-duration exclusive lock before evaluating the actual classic script.
// A failed/unsupported lock means no writes and no gameplay; reload after closing the other tab.
const boot=`(async()=>{const key='everforge-alpha-equipment-a3-v1',app=document.getElementById('app');try{
 if(!navigator.locks?.request||!crypto.subtle)throw Error('Secure browser Web Locks and Web Crypto are required.');
 await navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},async lock=>{
  if(!lock){app.textContent='This test account is already open in another tab. Close that tab and reload.';return}
  const raw=localStorage.getItem(key);
  if(raw!==null){const x=JSON.parse(raw),o=x.alphaOrigin;if(o){const bytes=new TextEncoder().encode(o.originalExport),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');if(o.bytes!==bytes.length||o.hash!==hash)throw Error('Original backup checksum mismatch')}}
  globalThis.AlphaSession={locked:true,verifiedRaw:raw};
  const game=document.createElement('script');game.textContent=document.getElementById('alphaGame').textContent;document.body.appendChild(game);
  // Lock remains held until document is discarded. BFCache pagehide saves and frozen page retains lock; reload obtains a fresh session.
  await new Promise(()=>{});
 });
 }catch(e){app.textContent='Test account unavailable; no save was overwritten. '+e.message}})();`;
replace('</script></body></html>','</script><script id="alphaBoot">'+boot+'</script></body></html>');
// Disallow a production key reference in any executable code (including old backups).
if(html.includes('everforge01'))throw Error('Production key reference in generated candidate');
const outputs={
 'index.html':html,
 'floors.json':JSON.stringify({status:'provisional-pilot-not-release',cap:E.CAP,source:'../realm-one-complete/floors.json',unchanged:true},null,2)+'\n'
};
if(process.argv.includes('--check')){for(const [file,data] of Object.entries(outputs))if(fs.readFileSync(path.join(root,file),'utf8')!==data)throw Error('Stale candidate '+file);console.log('PASS reproducible integrated HTML and segmented floor tables')}
else{for(const [file,data] of Object.entries(outputs))fs.writeFileSync(path.join(root,file),data);console.log('Built isolated equipment foundation candidate')}
