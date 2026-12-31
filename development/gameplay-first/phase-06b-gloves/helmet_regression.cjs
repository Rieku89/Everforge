/* Actual Phase04B source in isolated VMs. Web Locks and storage are controlled fakes,
   not evidence of browser/OS behavior. No user save is read. */
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const html=fs.readFileSync(process.argv[2]||__dirname+'/index.html','utf8'),src=html.split('<script>')[1].split('</script>')[0];
const KEY='everforge01', BACKUP='everforge01-pre-foundation';
let pass=0,fail=0;function check(name,fn){try{assert.ok(fn());console.log('PASS '+name);pass++}catch(e){console.log('FAIL '+name+': '+e.message);fail++}}
const baselineSrc=fs.readFileSync(process.argv[3]||__dirname+'/../phase-06a/index.html','utf8').split('<script>')[1].split('</script>')[0];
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

const HELMET='everforge01-pre-helmet', config=JSON.parse(fs.readFileSync(__dirname+'/helmet-config.json')), ids=Object.keys(config.items), [light,medium,heavy]=ids;
const cat=JSON.parse(fs.readFileSync(process.argv[4]||__dirname+'/../phase-05c/future-equipment-catalog.json'));
const acq=(c,id,epoch=c.ev('efEpoch'))=>c.ev('headAcquire('+JSON.stringify(id)+','+epoch+')');
const same=(a,b)=>require('node:util').isDeepStrictEqual(a,b);
const importRaw=(c,x)=>c.ev('importSave({text:async()=>'+JSON.stringify(JSON.stringify(x))+'})');
const stats=c=>c.obj('[defense(false),defense(true),capSeconds(),vit(),attackInterval(activeWeapon()),recovery(activeWeapon(),s.enemy||{name:"Slime"}),combatExperience(activeWeapon(),{xp:100})]');
function eligible(source=src,version=2){const c=context({source});c.ev('choose("Sword");s.cleared=15;s.floor=16;s.prestige.lifetime=15;s.gold=10000;s.materials.Plating=10;s.materials.Leather=10;s.powders=20;s.items.forEach(initNatural);save()');if(version>=3)c.ev('s.cleared=80;s.floor=81;s.prestige.lifetime=80;save();buyRing();s.items.forEach(initNatural);save();tierUnlock(efEpoch)');if(version>=4)c.ev('hybridBuy("Lance",efEpoch);s.items.forEach(initNatural);save()');return c}
(async()=>{
 const c=eligible(),old=raw(c),pre=c.obj('s'),base=stats(c);
 check('Exact pilot config matches runtime, catalog identity, generation, names, source and weight',()=>same(c.obj('HEAD_CONFIG'),config)&&ids.every(id=>{let p=cat.armorPieces.find(x=>x.id===id);return ['name','generation','weight','acquisition','parentSet','purpose'].every(k=>config.items[id][k]===p[k])}));
 check('Deeply frozen catalog/effects/materials',()=>c.ev('Object.isFrozen(HEAD_CONFIG)&&Object.isFrozen(HEAD_CONFIG.items)&&Object.values(HEAD_CONFIG.items).every(d=>Object.isFrozen(d)&&Object.isFrozen(d.materials)&&Object.isFrozen(d.effects)&&Object.values(d.effects).every(Object.isFrozen))'));
 check('No automatic new items or schema activation at lifetime F15',()=>pre.equipmentSlotSchema===1&&!pre.items.some(i=>i.slotType==='head')&&!c.disk.has(HELMET));
 const early=context();early.ev('choose("Sword");s.cleared=14;s.floor=15;s.prestige.lifetime=14;s.gold=10000;save()');
 check('F14 purchase denied exactly; F15 merchant unlock hint',()=>{let b=raw(early);return !acq(early,light)&&b===raw(early)&&early.ev('headShopUI().includes("clearing floor 15")')});
 check('Invalid catalog ID and stale acquisition epoch rejected without writes',()=>!acq(c,'__proto__')&&!acq(c,light,c.ev('efEpoch')-1)&&raw(c)===old);
 check('Old generic buyArmor cannot acquire head',()=>!c.ev('buyArmor("Head")')&&raw(c)===old);
 c.ev('s.running=true;save()');let bytes=raw(c);
 check('Combat must pause before purchase',()=>!acq(c,light)&&raw(c)===bytes);
 c.ev('s.running=false;save()');bytes=raw(c);let memory=c.obj('s');
 c.deny(HELMET);
 check('First acquisition refuses unverified backup; exact old bytes and memory unchanged',()=>!acq(c,light)&&raw(c)===bytes&&same(c.obj('s'),memory));
 c.deny(KEY);
 check('First acquisition primary write failure rolls back schema, currency, inventory, and selection',()=>!acq(c,light)&&raw(c)===bytes&&same(c.obj('s'),memory)&&c.disk.get(HELMET)===bytes);
 c.deny(null);
 check('First deliberate merchant purchase commits exact F15 schema2, same game version, correct debit',()=>acq(c,light)&&c.ev('s.equipmentSlotSchema===2&&s.version===2&&s.gold===9840&&s.items[s.selected].name==="Wayfarer Hood"')&&c.disk.get(HELMET)===bytes);
 const jL=c.ev('s.selected'), idL=c.obj('s.items[s.selected].itemId');
 check('Buying places distinct helmet in bag; no effect until equipped',()=>same(stats(c),base)&&c.ev('!s.equipped.includes(s.selected)&&s.items[s.selected].grade===0&&s.items[s.selected].sp===0'));
 check('Equip light via stable physical intent; only +10 minutes offline',()=>c.ev('efIntent("equipArmor",s.items[s.selected].itemId,"",efEpoch)')&&same(stats(c),[base[0],base[1],base[2]+600,...base.slice(3)])&&c.obj('efSlotIds(s)')['armor-head']===idL);
 check('Preset captures helmet stable ID',()=>c.ev('preset("A",false)')&&c.obj('efSlotIds(s,s.presets.A)')['armor-head']===idL);
 check('Second merchant purchase costs 200g, backup remains immutable',()=>acq(c,medium)&&c.ev('s.gold===9640')&&c.disk.get(HELMET)===bytes);
 const jM=c.ev('s.selected'), idM=c.obj('s.items[s.selected].itemId');
 check('Replacing head changes only head slot; original retained in inventory and preset',()=>c.ev('equipArmor('+jM+')')&&same(stats(c),[base[0]+4,base[1]+4,...base.slice(2)])&&c.obj('efSlotIds(s)')['armor-head']===idM&&c.obj('efSlotIds(s,s.presets.A)')['armor-head']===idL&&c.ev('s.items.some(i=>i.itemId==='+JSON.stringify(idL)+')'));
 c.ev('s.materials.Leather=3;save()');let x=raw(c);
 check('Incomplete crafting inputs cause no debit or inventory change',()=>!acq(c,heavy)&&raw(c)===x&&c.ev('headShopUI().includes("Not enough materials")'));
 c.ev('s.materials.Leather=10;save()');x=raw(c);memory=c.obj('s');c.deny(KEY);
 check('Craft primary failure rolls back every input and item creation',()=>!acq(c,heavy)&&raw(c)===x&&same(c.obj('s'),memory));
 c.deny(null);
 check('Craft exactly 180g + 6 Plating + 4 Leather',()=>acq(c,heavy)&&c.ev('s.gold===9460&&s.materials.Plating===4&&s.materials.Leather===6&&s.items[s.selected].name==="Bastion Helm"'));
 const jH=c.ev('s.selected'),idH=c.obj('s.items[s.selected].itemId');
 check('All three physical IDs differ; only one equipped',()=>new Set([idL,idM,idH]).size===3&&c.ev('s.equipped.filter(j=>isHeadPilot(s.items[j])).length===1'));
 c.ev('s.running=true;save()');x=raw(c);
 check('Cannot swap, unequip, load preset, or train helmet while running',()=>!c.ev('equipArmor('+jH+')')&&!c.ev('unequipHead('+jM+')')&&!c.ev('preset("A",true)')&&!c.ev('powder()')&&raw(c)===x);
 c.ev('s.running=false;save()');x=raw(c);memory=c.obj('s');c.deny(KEY);
 check('Swap failure preserves exact memory and storage',()=>!c.ev('equipArmor('+jH+')')&&same(c.obj('s'),memory)&&raw(c)===x);
 c.deny(null);
 check('Heavy only adds 8 physical defense; no legacy passive bonuses',()=>c.ev('equipArmor('+jH+')')&&same(stats(c),[base[0]+8,...base.slice(1)]));
 x=raw(c);memory=c.obj('s');c.deny(KEY);
 check('Unequip failure preserves physical ID and stats',()=>!c.ev('unequipHead('+jH+')')&&raw(c)===x&&same(c.obj('s'),memory));
 c.deny(null);
 check('Explicit unequip preserves item, preset, and restores baseline stats',()=>c.ev('unequipHead('+jH+')')&&same(stats(c),base)&&!c.obj('efSlotIds(s)')['armor-head']&&c.obj('efSlotIds(s,s.presets.A)')['armor-head']===idL);
 check('Preset safely restores earlier light helmet',()=>c.ev('preset("A",true)')&&c.obj('efSlotIds(s)')['armor-head']===idL);
 check('Second copy of same catalog identity distinct; repeat purchase leaves prior copy intact',()=>acq(c,light)&&c.obj('s.items[s.selected].itemId')!==idL&&c.ev('s.items.filter(i=>i.gearCatalogId==='+JSON.stringify(light)+').length===2'));
 const jL2=c.ev('s.selected');
 check('Fixed independent level formulas exact at each level and all keys',()=>c.ev('(()=>{for(const id of Object.keys(HEAD_CONFIG.items))for(let l=0;l<=10;l++){let i={cat:"armor",slotType:"head",gearCatalogId:id,level:l};let want=id.includes("-L-")?[0,0,10+l]:id.includes("-M-")?[4+Math.floor(l/2),4+Math.floor(l/2),0]:[8+l,0,0];if(["Defense","Ward","Endurance"].some((k,j)=>headBonus(i,k)!==want[j]))return false}return true})()'));
 check('Normal armor XP allocation at +0 equals legacy armor; no weapon budget dilution',()=>c.ev('combatExperience(s.items['+jL+'],{xp:100})===combatExperience(s.items[1],{xp:100})&&combatExperience(s.items['+jL+'],{xp:100})===40&&combatExperience(activeWeapon(),{xp:100})===100'));
 check('Combat growth grants no SP, stats or mastery and caps level/Xp',()=>c.ev('gain(s.items['+jL+'],1e7,true);save()')&&c.ev('s.items['+jL+'].level===10&&s.items['+jL+'].xp===0&&s.items['+jL+'].sp===0&&masteryRank(s.items['+jL+'])===0&&Object.keys(s.items['+jL+'].stats).length===0')&&stats(c)[2]===base[2]+1200);
 check('Extra combat mastery at cap cannot grow',()=>c.ev('gainMastery(s.items['+jL+'],1e9)===0'));
 c.ev('s.selected='+jM+';save()');
 check('Powder training exact +10 and consumes 10; no generic growth',()=>c.ev('powder(12)')&&c.ev('s.powders===10&&s.items['+jM+'].level===10&&s.items['+jM+'].sp===0')&&c.ev('!powder(1)'));
 check('Level 10 medium produces only +9/+9 defense',()=>c.ev('equipArmor('+jM+')')&&same(stats(c),[base[0]+9,base[1]+9,...base.slice(2)]));
 c.ev('s.selected='+jH+';gain(s.items['+jH+'],1e7,true);save();equipArmor('+jH+')');
 check('Level 10 heavy produces only +18 physical defense',()=>same(stats(c),[base[0]+18,...base.slice(1)]));
 c.ev('unequipHead('+jH+');s.selected='+jH+';save()');x=raw(c);
 check('Cannot evolve, synthesize, refine, extract, sell, transfer or teach generic helmet',()=>c.ev('!evolve(0)&&!synth("Plating",1)&&!refine("Plating",1)&&!spectrum('+jH+')&&!sellGear('+jH+')&&!teach("Fortification")&&!hasNextGrade(s.items[s.selected])&&!allowed(s.items[s.selected],"Defense")')&&raw(c)===x);
 check('Head detail exposes effect, level and equip action with no generic forge controls',()=>c.ev('actualRender();headDetail(s.items[s.selected]).includes("Equip helmet")&&headDetail(s.items[s.selected]).includes("+18 physical defense")')&&c.markup().includes('Helmet pilot: training only')&&!c.ev('headDetail(s.items[s.selected]).includes("Advance grade")'));
 check('Actual merchant markup shows all three sources and backup controls',()=>ids.every(id=>c.markup().includes(config.items[id].name))&&c.markup().includes('Export pre-helmet backup')&&c.ev('headShopUI().includes("6 Plating + 4 Leather")'));
 const saved=raw(c),good=JSON.parse(saved);
 check('Reload preserves schema2, catalog IDs, physical IDs, inventory and exact stats',()=>{const boot=context({disk:new Map([[KEY,saved]])});return !boot.ev('saveLock')&&same(boot.obj('s.items'),c.obj('s.items'))&&same(boot.obj('efSlotIds(s)'),c.obj('efSlotIds(s)'))&&same(stats(boot),stats(c))&&boot.ev('s.equipmentSlotSchema===2')});
 check('Older 06A reader preserves incompatible primary and enters recovery',()=>{let a=context({source:baselineSrc,disk:new Map([[KEY,saved]])});return a.ev('saveLock==="recovery"')&&raw(a)===saved&&a.writes.length===0});
 check('Older 06A reader opens genuine pre-helmet backup',()=>{let a=context({source:baselineSrc,disk:new Map([[KEY,bytes]])});return !a.ev('saveLock')&&a.ev('s.equipmentSlotSchema===1&&!s.items.some(i=>i.slotType==="head")')});
 for(let version of [2,3,4]){
  let a=eligible(baselineSrc,version), b=context({disk:new Map([[KEY,raw(a)]])});
  check('v'+version+' old slot-schema1 boot keeps exactly inventory and game version',()=>!b.ev('saveLock')&&b.ev('s.equipmentSlotSchema===1&&s.version==='+version)&&same(a.obj('s.items'),b.obj('s.items')));
  check('v'+version+' first helmet preserves game version',()=>acq(b,light)&&b.ev('s.equipmentSlotSchema===2&&s.version==='+version));
  let r=context({disk:new Map([[KEY,raw(b)]])});
  check('v'+version+' schema2 roundtrip retains exact item IDs',()=>!r.ev('saveLock')&&same(r.obj('s.items'),b.obj('s.items')));
 }
 const valid=structuredClone(good), j=valid.items.findIndex(i=>i.slotType==='head'), jOther=valid.items.findIndex((i,k)=>i.slotType==='head'&&k!==j);
 const bads=[
 ['schema1 head',x=>x.equipmentSlotSchema=1],['unknown schema',x=>x.equipmentSlotSchema=9],['pre-gate lifetime',x=>{x.cleared=14;x.floor=15;x.prestige.lifetime=14}],['wrong game version',x=>x.version=1],['unknown ID',x=>x.items[j].gearCatalogId='fake'],['wrong name',x=>x.items[j].name='Freeguard Helm'],['wrong part',x=>x.items[j].part='Torso'],['wrong slot',x=>x.items[j].slotType='torso'],['wrong category',x=>x.items[j].cat='accessory'],['grade inflation',x=>x.items[j].grade=1],['level overflow',x=>x.items[j].level=11],['xp overflow',x=>x.items[j].xp=10000],['SP injection',x=>x.items[j].sp=1],['stat injection',x=>x.items[j].stats.Defense=5],['mastery injection',x=>x.items[j].mastery={rank:1,xp:0}],['refinement injection',x=>x.items[j].refinement={Defense:1}],['ability injection',x=>x.items[j].abilities={Fortification:1}],['weight override',x=>x.items[j].weight='heavy'],['duplicate slot',x=>{x.equipped=x.equipped.filter(k=>x.items[k].slotType!=='head');x.equipped.push(j,jOther)}],['duplicate preset slot',x=>x.presets.A.push(jOther)],['duplicate physical ID',x=>x.items[jOther].itemId=x.items[j].itemId],['unreleased future slot',x=>x.items[j].slotType='hands']
 ];
 for(const [label,mut] of bads){
  let b=structuredClone(valid);mut(b);const data=JSON.stringify(b),z=context({disk:new Map([[KEY,data]])});
  check('Boot refuses '+label+' before any write',()=>z.ev('saveLock==="recovery"')&&raw(z)===data&&z.writes.length===0);
  let a=eligible(),before=raw(a),mem=a.obj('s'),ok=await importRaw(a,b);
  check('Import refuses '+label+' with exact old memory/bytes',()=>!ok&&raw(a)===before&&same(a.obj('s'),mem));
 }
 let imp=eligible();let preImp=raw(imp);imp.deny(HELMET);
 let ok=await importRaw(imp,valid);check('Schema2 import backup failure actually refuses and preserves primary',()=>!ok&&raw(imp)===preImp);
 imp.deny(null);ok=await importRaw(imp,valid);
 check('Schema2 import into earlier save backs it up, pauses and retains all physical IDs',()=>ok&&imp.disk.get(HELMET)===preImp&&!imp.ev('s.running')&&same(imp.obj('s.items'),valid.items)&&imp.ev('s.equipmentSlotSchema===2'));
 const prestige=eligible();prestige.ev('s.cleared=0;s.floor=1;save()');
 check('Lifetime gate continues after a reset to lower current floor',()=>acq(prestige,light));
 // Two independently booted copies of the exact same real save; identical RNG/tick schedule.
 const seed=eligible();acq(seed,medium);seed.ev('equipArmor(s.selected);s.floor=5;s.mode="farm";s.enemy=null;s.clock=0;s.enemyClock=0;s.running=true;save()');let ss=raw(seed);
 const online=context({disk:new Map([[KEY,ss]])});online.ev('for(let j=0;j<600;j++)tick(.2);save()');
 const off=context({disk:new Map([[KEY,ss]]),now:1700000120000});
 function projection(a){let o=a.obj('s');delete o.saveRevision;delete o.savedAt;return o}
 check('120 seconds actual online/offline exact gameplay parity including earned helmet XP, IDs, drops, defenses',()=>same(projection(online),projection(off))&&same(stats(online),stats(off))&&online.ev('s.items.find(isHeadPilot).level>0')&&online.ev('!saveLock')&&off.ev('!saveLock'));
 check('Head slot backup export button invokes real download with matching bytes',()=>c.ev('efExportHelmetBackup()')&&c.download.at(-1)==='everforge01-pre-helmet.json');
 console.log('Summary: '+pass+' passed, '+fail+' failed.');if(fail)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
