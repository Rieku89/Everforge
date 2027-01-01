// Injected into the generated browser game as classic-script functions.
function expanded(){return s.pilotWorld.route==='expanded'}
function activeRoute(){return s.pilotWorld.route}
function selectTables(route){
 const t=route==='expanded'?ExpandedTables:LegacyTables;
 ({MAX_FLOOR,mobs,pools,counts,bosses,affinities,realmTwoMagic,biome,regularHP,regularATK,regularXP,regularGold}=t);
}
function expandedTotal(){return Account.total(s.pilotWorld)}
function realmOneComplete(){return WorldTopology.biomes.slice(0,5).every(b=>(s.pilotWorld.clearedThrough[b.id]||0)===200)}
function routeLifetime(){return expanded()?expandedTotal():s.prestige.lifetime}
function lifetimeCleared(){return Math.max(s.prestige.lifetime,expandedTotal())}
function actualFarmable(f){
 if(!Number.isSafeInteger(f)||f<1||f>MAX_FLOOR)return false;
 if(!expanded())return f<=s.cleared;
 const d=WorldTopology.getFloor(f);return d.biomeFloor<=(s.pilotWorld.clearedThrough[d.biomeId]||0)
}
function farmableFloors(){if(!expanded())return Array.from({length:s.cleared},(_,i)=>i+1);return WorldTopology.biomes.slice(0,Account.CAP/200).flatMap(b=>Array.from({length:s.pilotWorld.clearedThrough[b.id]||0},(_,i)=>b.first+i))}
function hasFarmable(){return expanded()?expandedTotal()>0:s.cleared>0}
let farmTarget=null;
// Avoid rebuilding hundreds of mobile select options every combat frame. The
// numeric field accepts any actually cleared floor across all unlocked biomes.
function farmFromInput(){
 const el=document.getElementById('farmChoice'),raw=el?.value;
 if(typeof raw!=='string'||!/^\d+$/.test(raw.trim())||!actualFarmable(Number(raw))){notice='Choose a floor you have actually cleared in this route.';render();return false}
 return farm(Number(raw))
}
function farmDefault(){
 if(actualFarmable(s.floor))return s.floor;
 const local=expanded()?WorldTopology.biomes[Math.floor((s.floor-1)/200)]:null;
 if(local&&s.cleared>=local.first&&actualFarmable(s.cleared))return s.cleared;
 const a=farmableFloors();return a.length?a[a.length-1]:''
}
function farmRanges(){
 if(!expanded())return s.cleared?'1–'+s.cleared:'None yet';
 return WorldTopology.biomes.slice(0,Account.CAP/200).filter(b=>s.pilotWorld.clearedThrough[b.id]).map(b=>b.name+' '+b.first+'–'+(b.first+s.pilotWorld.clearedThrough[b.id]-1)).join(' · ')||'None yet'
}
function canPush(){
 if(s.mode==='push')return false;
 if(!expanded())return s.cleared<200;
 const b=WorldTopology.biomes[Math.floor((s.floor-1)/200)];return (s.pilotWorld.clearedThrough[b.id]||0)<200&&s.cleared+1<=Account.CAP
}
function clearRate(){rateSamples=[];rateKey='';rateStart=null;farmTarget=null}
function syncPosition(){
 const p=s.pilotWorld.position;
 s.floor=p.floor;s.mode=p.mode;s.cleared=Account.expandedFrontier(s.pilotWorld,p.floor);
}
function resetEncounter(){
 s.count=0;s.enemy=null;s.clock=0;s.enemyClock=0;s.wait=0;clearRate();
}
function checkpointChange(fn){
 if(storageBlocked||importing)return false;
 const before=JSON.stringify(s);
 try{fn();Account.validate(s);if(!save())throw Error('Save failed')}
 catch(e){s=JSON.parse(before);selectTables(activeRoute());s.running=false;notice='Change was not saved. '+e.message;render();return false}
 render();return true
}
function farm(f){
 f=Number(f);if(!actualFarmable(f))return false;
 return checkpointChange(()=>{if(expanded()){s.pilotWorld=WorldProgress.travel(s.pilotWorld,f,'farm',Account.CAP);syncPosition()}else{s.floor=f;s.mode='farm'}resetEncounter();s.running=true})
}
function push(){
 if(!canPush())return false;
 return checkpointChange(()=>{const f=s.cleared+1;if(expanded()){s.pilotWorld=WorldProgress.travel(s.pilotWorld,f,'push',Account.CAP);syncPosition()}else{s.floor=f;s.mode='push'}resetEncounter();s.running=true})
}
function enterBiome(id){
 if(storageBlocked||!s.chosen)return false;
 return checkpointChange(()=>{
  const old=s.pilotWorld;
  const next=WorldProgress.enterBiome(old,id,Account.CAP);
  if(!expanded()){
   const resume=old.position?{...old,route:'expanded'}:next;
   Account.switchRoute(s,'expanded',resume,emptyEfficiencyRoute());
   selectTables('expanded')
  }
  if(s.floor!==next.position.floor||s.mode!==next.position.mode){s.pilotWorld=next;syncPosition();resetEncounter()}
  else s.pilotWorld=next;
  s.running=false;clearRate();
 })
}
function resumeExpanded(){
 if(expanded()||!s.pilotWorld.position)return false;
 return checkpointChange(()=>{Account.switchRoute(s,'expanded',{...s.pilotWorld,route:'expanded'},emptyEfficiencyRoute());selectTables('expanded');clearRate()})
}
function returnLegacy(){
 if(!expanded()||s.pilotWorld.legacyLifetime===null)return false;
 return checkpointChange(()=>{Account.switchRoute(s,'legacy',WorldProgress.returnLegacy(s.pilotWorld),emptyEfficiencyRoute());selectTables('legacy');clearRate()})
}
function emptyEfficiencyRoute(){return {schema:1,runMs:0,complete:true,push:emptyEff(),floors:{},history:[]}}
function portalUI(){
 const cards=WorldProgress.portals(s.pilotWorld,Account.CAP).slice(0,Account.CAP/200+1);
 return `<div class="ability"><h3>World travel</h3><small>Shared gear and resources · independent route progress. Travel pauses combat.</small>
 <p><b>Realm I: ${expandedTotal()}/1000 actual clears</b> · ${realmOneComplete()?'Complete — Realm II not available yet.':s.pilotWorld.clearedThrough['r01-b05']===200?'Hollow Monarch defeated — earlier clears remain.':'Incomplete'}</p>
 <div class="stack">${cards.map(p=>`<button ${!s.chosen||!p.canTravel?'disabled':''} onclick="enterBiome('${p.id}')">${safe(p.name)} · ${p.clearedThrough}/200${!p.available?' · not available':!p.access?' · locked':p.legacyPermit?' · legacy access':''}</button>`).join('')}
 ${s.pilotWorld.legacyLifetime!==null?(expanded()?'<button onclick="returnLegacy()">Return to original expedition</button>':s.pilotWorld.position?'<button onclick="resumeExpanded()">Resume expanded expedition</button>':''):''}</div></div>`
}
function defeatRoute(){
 if(expanded()){
  const b=WorldTopology.biomes[Math.floor((s.floor-1)/200)],n=s.pilotWorld.clearedThrough[b.id]||0;
  if(n){const f=Math.max(b.first,s.cleared-2);s.pilotWorld=WorldProgress.travel(s.pilotWorld,f,'farm',Account.CAP);syncPosition()}
  else {s.running=false;s.pilotWorld=WorldProgress.travel(s.pilotWorld,b.first,'push',Account.CAP);syncPosition()}
 }else{s.floor=Math.max(1,s.cleared-2);s.mode='farm'}
 s.count=0;s.enemy=null;s.wait=5;clearRate()
}
function reward(){
 const before=JSON.stringify(s),floor=s.floor,prior=s.cleared,e=s.enemy,wasExpanded=expanded(),completion=s.mode==='push'&&(e.boss||(!bosses[floor]&&s.count+1>=requiredEncounters(floor)));
 try{
  baseReward();
  if(completion){
   if(wasExpanded){
    const milestone=WorldTopology.getMilestone(floor);
    if((milestone!=='regular')!==!!e.boss||(e.boss&&e.name!==bosses[floor][0]))throw Error('Wrong milestone encounter');
    const result=WorldProgress.clearFloor(s.pilotWorld,{floor,milestone},Account.CAP);
    if(!result.firstClear)throw Error('Duplicate expanded clear');
    s.pilotWorld=result.state;syncPosition();if(s.mode==='farm')s.running=false;
    if(floor===1000)log('Hollow Monarch defeated. Realm II is not available in this candidate.');if(realmOneComplete())log('Realm I complete: all 1000 floors cleared. Your equipment and progress are retained.');
    if(floor%200===0){const b=WorldTopology.biomes[Math.floor((floor-1)/200)],next=WorldTopology.biomes[Math.floor(floor/200)];log(b.name+' complete. '+(floor<Account.CAP?next.name+' unlocked.':'Further expanded content not available yet.'))}
   }else{
    s.pilotWorld.legacyLifetime=s.prestige.lifetime;
   }
   Account.validate(s);
   if(!batch&&!save())throw Error('Floor checkpoint failed');
  }
 }catch(e){s=JSON.parse(before);if(s.enemy&&s.enemy.hp<=0)s.enemy.hp=1;s.running=false;storageBlocked=true;notice='Combat checkpoint failed. Prior saved account retained.';if(batch)throw e}
}
function save(){
 if(batch)return true;
 if(storageBlocked||!globalThis.AlphaSession?.locked){s.running=false;return false}
 try{
  if(localStorage.getItem(Account.KEY)!==lastRaw)throw Error('Candidate changed outside active session');
  Account.validate(s);const now=Date.now(),rev=Math.max(s.alphaRevision,lastRaw?JSON.parse(lastRaw).alphaRevision:0)+1;
  if(!Number.isSafeInteger(rev))throw Error('Revision exhausted');
  const text=JSON.stringify({...s,savedAt:now,alphaRevision:rev});localStorage.setItem(Account.KEY,text);
  lastRaw=text;s.savedAt=now;s.alphaRevision=rev;return true
 }catch(e){storageBlocked=true;s.running=false;notice='Storage checkpoint failed; paused. Reload after exporting your backup.';return false}
}
async function hashRaw(raw){
 const bytes=new TextEncoder().encode(raw);
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
 return {hash,bytes:bytes.length}
}
async function verifyOrigin(x){
 if(x.alphaOrigin){const d=await hashRaw(x.alphaOrigin.originalExport);if(d.hash!==x.alphaOrigin.hash||d.bytes!==x.alphaOrigin.bytes)throw Error('Original export checksum mismatch')}
 return Account.validate(x)
}
function downloadRaw(raw,name){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.download=name;a.click();URL.revokeObjectURL(a.href)}
function exportSave(){save();downloadRaw(JSON.stringify(s),'everforge-alpha-equipment-a3-save.json')}
function exportOriginal(){if(s.alphaOrigin)downloadRaw(s.alphaOrigin.originalExport,'everforge-original-v0.4.3-save.json')}
async function importSave(file){
 if(!file||storageBlocked||importing||s.running)return false;
 if(!confirm('Replace this isolated test account? Export it first if you need it. Production is never changed.'))return false;
 importing=true;const old=s;const app=document.getElementById('app');app.inert=true;let ok=false;try{
  const raw=await file.text(),x=JSON.parse(raw);
  let candidate;
  if(x.version===2){const d=await hashRaw(raw);candidate=Account.fromLegacy(raw,d.hash,d.bytes)}
  else if(x.version===30001)candidate=Account.fromPilot(raw);
  else if((x.version===30002||x.version===30003||x.version===30004))candidate=await verifyOrigin(Account.fromIntegrated(x));
  else if(x.version===Account.VERSION)candidate=await verifyOrigin(x);
  else throw Error('Unsupported save version');
  candidate.running=false;candidate.alphaRevision=old.alphaRevision;
  s=candidate;selectTables(activeRoute());
  if(!save())throw Error('Could not persist import');
  clearRate();notice='Imported into isolated candidate. Original file unchanged.';ok=true
 }catch(e){s=old;selectTables(activeRoute());s.running=false;alert('Import refused: '+e.message)}
 finally{importing=false;app.inert=false}
 render();return ok
}
function prestigeBlock(){
 if(expanded())return 'Prestige is available only in the original expedition for migrated accounts. Expanded prestige is not implemented.';
 return legacyPrestigeBlock()
}
function performPrestige(){
 if(prestigeBlock())return false;
 return checkpointChange(()=>{
  const award=prestigeReward(),start=advanceStart(),cleared=s.cleared;
  effPrestige(s,award,cleared);s.prestige.count=Math.min(Number.MAX_SAFE_INTEGER,s.prestige.count+1);
  s.prestige.relics+=award;s.prestige.earned=Math.min(Number.MAX_SAFE_INTEGER,s.prestige.earned+award);s.prestige.startFloor=start;
  s.floor=start;s.cleared=start-1;s.mode='push';s.running=false;resetEncounter();
  for(const i of s.items)delete i.combatState;
  s.hp=vit();log('Legacy prestige: floor '+cleared+' → '+start+' · +'+award+' relics');
  notice='Original expedition prestige complete. Expanded progress and equipment intact.'
 })
}
function catchup(from){
 if(storageBlocked||importing||!Number.isFinite(from)||from!==s.savedAt||!s.running||!s.chosen)return;
 const elapsed=Math.max(0,(Date.now()-from)/1000),duration=Math.min(elapsed,capSeconds());if(duration<1)return;
 const before=JSON.stringify(s),old=JSON.parse(before);let done=0;
 try{batch=true;const steps=Math.floor(duration*5);for(;done<steps&&s.running;done++)tick(.2);batch=false;
 if(!save())throw Error('Offline checkpoint failed')
 }catch(e){batch=false;s=old;s.running=false;storageBlocked=true;notice='Offline batch not committed; prior saved state retained.';return}
 const d=document.getElementById('offlineReport');if(d){d.textContent='Away '+Math.floor(elapsed/60)+' min · simulated '+Math.floor(done/300)+' min\nGold +'+(s.gold-old.gold)+' · Kills +'+(s.kills-old.kills)+' · Cores +'+(s.cores-old.cores)+'\nFloor '+old.floor+' → '+s.floor;document.getElementById('offlineDialog').showModal()}
}
