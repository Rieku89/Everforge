/* Actual Phase04B source in isolated VMs. Web Locks and storage are controlled fakes,
   not evidence of browser/OS behavior. No user save is read. */
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const html=fs.readFileSync(process.argv[2]||__dirname+'/index.html','utf8'),src=html.split('<script>')[1].split('</script>')[0];
const KEY='everforge01', BACKUP='everforge01-pre-foundation';
let pass=0,fail=0;function check(name,fn){try{assert.ok(fn());console.log('PASS '+name);pass++}catch(e){console.log('FAIL '+name+': '+e.message);fail++}}
const baselineSrc=fs.readFileSync(process.argv[3]||__dirname+'/../phase-05b-h01/index.html','utf8').split('<script>')[1].split('</script>')[0];
function context({disk=new Map(),lock={held:false},supported=true,deny=null,readback=false,now=1700000000000,source=src}={}){
 let failure=deny, corruptReadback=readback, writes=[],events={},blobs=[],download=[],release=null,fakeNow=now,markup='';
 class Clock extends Date{static now(){return fakeNow}constructor(...x){super(...(x.length?x:[fakeNow]))}}
 const locks={request(name,options,fn){assert.equal(name,'everforge01-writer');assert.equal(options.ifAvailable,true);if(lock.held){fn(null);return Promise.resolve()}lock.held=true;return Promise.resolve(fn({name})).finally(()=>{lock.held=false})}};
 let c=vm.createContext({console,crypto:crypto.webcrypto,navigator:supported?{locks}:{},Date:Clock,Blob,URL:{createObjectURL(b){blobs.push(b);return 'blob:local'},revokeObjectURL(){}},localStorage:{getItem(k){if(corruptReadback&&k===KEY&&writes.at(-1)===KEY){corruptReadback=false;return 'not the written bytes'}return disk.get(k)??null},setItem(k,v){if(k===failure)throw Error('Injected write failure');writes.push(k);disk.set(k,String(v))}},confirm:()=>true,alert(){},setInterval(){},setTimeout(){},window:{addEventListener(n,f){events[n]=f}},document:{hidden:false,addEventListener(n,f){events[n]=f},getElementById(){return null},createElement(tag){if(tag==='template')return {set innerHTML(v){markup=v},content:{childNodes:[]}};return {click(){download.push(this.download)}}}}});
 const ev=x=>vm.runInContext(x,c); // use actual boot call, replace only DOM output, not gameplay
 const marker=source.lastIndexOf('// render();catchup(away);save();');
 ev(source.slice(0,marker));ev('const actualRender=render;render=()=>{};patch=()=>{};let seed=71;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}');ev(source.slice(marker));
 return {ev,markup:()=>markup,obj:x=>JSON.parse(ev('JSON.stringify('+x+')')),disk,writes,blobs,download,deny(k){failure=k},readback(){corruptReadback=true;writes.length=0},now(n){fakeNow=n},event(n,e={}){events[n]?.(e)}};
}
const raw=c=>c.disk.get(KEY);

const SLOT='everforge01-pre-equipment-slots', REENTRY='everforge01-pre-equipment-slots-reentry';
const cfg=JSON.parse(fs.readFileSync(__dirname+'/slot-registry.json','utf8'));
const catalog=JSON.parse(fs.readFileSync(process.argv[4]||__dirname+'/../phase-05c/future-equipment-catalog.json','utf8'));
const importRaw=(c,x)=>c.ev('importSave({text:async()=>'+JSON.stringify(JSON.stringify(x))+'})');
function project(v){let x=structuredClone(v);delete x.equipmentSlotSchema;delete x.saveRevision;for(let i of x.items)delete i.slotType;return x}
function same(a,b){return require('node:util').isDeepStrictEqual(a,b)}
function makeLegacy(version=2){
 let c=context({source:baselineSrc});c.ev('choose("Sword");s.gold=100000;s.cores=100;s.cleared=24;s.floor=25;s.prestige.lifetime=24;s.items.push(item("Copper Ring","accessory"));s.equipped.push(s.items.length-1);save();buyWeapon("Hammer");equipWeapon(s.selected,"secondary");buyArmor("Torso");equipArmor(s.selected);buyArmor("Legs");buyRing();equipRing(s.selected);preset("A",false);spawn();s.carry={xp0:.45,xp2:.25,gold:.5};s.crystals.push({name:"Legacy donor",cat:"weapon",grade:0,stats:{Attack:10},abilities:{}});save()');
 if(version>=3)c.ev('s.cleared=80;s.floor=81;s.prestige.lifetime=80;s.enemy=null;save();tierUnlock(efEpoch)');
 if(version>=4)c.ev('hybridBuy("Lance",efEpoch)');
 assert.equal(c.ev('s.version'),version);
 return c;
}
function verifyPreserved(a,b){return same(project(a.obj('s')),project(b.obj('s')))}
(async()=>{
 let c=context();
 check('13 reserved positions match approved slot plan in exact order',()=>same(c.obj('EF_SLOT_REGISTRY.map(d=>({id:d.id,category:d.category,type:d.type,released:d.released,unlockOrder:d.unlockOrder}))'),cfg.slots.map(({id,category,type,released,unlockOrder})=>({id,category,type,released,unlockOrder})))&&same(cfg.slots.map(d=>d.id),catalog.slotPlan.map(d=>d.id)));
 check('Only existing five positions released; eight locked',()=>c.ev('EF_SLOT_REGISTRY.filter(x=>x.released).length===5&&EF_SLOT_REGISTRY.filter(x=>!x.released).length===8'));
 check('Registry and each record immutable',()=>c.ev('Object.isFrozen(EF_SLOT_REGISTRY)&&EF_SLOT_REGISTRY.every(Object.isFrozen)&&Object.isFrozen(EF_RELEASED_GEAR_CATALOG)'));
 check('No future catalog gear released or available as discovery',()=>c.ev('EF_RELEASED_GEAR_CATALOG.length===0')&&cfg.releasedNonWeaponCatalogIds.length===0);
 check('Fresh account schema version, correct legacy types; no pre-choice write',()=>c.ev('s.equipmentSlotSchema===1&&s.equipmentSchema===1&&s.version===2&&s.items.map(i=>i.slotType).join()==="weapon,torso,legs"')&&!c.disk.has(KEY));
 check('Fresh primary/torso/legs map resolves physical IDs only',()=>c.ev('(()=>{let m=efSlotIds(s);return Object.isFrozen(m)&&Object.keys(m).length===3&&m["weapon-primary"]===s.items[0].itemId&&m["armor-torso"]===s.items[1].itemId&&m["armor-legs"]===s.items[2].itemId})()'));
 c.ev('choose("Sword");s.gold=10000;save()');
 check('Existing ring acquisition and equip gates unchanged before F20',()=>{let old=raw(c);return c.ev('buyRing()')===false&&raw(c)===old});
 check('Invalid weapon role rejected without any write',()=>{let old=raw(c);return c.ev('equipWeapon(0,"invalid")')===false&&raw(c)===old});
 // Old grade and stat budget contract matches actual functions, not proposed numbers.
 for(const cat of ['armor','accessory']){
  const b=cfg.categoryBudget[cat];
  for(const [field,key] of [['statCap','perStatCaps'],['levelCap','levelCaps'],['abilityRankCap','abilityRankCaps'],['abilitySlots','abilitySlots']])check(cat+' exact existing '+field+' budget',()=>same(c.obj('gradeRulesFor("'+cat+'").map(r=>r.'+field+')'),b[key]));
  check(cat+' cannot use grade five',()=>c.ev('!validEquipmentGrade({cat:"'+cat+'",grade:5})'));
 }
 // Index integrity of all future catalogs, never instantiate these in live state.
 const ids=[...catalog.armorPieces,...catalog.accessories].map(x=>x.id), sets=new Map(catalog.armorSets.map(x=>[x.id,x])), ingredients=new Map(catalog.signatureIngredients.map(x=>[x.id,x]));
 check('135 armor and 54 accessories have unique immutable design IDs, none released',()=>ids.length===189&&new Set(ids).size===ids.length&&catalog.armorPieces.every(x=>x.status==='approved_future_unreleased')&&catalog.accessories.every(x=>x.status==='approved_future_unreleased'));
 check('27 sets each link five correctly typed distinct pieces',()=>sets.size===27&&[...sets.values()].every(set=>{let m=catalog.armorPieces.filter(p=>p.parentSet===set.id);return m.length===5&&new Set(m.map(x=>x.slot)).size===5&&m.every(p=>set.members.includes(p.id)&&p.generation===set.generation&&p.weight===set.weight)}));
 check('Each armor source mode retained and mapped to an explicit contract',()=>catalog.armorPieces.every(p=>Object.hasOwn(cfg.acquisitionContract.armorModes,p.acquisition)&&cfg.slots.some(s=>s.category==='armor'&&s.type===p.slot)));
 check('54 signatures each link exactly one accessory; source classes retained',()=>ingredients.size===54&&new Set(catalog.accessories.map(a=>a.signatureIngredient)).size===54&&catalog.accessories.every(a=>ingredients.get(a.signatureIngredient)?.accessory===a.id&&!!ingredients.get(a.signatureIngredient)?.sourceClass&&cfg.slots.some(s=>s.category==='accessory'&&s.type===a.category)));
 check('Every future armor/accessory catalog identifier rejects activation even in bag',()=>c.ev('(()=>{const ids='+JSON.stringify(ids)+';return ids.every(gearCatalogId=>{let x={...s.items[1],gearCatalogId};try{efSlotType(x);return false}catch{return true}})})()'));
 // Each version created by actual H01 gameplay methods. Compare against original boot, not fabricated projection.
 for(const version of [2,3,4]){
  const a=makeLegacy(version), old=raw(a),before=JSON.parse(old);
  const control=context({source:baselineSrc,disk:new Map([[KEY,old]])});
  let d=new Map([[KEY,old]]),z=context({disk:d});
  check('v'+version+' boot migrates additive schema, keeps game version and exact prior bytes',()=>z.ev('!saveLock&&s.version==='+version+'&&s.equipmentSlotSchema===1')&&d.get(SLOT)===old);
  check('v'+version+' migration preserves all gameplay fields, inventory order, references and IDs',()=>verifyPreserved(z,control));
  check('v'+version+' equipped and preset physical ID mapping preserves ordered lineup',()=>same(Object.values(z.obj('efSlotIds(s)')),before.equipped.map(j=>before.items[j].itemId))&&same(Object.values(z.obj('efSlotIds(s,s.presets.A)')),before.presets.A.map(j=>before.items[j].itemId)));
  const saved=raw(z),fresh=context({disk:new Map([[KEY,saved],[SLOT,old]])});
  check('v'+version+' reload stable slot and physical IDs; first migration backup untouched',()=>fresh.ev('!saveLock')&&same(z.obj('efSlotIds(s)'),fresh.obj('efSlotIds(s)'))&&fresh.disk.get(SLOT)===old);
  let restore=context({source:baselineSrc,disk:new Map([[KEY,saved]])});
  check('v'+version+' H01 can read additive metadata (not an earlier incompatible game version)',()=>restore.ev('!saveLock&&s.version==='+version)&&same(restore.obj('s.items.map(i=>i.itemId)'),z.obj('s.items.map(i=>i.itemId)')));
  let imported=context();let ok=await importRaw(imported,before);
  check('v'+version+' legacy import retains all gear IDs and derived slot types, pauses',()=>ok&&imported.ev('!s.running&&s.equipmentSlotSchema===1&&s.version==='+version)&&same(imported.obj('s.items.map(i=>i.itemId)'),before.items.map(i=>i.itemId))&&same(imported.obj('efSlotIds(s)'),z.obj('efSlotIds(s)')));
 }
 // Case-specific genuine archive-gen fixtures from H01. These are synthetic legacy gameplay, no player data.
 const fixtures=JSON.parse(fs.readFileSync(process.argv[5]||__dirname+'/../phase-05b-h01/legacy-fixtures.json','utf8'));
 for(const f of fixtures){const old=JSON.stringify(f.save),z=context({disk:new Map([[KEY,old]])});check(f.source+' additive slot migration, exact backup and historical combat fields',()=>z.ev('!saveLock&&s.version===2&&s.equipmentSlotSchema===1&&s.items.every(i=>!!i.slotType)&&s.kills==='+f.save.kills+'&&s.gold==='+f.save.gold)&&z.disk.get(SLOT)===old)}
 const a=makeLegacy(),old=raw(a),before=JSON.parse(old);
 let z=context({disk:new Map([[KEY,old]]),deny:SLOT});
 check('Boot refuses migration if exact slot backup write fails',()=>z.ev('saveLock==="recovery"')&&raw(z)===old&&!z.disk.has(SLOT));
 z=context({disk:new Map([[KEY,old]]),deny:KEY});
 check('Primary migration failure preserves original raw and verified slot backup',()=>z.ev('saveLock==="recovery"')&&raw(z)===old&&z.disk.get(SLOT)===old);
 let retry=context({disk:z.disk});check('Recovery retry commits only after durable migration and preserves first backup',()=>retry.ev('!saveLock&&s.equipmentSlotSchema===1')&&retry.disk.get(SLOT)===old);
 let legacyWriter=context({source:baselineSrc,disk:new Map([[KEY,raw(retry)]])});legacyWriter.ev('buyArmor("Legs");save()');
 const reentry=raw(legacyWriter),reentryData=JSON.parse(reentry);
 check('H01 reentry retains top schema but creates an old-style item with missing slot type',()=>reentryData.equipmentSlotSchema===1&&reentryData.items.at(-1).slotType===undefined);
 let re=context({disk:new Map([[KEY,reentry],[SLOT,old]])});
 check('Older writer reentry safely infers only missing slot type and keeps original IDs',()=>re.ev('!saveLock&&s.items.at(-1).slotType==="legs"')&&same(re.obj('s.items.map(i=>i.itemId)'),reentryData.items.map(i=>i.itemId))&&re.disk.get(SLOT)===old&&re.disk.get(REENTRY)===reentry);
 let refused=context({disk:new Map([[KEY,reentry],[SLOT,old]]),deny:REENTRY});
 check('Failed reentry backup cannot replace primary',()=>refused.ev('saveLock==="recovery"')&&raw(refused)===reentry&&refused.disk.get(SLOT)===old);
 // Mutations of valid migrated state must fail closed (both import and automatic startup).
 const valid=JSON.parse(raw(re)),base=JSON.stringify(valid);
 const armor=valid.items.findIndex(i=>i.cat==='armor'&&i.slotType==='torso'), ring=valid.items.findIndex(i=>i.cat==='accessory'), weapon=valid.equipped[0];
 const tests=[
  ['unsupported slot schema',x=>x.equipmentSlotSchema=99],
  ['null schema',x=>x.equipmentSlotSchema=null],
  ['wrong category/type',x=>x.items[weapon].slotType='ring'],
  ['locked head in bag',x=>{x.items.push({...x.items[armor],part:undefined,slotType:'head',itemId:undefined})}],
  ['locked cloak',x=>x.items[ring].slotType='cloak'],
  ['unreleased future catalog identifier',x=>x.items[armor].gearCatalogId=catalog.armorPieces[0].id],
  ['unknown slot type',x=>x.items[ring].slotType='mystery'],
  ['null slot type',x=>x.items[ring].slotType=null],
  ['conflicting armor part',x=>x.items[armor].part='Legs'],
  ['locked future type even with forged release flags',x=>{x.items[ring].slotType='amulet';x.slotReleaseFlags={'accessory-amulet':true}}],
  ['duplicate physical equipped reference',x=>x.equipped.push(x.equipped[0])],
  ['second ring while locked',x=>{let j=x.items.findIndex((i,j)=>i.cat==='accessory'&&!x.equipped.includes(j));assert.ok(j>=0);x.equipped.push(j)}],
  ['duplicate torso in preset',x=>{let j=x.items.findIndex((i,j)=>i.cat==='armor'&&i.slotType==='torso'&&!x.presets.A.includes(j));assert.ok(j>=0);x.presets.A.push(j)}],
  ['no primary weapon',x=>x.equipped=[armor,weapon]],
  ['third weapon',x=>{x.items.push({...x.items[weapon],itemId:undefined});x.equipped.push(x.items.length-1)}],
  ['bad preset reference',x=>x.presets.A.push(99999)]
 ];
 for(const [name,mut] of tests){
  const bad=structuredClone(valid);mut(bad);const data=JSON.stringify(bad),boot=context({disk:new Map([[KEY,data]])});
  check('Boot refuses '+name+' without rewriting stored data',()=>boot.ev('saveLock==="recovery"')&&raw(boot)===data&&boot.writes.length===0);
  const imp=context({disk:new Map([[KEY,base]])});const raw0=raw(imp),state=imp.obj('s');let ok=await importRaw(imp,bad);check('Import rejects '+name+' and preserves exact memory/primary',()=>ok===false&&raw(imp)===raw0&&same(imp.obj('s'),state));
 }
 // Existing mutations, rollback, stable item type during evolution and future alias work.
 c=context({disk:new Map([[KEY,base]])});c.ev('s.running=false;save();buyArmor("Torso")');
 let j=c.ev('s.selected'), prior=c.obj('efSlotIds(s)'), id=c.obj('s.items[s.selected].itemId'),bytes=raw(c),memory=c.obj('s');
 c.deny(KEY);check('Actual armor replacement primary write failure rolls back slot IDs, metadata, inventory and primary',()=>c.ev('equipArmor('+j+')')===false&&raw(c)===bytes&&same(c.obj('s'),memory)&&same(c.obj('efSlotIds(s)'),prior));
 c.deny(null);check('Existing same-slot replacement keeps old physical gear in bag',()=>c.ev('equipArmor('+j+')')&&c.obj('efSlotIds(s)')['armor-torso']===id&&c.ev('s.items.some(i=>i.itemId==='+JSON.stringify(prior['armor-torso'])+')')&&!c.obj('s.equipped.map(j=>s.items[j].itemId)').includes(prior['armor-torso']));
 check('Existing armor evolution preserves item ID and stable torso type',()=>c.ev('s.selected='+j+';s.items[s.selected].level=5;s.gold=10000;save();evolve(0)')&&c.obj('s.items[s.selected].slotType')==='torso'&&c.obj('s.items[s.selected].itemId')===id);
 let originalTorso=c.ev('s.items.findIndex(i=>i.name==="Traveler Tunic")');if(originalTorso>=0){c.ev('s.items['+originalTorso+'].name="Synthetic Alias";save()');check('Explicit type survives display-name changes; older reader part projection repaired if needed',()=>c.ev('s.items['+originalTorso+'].slotType==="torso"&&s.items['+originalTorso+'].part==="Torso"&&armorPart(s.items['+originalTorso+'])==="Torso"'))}
 let p0=c.obj('efSlotIds(s)');c.ev('preset("B",false)');check('Saved preset derives stable physical slot map exactly',()=>same(c.obj('efSlotIds(s,s.presets.B)'),p0));
 let secondary=c.ev('s.equipped.find(j=>j!==s.equipped[0]&&s.items[j].cat==="weapon")');check('Weapon role swap preserves armor/ring slots and swaps physical weapon IDs',()=>c.ev('equipWeapon('+secondary+',"primary")')&&c.obj('efSlotIds(s)')['weapon-primary']===p0['weapon-secondary']&&c.obj('efSlotIds(s)')['weapon-secondary']===p0['weapon-primary']&&['armor-torso','armor-legs','accessory-ring-1'].every(k=>c.obj('efSlotIds(s)')[k]===p0[k]));
 check('Preset restores exact prior physical lineup',()=>c.ev('preset("B",true)')&&same(c.obj('efSlotIds(s)'),p0));
 // Remove a physical weapon whose position precedes equipped gear. Mapping follows IDs, not indices.
 c.ev('buyWeapon("Sword");s.items[s.selected].level=5;s.items[s.selected].stats.Attack=20;save()');
 let donor=c.obj('s.items[s.selected].itemId'),stable=c.obj('efSlotIds(s)');
 check('New same-family physical donor remains distinct from equipped ID',()=>!Object.values(stable).includes(donor)&&c.ev('new Set(s.items.map(i=>i.itemId)).size===s.items.length'));
 c.ev('let moving=s.items.pop();s.items.unshift(moving);save()');
 check('Inventory reordering leaves all slot assignments bound to physical IDs',()=>same(c.obj('efSlotIds(s)'),stable)&&c.ev('s.items[0].itemId==='+JSON.stringify(donor)));
 check('Spectrum removal of earlier inventory index cannot redirect slot or preset IDs',()=>c.ev('spectrum(0)')&&same(c.obj('efSlotIds(s)'),stable)&&same(c.obj('efSlotIds(s,s.presets.B)'),stable)&&c.ev('!s.items.some(i=>i.itemId==='+JSON.stringify(donor)+')'));

 // Deterministic differential runs use real H01 vs candidate ticks, ignoring only newly added metadata/revision.
 const onlineBase=makeLegacy();onlineBase.ev('s.floor=5;s.mode="farm";s.enemy=null;s.clock=0;s.enemyClock=0;save()');const seedRaw=raw(onlineBase);
 const baseline=context({source:baselineSrc,disk:new Map([[KEY,seedRaw]])}),candidate=context({disk:new Map([[KEY,seedRaw]])});
 for(const ctx of [baseline,candidate])ctx.ev('s.running=true;for(let j=0;j<600;j++)tick(.2);s.running=false;save()');
 check('120 seconds actual combat/economy online parity vs H01',()=>verifyPreserved(candidate,baseline));
 onlineBase.ev('s.running=true;save()');const offlineRaw=raw(onlineBase);
 const off0=context({source:baselineSrc,disk:new Map([[KEY,offlineRaw]]),now:1700000120000}),off1=context({disk:new Map([[KEY,offlineRaw]]),now:1700000120000});
 check('120 seconds actual offline parity vs H01, no slot-based combat/economy changes',()=>verifyPreserved(off1,off0));
 check('Recovery and Save export both migration backup types (actual template)',()=>html.includes('onclick="efExportSlotBackup()"')&&html.includes('onclick="efExportSlotReentry()"'));
 console.log('Summary: '+pass+' passed, '+fail+' failed.');if(fail)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
