'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto');
function load(file, raw=null){
 const html=fs.readFileSync(file,'utf8'),src=html.split('<script type="text/plain" id="alphaGame">')[1].split('</script>')[0];
 let markup='',scrolls=0;
 const KEY='everforge-alpha-accessory-a5c-v1',storage=new Map(raw?[[KEY,raw]]:[]);
 const c=vm.createContext({console,crypto:webcrypto,TextEncoder,AlphaSession:{locked:true,verifiedRaw:raw},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},Date,Blob,URL,confirm:()=>true,alert:()=>{},setInterval(){},setTimeout(){},location:{protocol:'file:',reload(){}},window:{addEventListener(){},scrollTo(){scrolls++}},document:{hidden:false,addEventListener(){},activeElement:null,createElement(t){if(t==='template')return {set innerHTML(v){markup=v},content:{childNodes:[]}};return {}},getElementById(){return {childNodes:[],showModal(){}}}}});
 const ev=s=>vm.runInContext(s,c);
 ev(src.slice(0,src.lastIndexOf('render();catchup(away);save();')));
 return {ev,markup:()=>markup,scrolls:()=>scrolls,raw:()=>storage.get(KEY),backup:()=>storage.get(KEY+'-pre-prestige-30016')};
}
// Structural route traversal only: force final encounter defeat per floor; no pacing or balance calculations.
const c=load('index.html'),ev=c.ev;
ev("choose('Sword');save()");
assert.equal(ev('farm(1)'),false);
let claimed=0,total=0;
for(let f=1;f<=1000;f++){
 assert.equal(ev('s.floor'),f,'floor position '+f);
 assert.equal(ev('actualFarmable('+f+')'),false);
 ev("s.running=true;s.hp=vit();s.count=requiredEncounters(s.floor)-(bosses[s.floor]?0:1);s.wait=0;s.enemy=null;spawn();s.enemy.hp=1;s.clock=999;normalTick(.2)");
 assert.equal(ev('storageBlocked'),false,'checkpoint '+f);
 assert.equal(ev('actualFarmable('+f+')'),true,'clear '+f);
 if(f%10===0){claimed++;total+=ev('Slots.relicMilestone('+f+')');assert.equal(ev('s.expandedPrestige.claimed['+f+']'),true);}
 if(f===10||f===210||f===700||f===1000){
   const id=ev('Slots.companions.find(p=>p.floor==='+f+').id');
   ev('s.running=false;save()');assert.equal(ev('claimCompanion('+JSON.stringify(id)+')'),true);
   assert.equal(ev('selectCompanion('+JSON.stringify(id)+')'),true);
 }
}
assert.equal(ev('realmOneComplete()'),true);assert.equal(ev('farmableFloors().length'),1000);
assert.equal(ev('Object.keys(s.expandedPrestige.claimed).length'),claimed);
assert.equal(ev('s.expandedPrestige.earned'),total);
assert.equal(ev('pendingRelics()'),0);
assert.equal(ev('Object.keys(s.companions.owned).length'),4);
const raw=c.raw(),reload=load('index.html',raw);
assert.equal(reload.ev('realmOneComplete()'),true);assert.equal(reload.ev('s.expandedPrestige.earned'),total);
ev('s.running=false;save()');assert.equal(ev('farm(1)'),true);
assert.equal(ev('s.floor'),1);
ev("s.count=0;s.wait=0;s.enemy=null;spawn();s.enemy.hp=1;s.clock=999;normalTick(.2)");
assert.equal(ev('s.expandedPrestige.earned'),total);assert.equal(ev('realmOneComplete()'),true);
console.log('PASS 1000 sequential actual floor clear transactions (controlled final encounters); 100 milestone claims, four companions, final guardian, complete realm reload, return farm without duplicate relics.');
ev("s.running=false;save();buyWeapon('Sword');trainingDraftKind='level';trainingDraftTarget=1");
const primary=ev('s.equipped[0]'),donor=ev('s.selected');
assert.notEqual(primary,donor);
assert.equal(ev('addTraining()'),true);
assert.equal(ev('startTraining()'),true);
assert.equal(ev('s.equipped[0]'),primary);
assert.equal(ev('s.equipped.filter(j=>s.items[j].cat==="weapon")[1]'),donor);
assert.equal(ev('push()'),false);assert.equal(ev('farm(2)'),false);
assert.equal(ev('stopTraining()'),true);
assert.equal(ev('s.equipped[0]'),primary);assert.equal(ev('s.equipped.includes('+donor+')'),false);
assert.equal(ev('s.items['+donor+'].cat'),'weapon');assert.equal(ev('realmOneComplete()'),true);
console.log('PASS donor queue actual start, primary safety, travel guards and fallback restoration after complete Realm I.');
