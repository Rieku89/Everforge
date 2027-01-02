'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto');
function load(file, raw=null){
 const html=fs.readFileSync(file,'utf8'),src=html.split('<script type="text/plain" id="alphaGame">')[1].split('</script>')[0];
 let markup='',scrolls=0;
 const KEY='everforge-alpha-accessory-a5c-v1',storage=new Map(raw?[[KEY,raw]]:[]);
 const c=vm.createContext({console,crypto:webcrypto,TextEncoder,AlphaSession:{locked:true,verifiedRaw:raw},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},Date,Blob,URL,confirm:()=>true,alert:()=>{},setInterval(){},setTimeout(){},location:{protocol:'file:',reload(){}},window:{addEventListener(){},scrollTo(){scrolls++}},document:{hidden:false,addEventListener(){},activeElement:null,createElement(t){if(t==='template')return {set innerHTML(v){markup=v},content:{childNodes:[]}};return {}},getElementById(){return {childNodes:[],showModal(){}}}}});
 const ev=s=>vm.runInContext(s,c);
 ev(src.slice(0,src.lastIndexOf('render();catchup(away);save();')));
 return {ev,markup:()=>markup,scrolls:()=>scrolls,raw:()=>storage.get(KEY),backup:()=>storage.get(KEY+'-pre-collection-30017')};
}
const old=load('../prestige-legacy-playtest/index.html');
old.ev("choose('Sword');s.gold=50000;s.materials={Leather:90,Plating:90,Fabric:90,Fiber:90};s.pilotWorld.clearedThrough={'r01-b01':40};s.pilotWorld.position={floor:40,mode:'farm'};syncPosition();save();buyCatalogArmor('EF-ARM-L-T1-02-TORSO');");
const raw=old.raw(),c=load('index.html',raw),ev=c.ev;
assert.deepEqual(JSON.parse(ev('JSON.stringify(s)')),{...JSON.parse(raw),version:30018});
assert.equal(ev('save()'),true);
const snapshot=JSON.parse(c.raw());assert.equal(snapshot.version,30018);
assert.equal(c.backup(),raw);
assert.equal(snapshot.gearCollection.discovered['T1-SW-000'],true);
assert.equal(snapshot.gearCollection.discovered['EF-ARM-L-T1-02-TORSO|0'],true);
assert.equal(snapshot.armorRecovery,undefined);
assert.deepEqual(snapshot.items,JSON.parse(raw).items);
assert.equal(ev("Collection.count(s.gearCollection,'t1-armor')"),1);
assert.deepEqual(JSON.parse(ev('JSON.stringify(Collection.totals)')),{'t1-weapon':150,'t1-armor':405,'t1-accessory':90,guardian:15,'t2-weapon':117});
console.log('PASS direct alpha.10 migration, owned equipment preserved, existing verified forms indexed; 777 eligible released forms (Tier II gate retained)');
const armor=JSON.parse(ev("JSON.stringify(Slots.data.pieces.filter(p=>p.generation===1).map(p=>[p.id,p.acquisition,Collection.recipe(p)]))"));
assert.equal(armor.filter(x=>x[1]==='Intact').length,17);assert.equal(armor.filter(x=>x[1]==='Crafted').length,25);assert.equal(armor.filter(x=>x[1]==='Damaged').length,3);
ev("s.gold=1e6;s.materials={Leather:1000,Plating:1000,Fabric:1000,Fiber:1000};save()");
for(const [id,mode,r] of armor){
 const before=JSON.parse(ev('JSON.stringify([s.gold,s.materials,s.items.length])'));
 if(mode!=='Crafted'){assert.equal(ev('craftCatalogArmor('+JSON.stringify(id)+')'),false);continue}
 assert.equal(ev('craftCatalogArmor('+JSON.stringify(id)+')'),true);
 assert.equal(ev('s.gold'),before[0]-r.gold);assert.equal(ev('s.items.length'),before[2]+1);
 assert.equal(ev('s.items[s.selected].armorDesignId'),id);assert.equal(ev('s.items[s.selected].grade'),0);
 for(const [k,n] of Object.entries(r.materials))assert.equal(ev('s.materials['+JSON.stringify(k)+']'),before[1][k]-n);
 assert.equal(ev('s.gearCollection.discovered['+JSON.stringify(id+'|0')+']'),true);
}
const crafted=armor.find(x=>x[1]==='Crafted'),[craftedId,,recipe]=crafted;
ev("s.gold=0;save()");const beforeFail=ev('JSON.stringify(s)');assert.equal(ev('craftCatalogArmor('+JSON.stringify(craftedId)+')'),false);assert.equal(ev('JSON.stringify(s)'),beforeFail);ev('s.gold=100000;save()');
const count=ev("Collection.count(s.gearCollection,'t1-armor')");assert.equal(ev('buyCatalogArmor('+JSON.stringify(craftedId)+')'),true);
assert.equal(ev("Collection.count(s.gearCollection,'t1-armor')"),count);
assert.equal(ev('claimCollectionReward("t1-armor",5)'),true);
const g=ev('s.gold'),fabric=ev('s.materials.Fabric');
assert.equal(ev('claimCollectionReward("t1-armor",5)'),false);assert.equal(ev('s.gold'),g);assert.equal(ev('s.materials.Fabric'),fabric);
assert.equal(ev('claimCollectionReward("t1-armor",405)'),false);
assert.equal(ev('claimCollectionReward("t2-weapon",1)'),false);
ev("setTab('journal');journalPage='Collection';collectionGroup='t1-armor';render()");assert.match(c.markup(),/Equipment Collection/);assert.match(c.markup(),/Claimed/);
console.log('PASS all 25 actual recipes, 17 intact and 3 damaged cannot use crafted pathway, atomic insufficient-fund rejection, duplicate acquisition causes no discovery, one-time collection milestone and locked future group UI');
const damaged=armor.filter(x=>x[1]==='Damaged');
assert.equal(ev('recoverDamagedArmor('+JSON.stringify(damaged[0][0])+')'),false);
assert.equal(ev('armorRecoveryKill({boss:true},40,"farm")'),false);
assert.equal(ev('armorRecoveryKill({boss:false},40,"push")'),false);
ev("s.running=false;save();farm(1)");
for(let k=0;k<30;k++)ev("s.hp=vit();s.wait=0;s.enemy=null;spawn();s.enemy.hp=1;s.clock=999;normalTick(.2)");
ev('s.running=false;save()');
assert.equal(ev('s.armorRecovery.kills'),30);assert.equal(ev('recoveryCredits()'),3);
for(const [id,,r] of damaged){
 const literal=JSON.stringify(id),len=ev('s.items.length');
 assert.equal(ev('recoverDamagedArmor('+literal+')'),true);
 const serial=ev('s.armorRecovery.pending['+literal+']');
 assert.ok(serial>0);assert.equal(ev('s.items.length'),len);
 assert.equal(ev('recoverDamagedArmor('+literal+')'),false);
 const prev=JSON.parse(ev('JSON.stringify([s.gold,s.materials])'));
 assert.equal(ev('restoreDamagedArmor('+literal+')'),true);assert.equal(ev('s.items.length'),len+1);
 assert.equal(ev('s.items[s.selected].restoredArmor'),serial);
 assert.equal(ev('s.items[s.selected].armorDesignId'),id);
 assert.equal(ev('s.gold'),prev[0]-r.gold);
 for(const [k,n] of Object.entries(r.materials))assert.equal(ev('s.materials['+JSON.stringify(k)+']'),prev[1][k]-n);
 assert.equal(ev('restoreDamagedArmor('+literal+')'),false);
}
assert.equal(ev('recoveryCredits()'),0);
assert.equal(ev('storageBlocked'),false);
let reloaded=load('index.html',c.raw());assert.equal(reloaded.ev('s.items.filter(i=>i.restoredArmor).length'),3);
assert.equal(reloaded.ev('s.armorRecovery.issued'),3);
for(const mutation of ["q.armorRecovery.issued=99","q.armorRecovery.pending['fake']=1","q.gearCollection.discovered['fake']=true","q.gearCollection.claimed['t1-armor:405']=true","q.items.find(i=>i.restoredArmor).restoredArmor=1000"]){assert.throws(()=>reloaded.ev("(()=>{let q=JSON.parse(JSON.stringify(s));"+mutation+";Account.validate(q)})()"))}
console.log('PASS 30 actual qualifying farm kills, three recoveries/restorations, separate pending serial preserved on restore, no duplicate restoration, load and invalid-ledger rejection');
ev("s.running=false;save();buyWeapon('Hammer')");const w=ev('s.selected');assert.equal(ev("s.gearCollection.discovered['T1-HM-000']"),true);
ev('sellGear('+w+')');assert.equal(ev("s.gearCollection.discovered['T1-HM-000']"),true);assert.equal(ev('storageBlocked'),false);
console.log('PASS collection discovery persists after legitimate sale; no award for duplicate copies');
// Record actual online/offline salvage, then resume the pending serial rather than awarding equipment early.
ev("s.running=false;save();farm(1);s.items[s.equipped[0]].stats.Attack=30;s.savedAt=Date.now()-120000;lastRaw=JSON.stringify(s);localStorage.setItem(Account.KEY,lastRaw);catchup(s.savedAt)");
assert.equal(ev('storageBlocked'),false);assert.ok(ev('s.armorRecovery.kills')>30);
ev('s.running=false;save()');
assert.ok(ev('recoveryCredits()')>0);
const id=damaged[0][0],lit=JSON.stringify(id);
assert.equal(ev('recoverDamagedArmor('+lit+')'),true);
const pending=ev('s.armorRecovery.pending['+lit+']'),r2=load('index.html',c.raw());
assert.equal(r2.ev('s.armorRecovery.pending['+lit+']'),pending);
r2.ev("s.gold=0;save()");
const noFunds=r2.ev('JSON.stringify(s)');
assert.equal(r2.ev('restoreDamagedArmor('+lit+')'),false);assert.equal(r2.ev('JSON.stringify(s)'),noFunds);
r2.ev('s.gold=1000;save()');assert.equal(r2.ev('restoreDamagedArmor('+lit+')'),true);
assert.equal(r2.ev('s.items[s.selected].restoredArmor'),pending);
assert.equal(r2.ev('claimCollectionReward("t1-armor",5)'),false);
console.log('PASS actual offline catchup earns recovery progress; pending serial and once-only collection reward survive reload; insufficient restoration funds leave pending intact');
