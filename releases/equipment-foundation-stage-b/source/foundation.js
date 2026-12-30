// Equipment Foundation Stage A. Stable runtime references, legacy v2 projection.
const EF_KEY='everforge01', EF_BACKUP='everforge01-pre-foundation', EF_IMPORT='everforge01-pre-foundation-import';
const efRefs=new WeakMap(), efEnemyRefs=new WeakMap();
const EF_REENTRY='everforge01-pre-foundation-reentry', EF_IMPORT_LIVE='everforge01-pre-foundation-import-live';
let efExpected=null,efOwner=false,efRecovery='',efRecoveryRaw=null,efUnsaved=null,efInAction=false,efEpoch=0,efSession='',efRelease=null;
function efFail(message){throw new Error(message)}
function efUUID(prefix){
 const c=globalThis.crypto;
 if(!c?.getRandomValues)efFail('Secure equipment identity unavailable.');
 let a=new Uint8Array(16);c.getRandomValues(a);
 return prefix+'-'+Array.from(a,v=>v.toString(16).padStart(2,'0')).join('');
}
function efValidId(v,p){return typeof v==='string'&&new RegExp('^'+p+'-[0-9a-f]{32}$').test(v)}
function efRecord(v){return v!==null&&typeof v==='object'&&!Array.isArray(v)}
function efWhole(v){return Number.isSafeInteger(v)&&v>=0}
function efFinite(v){return typeof v==='number'&&Number.isFinite(v)}
function efCopy(v){return JSON.parse(JSON.stringify(v))}
function efIds(x){
 let seen=new Set();
 for(const [list,key,p] of [[x.items,'itemId','i'],[x.crystals||[],'crystalId','c']]){
  for(const i of list){if(i[key]===undefined)i[key]=efUUID(p);if(!efValidId(i[key],p)||seen.has(i[key]))efFail('Invalid or duplicate '+key);seen.add(i[key]);}
 }
}
function efItemId(x,n){let i=x.items[n];if(!i||!Number.isInteger(n)||n<0)efFail('Invalid equipment reference');if(!i.itemId)i.itemId=efUUID('i');return i.itemId}
function efIndex(x,id){return x.items.findIndex(i=>i.itemId===id)}
function efCrystalIndex(x,id){return (x.crystals||[]).findIndex(i=>i.crystalId===id)}
function efSlotCheck(x,arr){
 if(!Array.isArray(arr)||!arr.length||new Set(arr).size!==arr.length||arr.some(j=>!Number.isInteger(j)||j<0||!x.items[j]))efFail('Invalid or duplicate equipped reference');
 if(x.items[arr[0]].cat!=='weapon')efFail('Primary weapon missing');
 let weapons=0,ring=0,parts=new Set();
 for(let j of arr){let i=x.items[j];if(i.cat==='weapon')weapons++;else if(i.cat==='accessory')ring++;else if(i.cat==='armor'){let p=armorPart(i);if(!['Torso','Legs'].includes(p)||parts.has(p))efFail('Duplicate or invalid armor slot');parts.add(p)}else efFail('Invalid equipment category')}
 if(weapons>2||ring>1||ring&&Math.max(x.cleared,x.prestige?.lifetime||0)<20)efFail('Invalid weapon or ring slots');
}
function efValidate(x,{legacy=false}={}){
 if(!efRecord(x)||![1,2].includes(x.version))efFail('Unsupported save version');
 if(x.version===2&&typeof x.chosen!=='boolean')efFail('Invalid starter-selection state');
 if(x.version===2&&x.chosen===false&&(x.cleared>0||x.floor>1||x.kills>0||x.prestige?.count>0||x.items?.length>3))efFail('Unchosen save contains existing progression');
 if(x.equipmentSchema!==undefined&&x.equipmentSchema!==1)efFail('Unsupported equipment schema');
 for(let v of [x.expansion,x.masterySchema,x.prestige?.schema,x.efficiency?.schema])if(v!==undefined&&v!==1)efFail('Unsupported subsystem schema');
 if(x.saveRevision!==undefined&&!efWhole(x.saveRevision))efFail('Invalid save revision');
 if(x.saveLineage!==undefined&&!efValidId(x.saveLineage,'s'))efFail('Invalid save lineage');
 if(!Array.isArray(x.items)||!x.items.length||!efWhole(x.gold)||!Number.isInteger(x.floor)||x.floor<1||x.floor>MAX_FLOOR||!efWhole(x.cleared)||x.cleared>MAX_FLOOR)efFail('Invalid inventory, gold or floor');
 if(!['farm','push'].includes(x.mode)||typeof x.running!=='boolean'||!efFinite(x.hp)||x.hp<0)efFail('Invalid combat state');
 const seen=new Set();
 function id(i,k,p){if(i[k]!==undefined){if(!efValidId(i[k],p)||seen.has(i[k]))efFail('Invalid or duplicate '+k);seen.add(i[k])}}
 function numericMap(map,name,integer=true){if(map===undefined)return;if(!efRecord(map)||Object.values(map).some(v=>integer?!efWhole(v):!efFinite(v)||v<0))efFail('Invalid '+name)}
 for(let i of x.items){
  if(!efRecord(i)||typeof i.name!=='string'||!['weapon','armor','accessory'].includes(i.cat)||i.cat==='weapon'&&!forms[i.family]||!efWhole(i.grade)||i.grade>4||!efWhole(i.level)||i.level>10+i.grade*5||!efWhole(i.sp)||!efWhole(i.xp))efFail('Invalid equipment record');
  id(i,'itemId','i');numericMap(i.stats,'equipment attributes');numericMap(i.natural,'natural attributes');numericMap(i.abilities,'abilities');numericMap(i.refinement,'refinement');numericMap(i.fusionProgress,'fusion progress');
  if(i.crystalCredit!==undefined&&(!efWhole(i.crystalCredit)||i.crystalCredit>7))efFail('Invalid crystal credit');
  if(i.mastery!==undefined&&(!efRecord(i.mastery)||!efWhole(i.mastery.rank)||i.mastery.rank>MASTERY_LIMIT||!efWhole(i.mastery.xp)||i.mastery.xp>(i.mastery.rank===MASTERY_LIMIT?0:masteryCost(i,i.mastery.rank+1)-1)))efFail('Invalid mastery');
  if(i.traits!==undefined&&(!efRecord(i.traits)||Object.entries(i.traits).some(([k,v])=>!['2','3','4'].includes(k)||!efWhole(v)||v>2)))efFail('Invalid evolution traits');
  if(i.refinement&&Object.entries(i.refinement).some(([k,v])=>!allowed(i,k)||v>REFINE_LIMIT))efFail('Invalid refinement rank');
  if(i.abilities&&Object.entries(i.abilities).some(([k,v])=>!Object.hasOwn(abilities,k)||abilities[k][0]!==i.cat||v>5))efFail('Invalid learned ability');
  if(i.active!==undefined&&(!Array.isArray(i.active)||new Set(i.active).size!==i.active.length||i.active.some(k=>typeof k!=='string'||!Object.hasOwn(abilities,k)||!i.abilities?.[k])))efFail('Invalid ability slots');
 }
 for(let k of ['cores','powders','kills','count'])if(x[k]!==undefined&&!efWhole(x[k]))efFail('Invalid '+k);
 numericMap(x.materials,'materials');numericMap(x.coins,'coins');
 if(x.crystals!==undefined&&!Array.isArray(x.crystals))efFail('Invalid crystals');
 for(let c of x.crystals||[]){if(!efRecord(c)||typeof c.name!=='string'||!['weapon','armor','accessory'].includes(c.cat||'weapon')||c.grade!==undefined&&(!efWhole(c.grade)||c.grade>4))efFail('Invalid crystal');id(c,'crystalId','c');numericMap(c.stats,'crystal attributes');numericMap(c.abilities,'crystal abilities');}
 efSlotCheck(x,x.equipped);
 if(!Number.isInteger(x.selected)||!x.items[x.selected])efFail('Invalid selected equipment');
 if(x.presets!==undefined&&!efRecord(x.presets))efFail('Invalid presets');
 for(let p of Object.values(x.presets||{}))if(!Array.isArray(p)||p.length&&(()=>{efSlotCheck(x,p);return false})())efFail('Invalid preset');
 if(x.enemy!==null&&x.enemy!==undefined){if(!efRecord(x.enemy)||typeof x.enemy.name!=='string'||['hp','max','atk','xp','gold'].some(k=>!efFinite(x.enemy[k]))||x.enemy.max<=0||x.enemy.hp<=0||x.enemy.atk<0||x.enemy.xp<0||x.enemy.gold<0)efFail('Invalid enemy');if(x.enemy.weapon!==undefined&&(!Number.isInteger(x.enemy.weapon)||!x.equipped.includes(x.enemy.weapon)||x.items[x.enemy.weapon]?.cat!=='weapon'))efFail('Invalid active weapon');}
 if(x.carry!==undefined){numericMap(x.carry,'fractional carry',false);for(let k of Object.keys(x.carry))if(k.startsWith('xp')&&(!/^xp\d+$/.test(k)||!x.items[Number(k.slice(2))]))efFail('Invalid EXP carry reference');}
 if(x.savedAt!==undefined&&!efFinite(x.savedAt))efFail('Invalid save time');
 // Existing analytics migration intentionally sanitizes malformed informational counters; no economic awards.
 if(x.prestige!==undefined&&(!efRecord(x.prestige)||['relics','earned','count','lifetime','startFloor'].some(k=>x.prestige[k]!==undefined&&!efWhole(x.prestige[k]))))efFail('Invalid prestige');
 if(x.prestige?.artifacts!==undefined){numericMap(x.prestige.artifacts,'artifacts');for(let [k,v] of Object.entries(x.prestige.artifacts))if(!Object.hasOwn(artifactDefs,k)||v>artifactDefs[k].cap)efFail('Invalid artifact level')}
 if(x.prestige&&(x.prestige.lifetime>MAX_FLOOR||x.prestige.startFloor>MAX_FLOOR))efFail('Invalid prestige floor');
 // JSON serialization cannot preserve nonfinite values. Reject them anywhere before storage.
 let stack=[x];while(stack.length){let node=stack.pop();if(node&&typeof node==='object'){for(let v of Object.values(node))if(typeof v==='number'&&!Number.isFinite(v))efFail('Nonfinite value');else if(v&&typeof v==='object')stack.push(v)}}
 return x;
}
function efAttach(x){
 if(efRefs.has(x))return x;
 x.crystals||=[];x.coins||={};efIds(x);
 x.equipmentSchema=1;x.saveLineage||=efUUID('s');x.saveRevision??=0;
 let r={equipped:x.equipped.map(n=>efItemId(x,n)),selected:efItemId(x,x.selected??0),presets:Object.create(null),carry:Object.create(null),enemy:null};
 for(let [k,p] of Object.entries(x.presets||{}))r.presets[k]=p.map(n=>efItemId(x,n));
 for(let [k,v] of Object.entries(x.carry||{}))r.carry[/^xp\d+$/.test(k)?'id:'+efItemId(x,Number(k.slice(2))):k]=v;
 const props={equipped:{get:()=>r.equipped.map(id=>efIndex(x,id)),set:v=>{r.equipped=v.map(n=>efItemId(x,n))}},
 selected:{get:()=>efIndex(x,r.selected),set:n=>{r.selected=efItemId(x,n)}},
 presets:{get:()=>Object.fromEntries(Object.entries(r.presets).map(([k,p])=>[k,p.map(id=>efIndex(x,id))])),set:v=>{r.presets=Object.fromEntries(Object.entries(v||{}).map(([k,p])=>[k,p.map(n=>efItemId(x,n))]))}},
 carry:{get:()=>Object.fromEntries(Object.entries(r.carry).map(([k,v])=>[k.startsWith('id:')?'xp'+efIndex(x,k.slice(3)):k,v])),set:v=>{r.carry=Object.fromEntries(Object.entries(v||{}).map(([k,n])=>[/^xp\d+$/.test(k)?'id:'+efItemId(x,Number(k.slice(2))):k,n]))}},
 enemy:{get:()=>r.enemy,set:e=>{if(e){let id=e.weapon===undefined?undefined:efItemId(x,e.weapon);
    efEnemyRefs.set(e,id);Object.defineProperty(e,'weapon',{configurable:true,enumerable:true,get:()=>{let a=efEnemyRefs.get(e);return a===undefined?undefined:efIndex(x,a)},set:n=>efEnemyRefs.set(e,n===undefined?undefined:efItemId(x,n))});}r.enemy=e}}};
 let enemy=x.enemy??null;
 for(let [k,v] of Object.entries(props))Object.defineProperty(x,k,{enumerable:true,configurable:true,...v});
 efRefs.set(x,r);x.enemy=enemy;
 return x;
}
function efProjection(x){return JSON.stringify(x)}
function efRawParse(raw){if(typeof raw!=='string'||raw.length>32*1024*1024)efFail('Save missing or too large to safely inspect');return efValidate(JSON.parse(raw),{legacy:true})}
function efMigrate(raw){let x=efRawParse(raw);x=legacyMigrate(x);efValidate(x);return efAttach(x)}
function efFoundationBackup(raw){
 if(raw===null)return;let prior=localStorage.getItem(EF_BACKUP);
 if(prior===null)efBackup(EF_BACKUP,raw,true);else if(prior!==raw)efBackup(EF_REENTRY,raw);
}
function efBackup(key,raw,immutable=false){
 if(raw===null)return;
 let prior=localStorage.getItem(key);
 if(immutable&&prior!==null){if(typeof prior!=='string')efFail('Invalid backup');return}
 localStorage.setItem(key,raw);if(localStorage.getItem(key)!==raw)efFail('Backup verification failed: '+key);
}
function efLegacyBackups(x,raw){
 for(let [check,key] of [[x.efficiency?.schema===1,'everforge01-v0.4.2-backup'],[x.masterySchema,'everforge01-v0.4.1-backup'],[x.expansion,'everforge01-v0.4.0-backup'],[x.prestige,'everforge01-v0.3.6-backup']])if(!check)efBackup(key,raw,true);
}
function efFreeze(message,raw=efExpected,unsaved=null){
 efRecovery=message;efRecoveryRaw=raw;efUnsaved=unsaved;notice=message;efEpoch++;
}
function efCommit(x,{stamp=true,freeze=false}={}){
 if(!efOwner||efRecovery)return false;
 let raw=null,oldRev=x.saveRevision,oldStamp=x.savedAt;
 try{
  if(localStorage.getItem(EF_KEY)!==efExpected){efFreeze('Save changed in another session. Reload or export both copies.',localStorage.getItem(EF_KEY),efProjection(x));return false;}
  efIds(x);efValidate(x);x.saveRevision=(x.saveRevision||0)+1;
  if(!efWhole(x.saveRevision))efFail('Revision limit reached');if(stamp)x.savedAt=Date.now();
  raw=efProjection(x);localStorage.setItem(EF_KEY,raw);
  if(localStorage.getItem(EF_KEY)!==raw){efFreeze('Save write could not be verified. Recovery required.',localStorage.getItem(EF_KEY),raw);return false;}
  efExpected=raw;return true;
 }catch(e){
  x.saveRevision=oldRev;if(oldStamp===undefined)delete x.savedAt;else x.savedAt=oldStamp;
  let unchanged=false;try{unchanged=localStorage.getItem(EF_KEY)===efExpected}catch{}
  if(!unchanged||freeze){efFreeze('Storage failure: '+e.message,efExpected,raw||efProjection(x));}
  else notice='Action cancelled: '+e.message+'. Your last save is intact.';
  return false;
 }
}
function efSave(){if(efInAction)return true;if(!s||!efOwner||efRecovery)return false;if(efExpected===null&&!s.chosen)return false;return efCommit(s,{freeze:true})}
function efAction(fn,{pause=false}={}){
 if(!efOwner||efRecovery||!s||efInAction)return false;
 if(pause&&s.running){notice='Pause combat before this action.';render();return false}
 let original=s,before;try{before=efProjection(original);efValidate(original)}catch(e){efFreeze('Unsafe state: '+e.message,efExpected);render();return false}
 let candidate;
 try{
  candidate=efAttach(JSON.parse(before));s=candidate;efInAction=true;
  let result=fn();efInAction=false;
  if(efProjection(s)===before){s=original;render();return result}
  if(!efCommit(s)){s=original;render();return false}
  efEpoch++;render();return result===undefined?true:result;
 }catch(e){efInAction=false;s=original;notice='Action cancelled: '+e.message;render();return false}
}
function efAcquire(){
 if(!globalThis.navigator?.locks?.request){efFreeze('Exclusive save locking is unavailable in this browser. Use a supported browser to play; export recovery data here.');try{efRecoveryRaw=localStorage.getItem(EF_KEY)}catch{}render();return}
 navigator.locks.request('everforge01-writer',{ifAvailable:true,mode:'exclusive'},lock=>{
  if(!lock){efFreeze('Everforge is open in another tab or window. Close it, then reload.');try{efRecoveryRaw=localStorage.getItem(EF_KEY)}catch{}render();return}
  efOwner=true;efBoot();return new Promise(resolve=>{efRelease=resolve});
 }).catch(e=>{efOwner=false;efFreeze('Could not acquire save lock: '+e.message);render()});
}
function efBoot(){
 try{
  efSession=efUUID('s');efExpected=localStorage.getItem(EF_KEY);
  if(efExpected===null){s=fresh();render();return}
  let raw=efExpected,parsed=efRawParse(raw),next=efMigrate(raw);
  if(parsed.equipmentSchema!==1||parsed.items.some(i=>!i.itemId)||(parsed.crystals||[]).some(c=>!c.crystalId))efFoundationBackup(raw);efLegacyBackups(parsed,raw);
  s=next;
  // Preserve the original offline timestamp until catchup is staged.
  if(efProjection(s)!==raw&&!efCommit(s,{stamp:false,freeze:true})){render();return}
  if(s.running&&s.chosen)catchup(s.savedAt);
  render();
 }catch(e){efFreeze('Save not changed: '+e.message,efExpected);render()}
}
function efNewItemId(i){i.itemId=efUUID('i');return i}
function efNewCrystal(c){c.crystalId=efUUID('c');return c}
function efGear(){return efRefs.get(s).equipped.map(id=>s.items[efIndex(s,id)])}
function efEquipAppend(i){efRefs.get(s).equipped.push(i.itemId)}
function efSelectedId(){return efRefs.get(s)?.selected}
function efClearEnemy(){if(s.enemy)s.enemy.weapon=undefined}
function efRemove(j){
 let id=efItemId(s,j),r=efRefs.get(s);
 if(r.equipped.includes(id))efFail('Unequip before removal');
 for(let k of Object.keys(r.presets))if(r.presets[k].includes(id))r.presets[k]=[];
 delete r.carry['id:'+id];s.items.splice(j,1);r.selected=s.items[0].itemId;
}
function efCredit(k,n){let c=efRefs.get(s).carry,v=(c[k]||0)+n,q=Math.floor(v+1e-9);c[k]=Math.max(0,v-q);return q}
function efPreset(n,load){
 if(s.running)return;
 let r=efRefs.get(s);
 if(!load){r.presets[n]=[...r.equipped];(s.presetStrategies||={})[n]=strategy()}
 else{let p=r.presets[n];if(!p?.length)return;efSlotCheck(s,p.map(id=>efIndex(s,id)));r.equipped=[...p];s.strategy=s.presetStrategies?.[n]||'Adaptive';efClearEnemy();s.clock=s.enemy?0:s.clock;s.hp=Math.min(s.hp,vit())}
 save();render();
}
function efDownload(raw,name){if(typeof raw!=='string'){notice='No recovery copy available.';render();return false}let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return true}
function efExportRaw(){let v=efRecoveryRaw;try{v=localStorage.getItem(EF_KEY)??v}catch{}return efDownload(v,'everforge-recovery-raw.json')}
function efExportVerified(){return efDownload(efExpected,'everforge-last-verified.json')}
function efExportImportLive(){try{return efDownload(localStorage.getItem(EF_IMPORT_LIVE),'everforge-before-import-live.json')}catch(e){notice=e.message;render();return false}}
function efBackupLive(raw){if(!s||efRecovery)return;let snapshot=JSON.parse(efProjection(s));snapshot.savedAt=Date.now();efValidate(snapshot);let data=JSON.stringify(snapshot);if(data!==raw)efBackup(EF_IMPORT_LIVE,data)}
function efExportUnsaved(){return efDownload(efUnsaved,'everforge-unsaved-candidate.json')}
function efExportBackup(){try{return efDownload(localStorage.getItem(EF_BACKUP),'everforge-pre-foundation.json')}catch(e){notice=e.message;render();return false}}
function efExportReentry(){try{return efDownload(localStorage.getItem(EF_REENTRY),'everforge-pre-foundation-reentry.json')}catch(e){notice=e.message;render();return false}}
function efImportBackup(){try{return efDownload(localStorage.getItem(EF_IMPORT),'everforge-before-import.json')}catch(e){notice=e.message;render();return false}}
function efImport(file){
 if(!file||!efOwner)return false;
 let epoch=efEpoch,expected=efExpected,recovery=efRecovery;
 let current;try{current=localStorage.getItem(EF_KEY)}catch(e){notice='Storage unavailable';render();return false}
 if(!recovery&&current!==expected){efFreeze('Save changed. Export and recover before importing.',current);render();return false}
 return file.text().then(raw=>{
  try {
   let next=efMigrate(raw),p=efRawParse(raw);
   if(!confirm('Replace current save with Floor '+next.floor+', '+next.items.length+' equipment, '+next.crystals.length+' crystals, '+next.gold.toLocaleString()+' gold? Current save is backed up. Combat will pause. This replaces the entire timeline.'))return false;
   if(epoch!==efEpoch||!efOwner||recovery!==efRecovery||localStorage.getItem(EF_KEY)!==current)efFail('Save changed while confirming import');
   efBackup(EF_IMPORT,current);efBackupLive(current);if(p.equipmentSchema!==1)efFoundationBackup(raw);
   next.running=false;next.saveLineage=efUUID('s');next.saveRevision=0;
   efExpected=current;efRecovery='';
   if(!efCommit(next)){if(recovery&&!efRecovery)efFreeze(recovery,current,raw);render();return false}
   s=next;efRecoveryRaw=null;efUnsaved=null;efEpoch++;rateSamples=[];rateKey='';rateStart=null;notice='Imported and verified.';render();return true;
  }catch(e){notice='Import rejected: '+e.message;efUnsaved=raw;if(recovery)efRecovery=recovery+' · '+notice;render();return false}
 },e=>{notice='Import read failed: '+e.message;render();return false});
}
function efRecoveryView(){
 let a=document.getElementById('app');if(!a)return;
 a.innerHTML='<section class="panel-section"><h2>Save recovery</h2><p class="notice">'+safe(efRecovery)+'</p><p>Progress has not been reset. Export the stored original before retrying.</p><button onclick="efExportRaw()">Export stored save</button><button onclick="efExportUnsaved()">Export uncommitted candidate</button><button onclick="efExportVerified()">Export last verified save</button><button onclick="efExportImportLive()">Export pre-import live progress</button><button onclick="efExportBackup()">Export pre-foundation backup</button><button onclick="efImportBackup()">Export pre-import backup</button><button onclick="efExportReentry()">Export last legacy upgrade backup</button>'+(efOwner?'<label>Restore a verified whole-save file <input type="file" accept=".json" onchange="efImport(this.files[0])"></label>':'')+'<button onclick="location.reload()">Reload after closing other sessions</button></section>';
}
function efReset(){
 if(!confirm('Reset all progress? Current save will be backed up.'))return false;
 return efAction(()=>{efBackup(EF_IMPORT,efExpected);efBackupLive(efExpected);s=fresh();s.chosen=false;});
}
function efExport(){if(!s||efRecovery)return efExportRaw();if(s.chosen&&!save())return false;return efDownload(efProjection(s),'everforge-save.json')}
function efIntent(name,id,other,epoch,...args){
 if(!efOwner||efRecovery||epoch!==efEpoch){notice='That action is outdated. Reopen the equipment panel.';render();return false}
 let j=id?efIndex(s,id):-1,c=other?efCrystalIndex(s,other):-1,donor=other?efIndex(s,other):-1;
 if(name==='select'){if(j<0)return false;s.selected=j;evolutionChoice='';efEpoch++;render();return true}
 if(j<0)return false;
 if(!['equipWeapon','equipArmor','equipRing','sellGear'].includes(name)&&id!==efSelectedId()){notice='Equipment selection changed. Review again.';render();return false}
 if(['spectrum','sellGear','fuse','transfer','transferAbility'].includes(name)&&s.running){notice='Pause combat before consuming equipment or crystals.';render();return false}
 if(['spectrum','sellGear','fuse'].includes(name)){let target=s.items[name==='fuse'?donor:j];if(!target)return false;let extra=name==='sellGear'?'Gold +'+25*(target.grade+1)+'.':'Refinement material refund: '+refundText(target)+'.';if(!confirm('Permanently consume '+target.name+' +'+target.level+' (ID …'+target.itemId.slice(-8)+')? '+extra+' Mastery and refined stats will not transfer.'))return false;}
 if(epoch!==efEpoch)return false;
 switch(name){
 case 'equipWeapon':return equipWeapon(j,...args);case 'equipArmor':return equipArmor(j);case 'equipRing':return equipRing(j);
 case 'sellGear':return sellGear(id);case 'spectrum':return spectrum(id);case 'fuse':return donor>=0&&fuse(id,other,...args);
 case 'transfer':return c>=0&&transfer(id,other,...args);case 'transferAbility':return c>=0&&transferAbility(id,other,...args);
 case 'refine':return refine(...args);case 'teach':return teach(...args);case 'toggleAbility':return toggleAbility(...args);
 case 'powder':return powder(...args);case 'synth':return synth(...args);case 'selectIdentity':return selectIdentity(...args);
 case 'chooseTrait':return chooseTrait(...args);case 'evolve':return evolve(...args);case 'toggleLock':return toggleLock();
 }
 return false;
}
function efHandler(name,id,other,...args){return safe('efIntent('+[name,id||'',other||'',efEpoch,...args].map(v=>JSON.stringify(v)).join(',')+')')}
