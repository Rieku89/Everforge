'use strict';
// Reproducible, explicitly isolated candidate from pinned production source.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),E=require('./encounters.cjs');
const root=__dirname,baseline=fs.readFileSync(path.join(root,'../../releases/v0.4.3/index.html'),'utf8');
const expected='9605de43c00965cfb7c965898d8ed390e9d4bd6105f3ac66afcab60755d6e0bc';
if(crypto.createHash('sha256').update(baseline).digest('hex')!==expected)throw Error('Production baseline changed');
// Only pure topology/progression in the playable pilot; no legacy import adapter is exposed.
const domainModules=['registry.json','world.cjs','progression.cjs'].map(name=>{
 const src=fs.readFileSync(path.join(root,'../world',name),'utf8');
 return JSON.stringify('./'+name)+':function(require,module,exports){\n'+(name.endsWith('.json')?'module.exports='+JSON.stringify(JSON.parse(src))+';':src)+'\n}';
});
const bundle='(function(){const modules={'+domainModules.join(',')+'},cache=Object.create(null);function require(id){if(cache[id])return cache[id].exports;const m={exports:{}};cache[id]=m;modules[id](require,m,m.exports);return m.exports}globalThis.EverforgePilotWorld={topology:require("./world.cjs"),progression:require("./progression.cjs")}})();';
let html=baseline;
function replace(a,b){if(html.split(a).length!==2)throw Error('Expected unique build anchor: '+a.slice(0,100));html=html.replace(a,()=>b)}
function segment(a,b,body){const i=html.indexOf(a),j=html.indexOf(b,i);if(i<0||j<0||j<=i)throw Error('Missing segment '+a);html=html.slice(0,i)+body+html.slice(j)}
// Never expose production PWA or updater, nor use production save even on its origin.
html=html.replace(/<link rel="apple-touch-icon"[^>]*>/g,'').replace(/<link rel="icon"[^>]*>/g,'').replace(/<link rel="manifest"[^>]*>/g,'');
html=html.replaceAll('everforge01','everforge-alpha-verdant-a2-v1').replaceAll('everforge-save.json','everforge-verdant-pilot-save.json');
replace('<title>Everforge v0.4.3 · Forge Analytics</title>','<title>Everforge — Verdant Hollow Pilot</title>');
replace('<span class="build-label">v0.4.3</span>','<span class="build-label">A2 · Verdant pilot</span>');
replace('<p class="brand-subtitle">The Forgotten Frontier</p>','<p class="brand-subtitle">Isolated alpha test · no production saves</p>');
replace('<script>','<script>\n'+bundle+'\nconst PilotProgress=EverforgePilotWorld.progression;const PilotTopology=EverforgePilotWorld.topology;const PILOT_VERSION=30001;const PILOT_KEY="everforge-alpha-verdant-a2-v1";let pilotStorageBlocked=false,pilotBatch=false;\n');
segment('const mobs=','function profile(e)',E.declarations());
replace('function prestigeBlock(){','function prestigeBlock(){return "Prestige is disabled in this isolated Verdant pilot; it remains in production.";}\nfunction originalPrestigeBlock(){');
replace("{version:2,expansion:1,masterySchema:1,chosen:false","{version:PILOT_VERSION,pilotSchema:1,pilotWorld:PilotProgress.createWorld(),expansion:1,masterySchema:1,chosen:false");
segment('let s;try{s=JSON.parse(localStorage.getItem(','let away=s.savedAt;',''+
`function validatePilot(x){
 if(!x||x.version!==PILOT_VERSION||x.pilotSchema!==1||!x.pilotWorld||!Array.isArray(x.items)||!Array.isArray(x.equipped)||!x.items[0]||!forms[x.items[0].family]||!Number.isFinite(x.gold)||x.gold<0||!Number.isSafeInteger(x.cleared)||x.cleared<0||x.cleared>MAX_FLOOR||!Number.isInteger(x.floor)||x.floor<1||x.floor>MAX_FLOOR||x.prestige?.count!==0||x.prestige.lifetime!==x.cleared)throw Error('Invalid pilot save or incompatible production save');
 PilotProgress.assertWorld(x.pilotWorld);
 if(x.pilotWorld.legacyLifetime!==null||x.pilotWorld.route!=='expanded'||Object.keys(x.pilotWorld.clearedThrough).some(k=>k!=='r01-b01')||(x.pilotWorld.clearedThrough['r01-b01']||0)!==x.cleared||x.pilotWorld.position.floor!==x.floor||x.pilotWorld.position.mode!==x.mode)throw Error('Pilot world/account state mismatch');
 return x;
}
function migrate(x){validatePilot(x);initPrestige(x);initEfficiency(x);x.carry=x.carry||{};x.crystals=x.crystals||[];for(const i of x.items){initNatural(i);migrateIdentity(i);normalizeRefinement(i);normalizeMastery(i)}return validatePilot(x)}
let s;try{const raw=localStorage.getItem(PILOT_KEY);s=raw===null?fresh():migrate(JSON.parse(raw))}catch(e){document.getElementById('app').textContent='Pilot save unavailable or invalid. No data overwritten. Export a backup from storage before repairing.';throw e}
`);
replace('let updateStatus="Version 0.4.3"','let updateStatus="Isolated pilot · automatic updates disabled"');
segment('function save(){','function log(t)',`function save(){
 if(pilotBatch)return true;
 if(pilotStorageBlocked){s.running=false;return false}
 try{validatePilot(s);const now=Date.now();localStorage.setItem(PILOT_KEY,JSON.stringify({...s,savedAt:now}));s.savedAt=now;return true}
 catch(e){pilotStorageBlocked=true;s.running=false;notice='Pilot save failed; paused. Previous persisted state retained. Reload to retry.';return false}
}`);
replace("if(s.floor===20)log('Verdant Hollow complete! Ironroot Mines unlocked.');if(s.floor%20===0&&s.floor>=40)log(biome(s.floor)+' complete!');if(s.floor===100)log('First realm complete! The Shattered Expanse unlocked.');","if(s.floor===100)log('Sunlit Threshold complete. Forgotten Grove entered.');");
replace("log('Second realm complete!')","log('Verdant Hollow complete — Ironroot Mines is not in this pilot.')");
replace('function reward(){','function baselineReward(){');
replace('function hitBase(w,e){',`function reward(){
 const before=JSON.stringify(s),floor=s.floor,prior=s.cleared,enemy=s.enemy;
 try{
  baselineReward();
  if(s.cleared>prior){
   const milestone=PilotTopology.getMilestone(floor);
   if((milestone!=='regular')!==!!enemy.boss||(enemy.boss&&enemy.name!==bosses[floor][0]))throw Error('Encounter does not match floor milestone');
   const result=PilotProgress.clearFloor(s.pilotWorld,{floor,milestone},MAX_FLOOR);
   if(!result.firstClear)throw Error('Duplicate floor clear');
   s.pilotWorld=result.state;
   validatePilot(s);
   if(!pilotBatch&&!save())throw Error('Floor clear persistence failed');
  }
 }catch(e){s=JSON.parse(before);if(s.enemy&&s.enemy.hp<=0)s.enemy.hp=1;s.running=false;pilotStorageBlocked=true;notice='Combat checkpoint failed; paused. No new floor or reward committed.';if(pilotBatch)throw e}
}
function hitBase(w,e){`);
replace("s.floor=Math.max(1,s.cleared-2);s.mode='farm';s.count=0;s.enemy=null;s.wait=5","s.floor=Math.max(1,s.cleared-2);s.mode=s.cleared===0?'push':'farm';if(s.cleared===0)s.running=false;s.pilotWorld=PilotProgress.travel(s.pilotWorld,s.floor,s.mode,MAX_FLOOR);s.count=0;s.enemy=null;s.wait=5");
segment('function farm(f){','function exportSave()',`function farm(f){if(pilotStorageBlocked||!Number.isInteger(Number(f))||Number(f)<1||Number(f)>s.cleared)return;s.pilotWorld=PilotProgress.travel(s.pilotWorld,Number(f),'farm',MAX_FLOOR);s.running=true;s.floor=Number(f);s.mode='farm';s.enemy=null;s.count=0;render();save()}
function push(){if(pilotStorageBlocked||s.mode==='push'||s.cleared>=MAX_FLOOR)return;s.pilotWorld=PilotProgress.travel(s.pilotWorld,s.cleared+1,'push',MAX_FLOOR);s.running=true;s.floor=s.cleared+1;s.mode='push';s.enemy=null;s.count=0;render();save()}`);
segment('function importSave(file){','// Reconcile existing nodes',`function importSave(file){if(!file||pilotStorageBlocked)return Promise.resolve(false);return file.text().then(t=>{const prior=s;try{const x=migrate(JSON.parse(t));x.running=false;s=x;if(!save()){s=prior;s.running=false;return false}render();return true}catch(e){s=prior;alert('Invalid or incompatible pilot save. Live/legacy saves cannot be imported.');return false}})}
`);
replace('Two realms: 200 floors. Mastery and realm balance are experimental.','Verdant Hollow only: 200 planned floors. Pilot stats provisional; no live-save import or prestige.');
replace("<h3>Reset account</h3><small class=\"block\">Permanently resets the local save. Export a backup first.</small>","<h3>Reset pilot account</h3><small class=\"block\">Resets only this isolated pilot. Export a backup first.</small>");
segment('async function checkUpdate(){','function estimate(){',`function checkUpdate(){updateStatus='Isolated pilot · automatic updates disabled';render()}function applyUpdate(){}`);
segment('function catchup(from){','render();catchup(away);save();',`function catchup(from){
 if(pilotStorageBlocked||!Number.isFinite(from)||from!==s.savedAt||!s.running||!s.chosen)return;
 const elapsed=Math.max(0,(Date.now()-from)/1000),duration=Math.min(elapsed,capSeconds());if(duration<1)return;
 const before=JSON.stringify(s),old=JSON.parse(before);let done=0;
 try{pilotBatch=true;const steps=Math.floor(duration*5);for(;done<steps&&s.running;done++)tick(.2);pilotBatch=false;
  if(!save())throw Error('Offline persistence failed');
 }catch(e){pilotBatch=false;s=old;s.running=false;pilotStorageBlocked=true;notice='Offline batch not committed; prior saved state retained. Reload to retry.';return}
 const d=document.getElementById('offlineReport');if(d){d.textContent='Away '+Math.floor(elapsed/60)+' min · simulated '+Math.floor(done/300)+' min\\nGold +'+(s.gold-old.gold)+' · Kills +'+(s.kills-old.kills)+' · Cores +'+(s.cores-old.cores)+'\\nFloor '+old.floor+' → '+s.floor;document.getElementById('offlineDialog').showModal()}
}
`);
replace("if(typeof location!=='undefined'&&/^https?:$/.test(location.protocol)){checkUpdate();setInterval(checkUpdate,60000)}","");
replace("onclick=\"save();notice='Saved';render()\"","onclick=\"if(save())notice='Saved';render()\"");
replace("onclick=\"s.running=!s.running;save();render()\"","onclick=\"if(!pilotStorageBlocked){s.running=!s.running;save();render()}\"");
for(const button of ['<button onclick="exportPrestigeBackup()">Export last pre-prestige backup</button>','<button onclick="exportExpansionBackup()">Export pre-4.1 backup</button>','<button onclick="exportMasteryBackup()">Export pre-4.2 backup</button>','<button onclick="exportEfficiencyBackup()">Export pre-4.3 backup</button>'])replace(button,'');
replace('<label>Import save <input','<label>Import pilot save only <input');
const outfile=path.join(root,'index.html'),floorfile=path.join(root,'floors.json');
const rows=JSON.stringify({status:'provisional-pilot-not-release',cap:200,floors:E.floors},null,2)+'\n';
if(process.argv.includes('--check')){if(fs.readFileSync(outfile,'utf8')!==html||fs.readFileSync(floorfile,'utf8')!==rows)throw Error('Stale generated pilot');console.log('PASS reproducible pilot HTML and floor registry')}
else{fs.writeFileSync(outfile,html);fs.writeFileSync(floorfile,rows);console.log('Built isolated Verdant Hollow pilot')}
