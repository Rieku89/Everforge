/* Actual Phase04B source in isolated VMs. Web Locks and storage are controlled fakes,
   not evidence of browser/OS behavior. No user save is read. */
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const html=fs.readFileSync(process.argv[2]||__dirname+'/index.html','utf8'),src=html.split('<script>')[1].split('</script>')[0];
const KEY='everforge01', BACKUP='everforge01-pre-foundation';
let pass=0,fail=0;function check(name,fn){try{assert.ok(fn());console.log('PASS '+name);pass++}catch(e){console.log('FAIL '+name+': '+e.message);fail++}}
const baselineSrc=fs.readFileSync(process.argv[3]||__dirname+'/../phase-06b-helmet/index.html','utf8').split('<script>')[1].split('</script>')[0];
function context({disk=new Map(),lock={held:false},supported=true,deny=null,readback=false,now=1700000000000,source=src}={}){
 let allowConfirm=true,failure=deny, corruptReadback=readback, writes=[],events={},blobs=[],download=[],release=null,fakeNow=now,markup='';
 class Clock extends Date{static now(){return fakeNow}constructor(...x){super(...(x.length?x:[fakeNow]))}}
 const locks={request(name,options,fn){assert.equal(name,'everforge01-writer');assert.equal(options.ifAvailable,true);if(lock.held){fn(null);return Promise.resolve()}lock.held=true;return Promise.resolve(fn({name})).finally(()=>{lock.held=false})}};
 let c=vm.createContext({console,crypto:crypto.webcrypto,navigator:supported?{locks}:{},Date:Clock,Blob,URL:{createObjectURL(b){blobs.push(b);return 'blob:local'},revokeObjectURL(){}},localStorage:{getItem(k){if(corruptReadback&&k===KEY&&writes.at(-1)===KEY){corruptReadback=false;return 'not the written bytes'}return disk.get(k)??null},setItem(k,v){if(k===failure)throw Error('Injected write failure');writes.push(k);disk.set(k,String(v))}},confirm:()=>allowConfirm,alert(){},setInterval(){},setTimeout(){},window:{addEventListener(n,f){events[n]=f}},document:{hidden:false,addEventListener(n,f){events[n]=f},getElementById(){return null},createElement(tag){if(tag==='template')return {set innerHTML(v){markup=v},content:{childNodes:[]}};return {click(){download.push(this.download)}}}}});
 const ev=x=>vm.runInContext(x,c); // use actual boot call, replace only DOM output, not gameplay
 const marker=source.lastIndexOf('// render();catchup(away);save();');
 ev(source.slice(0,marker));ev('const actualRender=render;render=()=>{};patch=()=>{};let seed=71;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}');ev(source.slice(marker));
 return {ev,markup:()=>markup,obj:x=>JSON.parse(ev('JSON.stringify('+x+')')),disk,writes,blobs,download,deny(k){failure=k},confirm(v){allowConfirm=v},readback(){corruptReadback=true;writes.length=0},now(n){fakeNow=n},event(n,e={}){events[n]?.(e)}};
}
const raw=c=>c.disk.get(KEY);

const GLOVES='everforge01-pre-gloves',HELMET='everforge01-pre-helmet',config=JSON.parse(fs.readFileSync(__dirname+'/gloves-config.json')),helmet=JSON.parse(fs.readFileSync(__dirname+'/helmet-config.json')),ids=Object.keys(config.items),[light,medium,heavy]=ids,headIds=Object.keys(helmet.items);
const catalog=JSON.parse(fs.readFileSync(process.argv[4]||__dirname+'/../phase-05c/future-equipment-catalog.json'));
const same=(a,b)=>require('node:util').isDeepStrictEqual(a,b);
const acq=(c,id,epoch=c.ev('efEpoch'))=>c.ev('handsAcquire('+JSON.stringify(id)+','+epoch+')');
const head=(c,id)=>c.ev('headAcquire('+JSON.stringify(id)+',efEpoch)');
const stats=c=>c.obj('[defense(false),defense(true),capSeconds(),vit(),attackInterval(activeWeapon()),recovery(activeWeapon(),{name:"Slime"}),combatExperience(activeWeapon(),{xp:100}),hitBase(activeWeapon(),{name:"Slime",hp:40,max:40,atk:4,xp:8,gold:4,mat:"Frost"})]');
const importRaw=(c,x)=>c.ev('importSave({text:async()=>'+JSON.stringify(JSON.stringify(x))+'})');
const index=(c,id)=>c.ev('s.items.findIndex(i=>i.gearCatalogId==='+JSON.stringify(id)+')');
function eligible(source=src,version=2,level=25){
 const c=context({source});c.ev('choose("Sword");s.cleared='+level+';s.floor='+(level+1)+';s.prestige.lifetime='+level+';s.gold=10000;s.powders=40;Object.assign(s.materials,{Fabric:30,Fiber:30,Leather:30,Plating:30});s.items.forEach(initNatural);save()');
 if(level>=20)c.ev('buyRing();equipRing(s.selected);s.items.forEach(initNatural);save()');
 if(version>=3)c.ev('s.cleared=80;s.floor=81;s.prestige.lifetime=80;save();tierUnlock(efEpoch)');
 if(version>=4)c.ev('hybridBuy("Lance",efEpoch);s.items.forEach(initNatural);save()');
 return c;
}
function preHead(version=2){const c=eligible(baselineSrc,version);assert.ok(head(c,headIds[0]));c.ev('equipArmor(s.selected);gain(s.items[s.selected],100,true);save();preset("A",false)');return c}
(async()=>{
 const c=eligible(),before=raw(c),base=stats(c),initial=c.obj('s');
 check('Glove config exactly matches runtime and catalog identities, names, source, weight, generation, role',()=>same(c.obj('HANDS_CONFIG'),config)&&ids.every(id=>{let p=catalog.armorPieces.find(p=>p.id===id);return p.slot==='hands'&&['name','generation','weight','acquisition','purpose','parentSet'].every(k=>p[k]===config.items[id][k])}));
 check('Helmet config byte-equivalent runtime behavior configuration unchanged',()=>same(c.obj('HEAD_CONFIG'),helmet));
 check('Deep freezing config, recipe, and effect rules',()=>c.ev('Object.isFrozen(HANDS_CONFIG)&&Object.isFrozen(HANDS_CONFIG.items)&&Object.values(HANDS_CONFIG.items).every(d=>Object.isFrozen(d)&&Object.isFrozen(d.materials)&&Object.isFrozen(d.effects)&&Object.values(d.effects).every(Object.isFrozen))'));
 check('All recipes non-circular and reachable from existing 12g merchant resources',()=>c.ev('Object.values(HANDS_CONFIG.items).every(d=>d.acquisition==="Crafted"&&Object.keys(d.materials).every(k=>Object.hasOwn(mats,k)))'));
 check('F25 alone does not grant items, schema or backup',()=>initial.equipmentSlotSchema===1&&!initial.items.some(i=>i.slotType==='hands')&&!c.disk.has(GLOVES));
 const early=eligible(src,2,24),old=raw(early);
 check('F24 denied without byte changes, exact F25 unlock hint',()=>!acq(early,light)&&raw(early)===old&&early.ev('handsShopUI().includes("clearing floor 25")'));
 check('Invalid ID, prototype key, stale epoch, generic buyArmor cannot acquire hands',()=>!acq(c,'fake')&&!acq(c,'constructor')&&!acq(c,light,c.ev('efEpoch')-1)&&!c.ev('buyArmor("Hands")')&&raw(c)===before);
 c.confirm(false);
 check('Cancelled first activation leaves exact bytes and no backup',()=>!acq(c,light)&&raw(c)===before&&!c.disk.has(GLOVES));c.confirm(true);
 c.ev('s.running=true;save()');let bytes=raw(c);
 check('Running blocks crafting with no write',()=>!acq(c,light)&&bytes===raw(c));c.ev('s.running=false;save()');
 c.ev('s.materials.Fabric=5;save()');bytes=raw(c);
 check('Missing recipe ingredient rejected and UI identifies shortage',()=>!acq(c,light)&&bytes===raw(c)&&c.ev('handsShopUI().includes("Not enough materials")'));
 c.ev('s.materials.Fabric=30;s.gold=169;save()');bytes=raw(c);
 check('Not enough gold rejected without debit',()=>!acq(c,light)&&raw(c)===bytes&&c.ev('handsShopUI().includes("Not enough gold")'));
 c.ev('s.gold=10000;save()');bytes=raw(c);let memory=c.obj('s');
 c.deny(GLOVES);
 check('Pre-gloves backup write failure leaves exact state and primary',()=>!acq(c,light)&&raw(c)===bytes&&same(c.obj('s'),memory));
 c.deny(KEY);
 check('Primary write failure after backup leaves version, materials and inventory unchanged',()=>!acq(c,light)&&raw(c)===bytes&&same(c.obj('s'),memory)&&c.disk.get(GLOVES)===bytes);
 c.deny(null);
 check('Direct schema1 to schema3 opt-in allowed without helmet; exact cost and input debit',()=>acq(c,light)&&c.ev('s.version===2&&s.equipmentSlotSchema===3&&s.gold===9830&&s.materials.Fabric===24&&s.materials.Fiber===27&&s.items[s.selected].name==="Veilweaver Gloves"')&&c.disk.get(GLOVES)===bytes&&!c.disk.has(HELMET));
 const jL=c.ev('s.selected'),idL=c.obj('s.items[s.selected].itemId'),preGloves=bytes;
 check('Purchased gloves placed in bag; no stat effect before equip',()=>same(stats(c),base)&&!c.ev('s.equipped.includes(s.selected)'));
 check('Direct stable-ID equip adds only +3 magic defense and preserves all legacy slots',()=>c.ev('efIntent("equipArmor",s.items[s.selected].itemId,"",efEpoch)')&&same(stats(c),[base[0],base[1]+3,...base.slice(2)])&&c.obj('efSlotIds(s)')['armor-hands']===idL);
 check('Direct first glove save followed by first helmet acquisition does not downgrade schema or overwrite pre-gloves',()=>head(c,headIds[0])&&c.ev('s.equipmentSlotSchema===3')&&c.disk.get(GLOVES)===preGloves&&!c.disk.has(HELMET));
 const jHL=c.ev('s.selected'),idHL=c.obj('s.items[s.selected].itemId');
 check('Head can be equipped with hands; independent +10 min and +3 ward',()=>c.ev('equipArmor(s.selected)')&&same(stats(c),[base[0],base[1]+3,base[2]+600,...base.slice(3)])&&c.obj('efSlotIds(s)')['armor-hands']===idL&&c.obj('efSlotIds(s)')['armor-head']===idHL);
 check('Actual preset binds both physical IDs',()=>c.ev('preset("A",false)')&&c.obj('efSlotIds(s,s.presets.A)')['armor-head']===idHL&&c.obj('efSlotIds(s,s.presets.A)')['armor-hands']===idL);
 check('Medium crafting exact 210g, 5 Leather and 4 Fabric after light/helmet',()=>acq(c,medium)&&c.ev('s.gold===9460&&s.materials.Leather===25&&s.materials.Fabric===20&&s.items[s.selected].name==="Saltmarsh Grips"')&&c.disk.get(GLOVES)===preGloves);
 const jM=c.ev('s.selected'),idM=c.obj('s.items[s.selected].itemId');
 check('Light to medium swap removes ward, only adds +1 kill heal; head and old copy untouched',()=>c.ev('equipArmor('+jM+')')&&same(stats(c),[base[0],base[1],base[2]+600,base[3],base[4],base[5]+1,...base.slice(6)])&&c.obj('efSlotIds(s)')['armor-head']===idHL&&c.obj('efSlotIds(s,s.presets.A)')['armor-hands']===idL&&c.ev('s.items['+jL+'].itemId==='+JSON.stringify(idL)));
 bytes=raw(c);memory=c.obj('s');c.deny(KEY);
 check('Repeat crafting write failure rolls back exact debit and inventory',()=>!acq(c,heavy)&&raw(c)===bytes&&same(c.obj('s'),memory));c.deny(null);
 check('Heavy crafting exact 240g, 8 plating, 3 leather',()=>acq(c,heavy)&&c.ev('s.gold===9220&&s.materials.Plating===22&&s.materials.Leather===22&&s.items[s.selected].name==="Bastion Gauntlets"'));
 const jH=c.ev('s.selected'),idH=c.obj('s.items[s.selected].itemId');
 check('All glove physical IDs differ and only one pair equipped',()=>new Set([idL,idM,idH]).size===3&&c.ev('s.equipped.filter(j=>isHandsPilot(s.items[j])).length===1'));
 c.ev('s.running=true;save()');bytes=raw(c);
 check('Running rejects swaps, unequip, preset load, and powder without writes',()=>!c.ev('equipArmor('+jH+')')&&!c.ev('unequipHands('+jM+')')&&!c.ev('preset("A",true)')&&!c.ev('powder(1)')&&bytes===raw(c));
 c.ev('s.running=false;save()');bytes=raw(c);memory=c.obj('s');c.deny(KEY);
 check('Equip swap failure preserves primary, memory, both slot IDs',()=>!c.ev('equipArmor('+jH+')')&&bytes===raw(c)&&same(c.obj('s'),memory));c.deny(null);
 check('Heavy equipped adds +4 defense and preserves head offline bonus exactly',()=>c.ev('equipArmor('+jH+')')&&same(stats(c),[base[0]+4,base[1],base[2]+600,...base.slice(3)]));
 bytes=raw(c);memory=c.obj('s');c.deny(KEY);
 check('Unequip failure rolls back exact memory and bytes',()=>!c.ev('unequipHands('+jH+')')&&bytes===raw(c)&&same(c.obj('s'),memory));c.deny(null);
 check('Unequip hands keeps head, restores baseline combat, preserves old preset',()=>c.ev('unequipHands('+jH+')')&&same(stats(c),[base[0],base[1],base[2]+600,...base.slice(3)])&&!c.obj('efSlotIds(s)')['armor-hands']&&c.obj('efSlotIds(s,s.presets.A)')['armor-hands']===idL);
 check('Preset reload restores head and hands exactly',()=>c.ev('preset("A",true)')&&c.obj('efSlotIds(s)')['armor-head']===idHL&&c.obj('efSlotIds(s)')['armor-hands']===idL);
 check('Wrong-slot unequip calls cannot remove other armor',()=>!c.ev('unequipHead('+jL+')')&&!c.ev('unequipHands('+jHL+')'));
 check('Repeat copy has distinct physical ID and original remains intact',()=>acq(c,light)&&c.obj('s.items[s.selected].itemId')!==idL&&c.ev('s.items.filter(i=>i.gearCatalogId==='+JSON.stringify(light)+').length===2'));
 check('Glove XP allocation exactly ordinary armor, not weapon XP; 80/20 split unchanged',()=>c.ev('combatExperience(s.items['+jL+'],{xp:100})===combatExperience(s.items[1],{xp:100})&&combatExperience(s.items['+jL+'],{xp:100})===40&&combatExperience(activeWeapon(),{xp:100})===100'));
 c.ev('buyWeapon("Hammer");equipWeapon(s.selected,"secondary");s.items.forEach(initNatural);save()');
 check('Two weapons conserve 100 XP, glove independently gets 40, no dilution',()=>c.ev('weapons().map(i=>combatExperience(i,{xp:100})).sort((a,b)=>a-b).join()==="20,80"&&combatExperience(s.items['+jL+'],{xp:100})===40'));
 check('Fixed gloves formulas exact for every level and bonus type',()=>c.ev('(()=>{for(const id of Object.keys(HANDS_CONFIG.items))for(let l=0;l<=10;l++){const i={cat:"armor",slotType:"hands",gearCatalogId:id,level:l};const want=id.includes("-L-")?[0,3+Math.floor(l/2),0,0]:id.includes("-M-")?[0,0,0,1+Math.floor(l/5)]:[4+Math.floor(l/2),0,0,0];if(["Defense","Ward","Endurance","Recovery"].some((k,j)=>handsBonus(i,k)!==want[j]))return false}return true})()'));
 check('Combat growth caps +10, XP0, SP0, no generic mastery at overflow',()=>c.ev('gain(s.items['+jL+'],1e7,true);save()')&&c.ev('s.items['+jL+'].level===10&&s.items['+jL+'].xp===0&&s.items['+jL+'].sp===0&&gainMastery(s.items['+jL+'],1e9)===0&&Object.keys(s.items['+jL+'].stats).length===0'));
 c.ev('s.selected='+jM+';save()');
 check('Powder exact +10, spends 10, no unbounded training',()=>c.ev('powder(13)')&&c.ev('s.powders===30&&s.items['+jM+'].level===10&&s.items['+jM+'].sp===0&&!powder(1)'));
 c.ev('s.selected='+jH+';gain(s.items[s.selected],1e7,true);save()');bytes=raw(c);
 check('Generic evolution, synthesis, refinement, extraction, selling and teaching denied',()=>c.ev('!evolve(0)&&!synth("Plating",1)&&!refine("Plating",1)&&!spectrum('+jH+')&&!sellGear('+jH+')&&!teach("Fortification")&&!hasNextGrade(s.items[s.selected])&&!allowed(s.items[s.selected],"Defense")')&&bytes===raw(c));
 check('Actual hands detail and merchant templates show action, bonus, training limits and recipe',()=>c.ev('actualRender();handsDetail(s.items[s.selected]).includes("Equip gloves")&&handsDetail(s.items[s.selected]).includes("+9 physical defense")')&&c.markup().includes('Gloves pilot: training only')&&c.markup().includes('8 Plating + 3 Leather')&&c.markup().includes('Export pre-gloves backup'));
 check('Actual recovery backup export available and filename exact',()=>c.ev('efExportGlovesBackup()')&&c.download.at(-1)==='everforge01-pre-gloves.json');
 // Exhaustive actual combinations at +0 and +10. Test unaffected HP, speed, attack and XP.
 const matrix=eligible();for(let id of headIds)assert.ok(head(matrix,id));for(let id of ids)assert.ok(acq(matrix,id));const matrixBase=stats(matrix);
 const expected=(h,g,l)=>{let e=[...matrixBase];for(let [d,kind] of [[helmet.items[h],'head'],[config.items[g],'hands']])if(d)for(const [k,[b,n,t]] of Object.entries(d.effects)){let i={Defense:0,Ward:1,Endurance:2,Recovery:5}[k];e[i]+=(b+Math.floor(l*n/t))*(k==='Endurance'?60:1)}return e};
 for(const l of [0,10]){
  if(l===10)matrix.ev('for(let i of s.items.filter(isPilotArmor))gain(i,1e7,true);save()');
  for(const h of [null,...headIds])for(const g of [null,...ids]){
   matrix.ev('(()=>{let a=s.equipped.find(j=>isHeadPilot(s.items[j]));if(a!==undefined)unequipHead(a);let b=s.equipped.find(j=>isHandsPilot(s.items[j]));if(b!==undefined)unequipHands(b)})()');
   if(h)matrix.ev('equipArmor('+index(matrix,h)+')');if(g)matrix.ev('equipArmor('+index(matrix,g)+')');
   check('Actual combined +'+l+' slots '+(h?helmet.items[h].name:'empty head')+' / '+(g?config.items[g].name:'empty hands'),()=>same(stats(matrix),expected(h,g,l)));
  }
 }
 // Use real combat reward and fightStep, not just UI preview or arithmetic.
 function freshFight(id,level=0){
  let a=eligible();if(id){assert.ok(acq(a,id));a.ev('equipArmor(s.selected);for(let j=0;j<'+level+';j++)gain(s.items[s.selected],xp(s.items[s.selected]),true);save()')}
  a.ev('s.floor=1;s.mode="farm";s.enemy=null;spawn();s.hp=30;s.clock=0;s.enemyClock=0;save()');return a;
 }
 const heal0=freshFight(null),heal1=freshFight(medium,10);
 for(let a of [heal0,heal1])a.ev('reward();save()');
 check('Actual kill reward gives exactly +3 additional HP at +10, no extra gold/material rewards',()=>heal1.ev('s.hp')===heal0.ev('s.hp')+3&&heal1.ev('s.kills')===heal0.ev('s.kills')&&same(heal1.obj('s.materials'),(()=>{let m=heal0.obj('s.materials');m.Leather-=5;m.Fabric-=4;return m})()));
 const hit0=freshFight(null),hit1=freshFight(heavy,10);
 for(let a of [hit0,hit1])a.ev('s.hp=100;s.enemyClock=1.9;s.clock=0;s.enemy.atk=100;s.enemy.name="Slime";fightStep(.2,s.enemy,activeWeapon(),()=>{},()=>{})');
 check('Actual incoming physical hit decreases exactly by bounded defense formula',()=>Math.abs((100-hit1.ev('s.hp'))-10000/(100+base[0]+9))<1e-9&&hit1.ev('s.hp')>hit0.ev('s.hp'));
 const w0=freshFight(null),w1=freshFight(light,10);
 for(let a of [w0,w1])a.ev('s.hp=100;s.enemyClock=1.9;s.clock=0;s.enemy.atk=100;s.enemy.name="Crystal Wisp";fightStep(.2,s.enemy,activeWeapon(),()=>{},()=>{})');
 check('Actual incoming magical hit decreases by bounded ward formula',()=>w1.ev('magicEnemy(s.enemy)')&&Math.abs((100-w1.ev('s.hp'))-10000/(100+base[1]+8))<1e-9&&w1.ev('s.hp')>w0.ev('s.hp'));
 // Canonical saves from actual prior build and tested supported game versions.
 for(let v of [2,3,4]){
  let old=preHead(v),prior=raw(old),a=context({disk:new Map([[KEY,prior]])});
  check('v'+v+' schema2 reload preserves exact prior inventory, slot IDs and stats',()=>!a.ev('saveLock')&&a.ev('s.equipmentSlotSchema===2&&s.version==='+v)&&same(a.obj('s.items'),old.obj('s.items'))&&same(a.obj('efSlotIds(s)'),old.obj('efSlotIds(s)'))&&same(stats(a),stats(old)));
  let prev=raw(a),oldMap=a.obj('efSlotIds(s)');
  check('v'+v+' schema2-to-3 keeps prior head level/item/preset, game version and compatible backup',()=>acq(a,light)&&a.ev('s.equipmentSlotSchema===3&&s.version==='+v)&&a.disk.get(GLOVES)===prev&&same(a.obj('efSlotIds(s)'),oldMap)&&same(a.obj('s.items.filter(isHeadPilot)'),old.obj('s.items.filter(isHeadPilot)')));
  let newer=context({disk:new Map([[KEY,raw(a)]])});
  check('v'+v+' schema3 roundtrip keeps all exact items and physical slot IDs',()=>!newer.ev('saveLock')&&same(newer.obj('s.items'),a.obj('s.items'))&&same(newer.obj('efSlotIds(s)'),a.obj('efSlotIds(s)')));
  let earlier=context({source:baselineSrc,disk:new Map([[KEY,raw(a)]])});
  check('v'+v+' old helmet runtime refuses schema3, exact bytes not rewritten',()=>earlier.ev('saveLock==="recovery"')&&raw(earlier)===raw(a)&&earlier.writes.length===0);
  let backup=context({source:baselineSrc,disk:new Map([[KEY,a.disk.get(GLOVES)]])});
  check('v'+v+' pre-gloves snapshot opens in helmet runtime, retains exact head identity',()=>!backup.ev('saveLock')&&backup.ev('s.equipmentSlotSchema===2')&&same(backup.obj('s.items.filter(isHeadPilot)'),old.obj('s.items.filter(isHeadPilot)')));
 }
 // Schema3 invalid mutations on both boot and explicit whole-save import.
 let valid=c.obj('s'),j=valid.items.findIndex(i=>i.slotType==='hands'),jOther=valid.items.findIndex((i,k)=>i.slotType==='hands'&&k!==j);
 const bads=[
 ['schema1 with gloves',x=>x.equipmentSlotSchema=1],['schema2 with gloves',x=>x.equipmentSlotSchema=2],['future schema',x=>x.equipmentSlotSchema=4],['null schema',x=>x.equipmentSlotSchema=null],['before lifetime F25',x=>{x.cleared=24;x.floor=25;x.prestige.lifetime=24}],['unsupported game version',x=>x.version=1],['unknown identity',x=>x.items[j].gearCatalogId='fake'],['wrong catalog name',x=>x.items[j].name='Bastion Gauntlets'],['wrong part',x=>x.items[j].part='Head'],['wrong slot',x=>x.items[j].slotType='head'],['locked feet',x=>x.items[j].slotType='feet'],['wrong category',x=>x.items[j].cat='accessory'],['grade inflation',x=>x.items[j].grade=1],['level overflow',x=>x.items[j].level=11],['max XP overflow',x=>x.items[j].xp=1000],['SP injection',x=>x.items[j].sp=1],['stat injection',x=>x.items[j].stats.Ward=1],['mastery injection',x=>x.items[j].mastery={rank:1,xp:0}],['refinement injection',x=>x.items[j].refinement={Ward:1}],['ability injection',x=>x.items[j].abilities={Ward:1}],['weight override',x=>x.items[j].weight='heavy'],['duplicate hands equipped',x=>{x.equipped=x.equipped.filter(k=>x.items[k].slotType!=='hands');x.equipped.push(j,jOther)}],['duplicate hands in preset',x=>x.presets.A.push(jOther)],['duplicate physical ID',x=>x.items[jOther].itemId=x.items[j].itemId],['catalog crystal injection',x=>x.crystals.push({cat:'armor',grade:0,slotType:'hands',stats:{Ward:10},abilities:{}})]
 ];
 for(const [label,mut] of bads){let b=structuredClone(valid);mut(b);let data=JSON.stringify(b),boot=context({disk:new Map([[KEY,data]])});
  check('Boot refuses '+label+' without primary rewrite',()=>boot.ev('saveLock==="recovery"')&&raw(boot)===data&&boot.writes.length===0);
  let z=eligible(),old=raw(z),mem=z.obj('s'),ok=await importRaw(z,b);
  check('Import refuses '+label+' with exact older bytes and memory',()=>!ok&&raw(z)===old&&same(z.obj('s'),mem));
 }
 for(let oldSchema of [1,2]){
  let a=oldSchema===1?eligible():context({disk:new Map([[KEY,raw(preHead())]])}),b=raw(a);a.deny(GLOVES);
  let ok=await importRaw(a,valid);check('Import schema'+oldSchema+' to 3 backup failure preserves earlier account',()=>!ok&&raw(a)===b);
  a.deny(KEY);ok=await importRaw(a,valid);check('Import schema'+oldSchema+' to 3 primary failure preserves earlier account',()=>!ok&&raw(a)===b&&a.disk.get(GLOVES)===b);
  a.deny(null);ok=await importRaw(a,valid);check('Import schema'+oldSchema+' to 3 succeeds with backup, exact items, pause and schema',()=>ok&&a.disk.get(GLOVES)===b&&same(a.obj('s.items'),valid.items)&&a.ev('s.equipmentSlotSchema===3&&!s.running'));
 }
 let gate=eligible();gate.ev('s.cleared=0;s.floor=1;save()');check('Lifetime unlock survives prestige reset to current floor1',()=>acq(gate,light));
 // Same seed/clock/ticks, dual weapon + both pilot slots; compare all gameplay state except timestamp and revision.
 const seed=eligible();head(seed,headIds[1]);seed.ev('equipArmor(s.selected)');acq(seed,medium);seed.ev('equipArmor(s.selected);buyWeapon("Hammer");equipWeapon(s.selected,"secondary");s.items.forEach(initNatural);s.floor=5;s.mode="farm";s.enemy=null;s.clock=0;s.enemyClock=0;s.running=true;save()');
 let start=raw(seed),online=context({disk:new Map([[KEY,start]])}),off=context({disk:new Map([[KEY,start]]),now:1700000120000});
 online.ev('for(let j=0;j<600;j++)tick(.2);save()');const projection=a=>{let x=a.obj('s');delete x.savedAt;delete x.saveRevision;return x};
 check('120 seconds actual deterministic online/offline parity with two weapons and both slots; both earn XP',()=>same(projection(online),projection(off))&&same(stats(online),stats(off))&&online.ev('s.items.find(isHeadPilot).level>0&&s.items.find(isHandsPilot).level>0&&!saveLock')&&off.ev('!saveLock'));
 check('Auto-route changes invalidate measured build on real glove switchover',()=>{let a=eligible();acq(a,light);a.ev('equipArmor(s.selected);s.automation=newAutomation();save()');let epoch=a.ev('s.automation.epoch');acq(a,heavy);return a.ev('equipArmor(s.selected)')&&a.ev('s.automation.epoch')>epoch});

 // Check schema2 -> 3 transactional boundary on an actual prior helmet save and explicit older import.
 const oldHelm=preHead(),oldHelmRaw=raw(oldHelm), priorMarker2=context({disk:new Map([[KEY,oldHelmRaw],[HELMET,oldHelm.disk.get(HELMET)]])});
 let p2=raw(priorMarker2),p2mem=priorMarker2.obj('s'),preHelmetExpected=priorMarker2.disk.get(HELMET);
 priorMarker2.deny(GLOVES);check('Prior helmet account first craft backup failure keeps exact level, IDs and bytes',()=>!acq(priorMarker2,medium)&&raw(priorMarker2)===p2&&same(priorMarker2.obj('s'),p2mem));
 priorMarker2.deny(KEY);check('Prior helmet account first craft primary failure keeps exact state and both backups',()=>!acq(priorMarker2,medium)&&raw(priorMarker2)===p2&&same(priorMarker2.obj('s'),p2mem)&&priorMarker2.disk.get(GLOVES)===p2&&priorMarker2.disk.get(HELMET)===preHelmetExpected);
 priorMarker2.deny(null);check('Prior helmet account first craft retry succeeds without overwriting pre-helmet',()=>acq(priorMarker2,medium)&&priorMarker2.ev('s.equipmentSlotSchema===3')&&priorMarker2.disk.get(HELMET)===preHelmetExpected);
 let oldImport=await importRaw(priorMarker2,JSON.parse(oldHelmRaw));check('Explicit schema2 import from schema3 does not replace compatible pre-helmet backup with incompatible bytes',()=>oldImport&&priorMarker2.ev('s.equipmentSlotSchema===2')&&priorMarker2.disk.get(HELMET)===preHelmetExpected&&same(priorMarker2.obj('s.items'),oldHelm.obj('s.items')));
 const routed=eligible();acq(routed,medium);routed.ev('equipArmor(s.selected);s.automation=newAutomation();s.floor=5;s.mode="farm";spawn();s.items[s.selected].xp=xp(s.items[s.selected])-1;save()');
 let routeEpoch=routed.ev('s.automation.epoch');
 check('Actual reward-level growth invalidates stale route measurements for new glove effects',()=>routed.ev('reward();save()')&&routed.ev('s.items.find(isHandsPilot).level')>0&&routed.ev('s.automation.epoch')>routeEpoch);
 console.log('Summary: '+pass+' passed, '+fail+' failed.');if(fail)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
