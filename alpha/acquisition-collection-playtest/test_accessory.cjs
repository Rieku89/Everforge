'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto');
function load(file, raw=null){
 const html=fs.readFileSync(file,'utf8'),src=html.split('<script type="text/plain" id="alphaGame">')[1].split('</script>')[0];
 let markup='',scrolls=0;
 const KEY='everforge-alpha-accessory-a5c-v1',storage=new Map(raw?[[KEY,raw]]:[]);
 const c=vm.createContext({console,crypto:webcrypto,TextEncoder,AlphaSession:{locked:true,verifiedRaw:raw},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},Date,Blob,URL,confirm:()=>true,alert:()=>{},setInterval(){},setTimeout(){},location:{protocol:'file:',reload(){}},window:{addEventListener(){},scrollTo(){scrolls++}},document:{hidden:false,addEventListener(){},activeElement:null,createElement(t){if(t==='template')return {set innerHTML(v){markup=v},content:{childNodes:[]}};return {}},getElementById(){return {childNodes:[]}}}});
 const ev=s=>vm.runInContext(s,c);
 ev(src.slice(0,src.lastIndexOf('render();catchup(away);save();')));
 return {ev,markup:()=>markup,scrolls:()=>scrolls,raw:()=>storage.get(KEY),backup:()=>storage.get(KEY+'-pre-prestige-30016')};
}
const parent=load('../companion-playtest/index.html');
parent.ev("choose('Sword');s.gold=1234;s.materials.Ore=19;s.items[0].stats.Attack=12;s.running=true;save()");
const old=parent.raw(),migrated=load('index.html',old);
assert.deepEqual(JSON.parse(migrated.ev('JSON.stringify(s)')),{...JSON.parse(old),version:30018});
migrated.ev('save()');assert.equal(migrated.backup(),old);
console.log('PASS alpha.9 save migration and rollback checkpoint');
const c=load('index.html'),ev=c.ev;
ev("choose('Sword');s.gold=1e8;s.cores=1e5;s.materials={CopperDust:10000,PolishedQuartz:10000,Fabric:10000,Fiber:10000,Amber:10000,SpiritPearl:10000,Gemstone:10000};save();setTab('merchant');changeShopSection('Tier I accessories')");
assert.match(c.markup(),/Tier I accessories/);assert.match(c.markup(),/Unlock at lifetime floor 20/);
assert.equal(ev("buySignature('EF-ACC-R-T1-01')"),false);
function floor(n){ev("s.pilotWorld.clearedThrough={'r01-b01':"+n+"};s.pilotWorld.position={floor:"+(n+1)+",mode:'push'};syncPosition();save()")}
floor(20);assert.equal(ev('buyRing()'),true);ev('equipRing(s.selected)');
assert.equal(ev("Slots.gate(s,'accessory-ring-2')"),false);
floor(60);
const ids=JSON.parse(ev('JSON.stringify(Slots.accessories.map(a=>a.catalog_id))'));
let ix={},transitions=0;
for(const id of ids){
 const q=JSON.stringify(id);
 assert.equal(ev('craftAccessory('+q+')'),false);
 const pre=ev('s.gold');
 assert.equal(ev('buySignature('+q+')'),true,id);
 assert.equal(ev('craftAccessory('+q+')'),true,id);assert.equal(ev('s.gold'),pre-200);
 ix[id]=ev('s.selected');const name=ev('itemLabel(s.items[s.selected])');
 for(let g=0;g<4;g++){
  ev("s.items[s.selected].level="+[5,8,15,20][g]+";s.items[s.selected].xp=0;s.items[s.selected].stats.Gold="+[5,20,60,100][g]);
  ev('evolve(0)');assert.equal(ev('s.items[s.selected].grade'),g+1,id+' grade '+g);
  assert.equal(ev('itemLabel(s.items[s.selected])'),name);
  assert.equal(ev('s.items[s.selected].accessoryDesignId'),id);assert.equal(ev('storageBlocked'),false);transitions++;
 }
 ev('save()');
}
assert.equal(transitions,72);
assert.equal(ev("Collection.count(s.gearCollection,'t1-accessory')"),90);
console.log("PASS all 90 accessory forms recorded by real acquisition/evolution transactions");
console.log('PASS 18 exact signatures, recipes, approved IDs/names, 72 ordinary evolution transitions');
function equip(id,slot=1){return ev('equipAccessory('+ix[id]+','+slot+')')}
assert.equal(equip('EF-ACC-R-T1-01'),true);assert.equal(equip('EF-ACC-R-T1-02',2),true);
assert.equal(equip('EF-ACC-A-T1-01'),true);assert.equal(equip('EF-ACC-C-T1-01'),true);assert.equal(equip('EF-ACC-T-T1-01'),true);assert.equal(equip('EF-ACC-B-T1-01'),true);
assert.equal(ev("Object.keys(Slots.loadout(s,s.equipped)).filter(k=>k.startsWith('accessory')).length"),6);
assert.equal(ev("signature('Gold')"),13);assert.equal(ev("signature('Materials')"),13);assert.equal(ev("signature('ward')"),7);assert.equal(ev("signature('road')"),13);assert.equal(ev("signature('invoke')"),6);assert.equal(ev("signature('craft')"),13);
ev("preset('test',false);save()");const raw=c.raw();assert.equal(load('index.html',raw).ev('Slots.loadout(s,s.equipped)["accessory-ring-2"]'),ix['EF-ACC-R-T1-02']);
assert.equal(ev("buySignature('EF-ACC-R-T1-01');craftAccessory('EF-ACC-R-T1-01');equipAccessory(s.selected,2)"),false);
assert.equal(equip('EF-ACC-T-T1-02'),true);
assert.equal(ev("openingFactor({accessoryFirstHitSpent:false})"),1.13);assert.equal(ev("openingFactor({accessoryFirstHitSpent:true})"),1);
assert.equal(ev("let z={accessoryFirstHitSpent:false};openingFactor(z);openingFactor(z)"),1);
assert.equal(ev("openingFactor({})"),1);
assert.equal(equip('EF-ACC-R-T1-04'),true);assert.equal(ev("signature('offense')"),7);
assert.equal(equip('EF-ACC-R-T1-05'),true);assert.equal(ev("signature('recovery')"),6);
assert.equal(equip('EF-ACC-R-T1-06'),true);assert.equal(ev("signature('night')"),13);
assert.equal(equip('EF-ACC-A-T1-02'),true);assert.equal(ev("signature('health')"),13);
assert.equal(equip('EF-ACC-A-T1-03'),true);assert.equal(ev("signature('crit')"),6);
assert.equal(equip('EF-ACC-C-T1-02'),true);assert.equal(ev("signature('farm')"),6);
assert.equal(equip('EF-ACC-C-T1-03'),true);assert.equal(ev("signature('ArmorXP')"),13);
assert.equal(equip('EF-ACC-T-T1-03'),true);assert.equal(ev("signature('weak')"),13);
assert.equal(equip('EF-ACC-B-T1-02'),true);assert.equal(ev("signature('donor')"),13);
assert.equal(equip('EF-ACC-B-T1-03'),true);assert.equal(ev("signature('delicate')"),16);
assert.equal(equip('EF-ACC-R-T1-03'),true);assert.equal(ev("signature('ABS')"),13);
ev('s.selected='+ix['EF-ACC-R-T1-03']+';s.items[s.selected].stats.Gold=cap(s.items[s.selected]);s.running=false;');
const plan=JSON.parse(ev("JSON.stringify(refinePlan(s.items[s.selected],'CopperDust',5))"));
assert.ok(plan.saved>0);assert.equal(ev("refine('CopperDust',5)"),true);
assert.equal(ev("refinementRefund(s.items[s.selected]).CopperDust"),Math.floor(plan.mat/2));
assert.equal(ev("s.items[s.selected].refinementSavings.Gold"),plan.saved);
ev("preset('test',true);save()");assert.equal(ev("signature('Gold')"),13);assert.equal(ev("signature('Materials')"),13);
console.log('PASS all six accessory slots, signatures, duplicate rejection, presets, opening hit consumption, savings and actual-spend refund');
ev("setTab('equipment');bagView=false;render()");assert.match(c.markup(),/Ring II/);assert.match(c.markup(),/Ducat/);assert.match(c.markup(),/Honeycomb/);
console.log('PASS shaped equipment slot render');
// Ring II is genuinely independent; preset restoration and index shifts preserve that slot.
const r2=ix['EF-ACC-R-T1-02'];
assert.equal(ev("unequipAccessory("+ix['EF-ACC-R-T1-01']+")"),true);
assert.equal(ev("Slots.loadout(s,s.equipped)['accessory-ring-1']===undefined"),true);
assert.equal(ev("Slots.loadout(s,s.equipped)['accessory-ring-2']"),r2);
ev("preset('secondOnly',false);save()");ev("preset('test',true);preset('secondOnly',true);save()");
assert.equal(ev("Slots.loadout(s,s.equipped)['accessory-ring-2']"),r2);
assert.equal(ev("Slots.loadout(s,s.equipped)['accessory-ring-1']===undefined"),true);
assert.equal(load('index.html',c.raw()).ev("Slots.loadout(s,s.equipped)['accessory-ring-2']"),r2);
console.log('PASS independent Ring II, second-only preset and migration-safe reload');
