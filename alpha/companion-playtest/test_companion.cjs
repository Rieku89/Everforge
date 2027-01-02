'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto');
function load(file, raw=null){
 const html=fs.readFileSync(file,'utf8'),src=html.split('<script type="text/plain" id="alphaGame">')[1].split('</script>')[0];
 let markup='',scrolls=0;
 const KEY='everforge-alpha-accessory-a5c-v1',storage=new Map(raw?[[KEY,raw]]:[]);
 const c=vm.createContext({console,crypto:webcrypto,TextEncoder,AlphaSession:{locked:true,verifiedRaw:raw},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},Date,Blob,URL,confirm:()=>true,alert:()=>{},setInterval(){},setTimeout(){},location:{protocol:'file:',reload(){}},window:{addEventListener(){},scrollTo(){scrolls++}},document:{hidden:false,addEventListener(){},activeElement:null,createElement(t){if(t==='template')return {set innerHTML(v){markup=v},content:{childNodes:[]}};return {}},getElementById(){return {childNodes:[],showModal(){}}}}});
 const ev=s=>vm.runInContext(s,c);
 ev(src.slice(0,src.lastIndexOf('render();catchup(away);save();')));
 return {ev,markup:()=>markup,scrolls:()=>scrolls,raw:()=>storage.get(KEY),backup:()=>storage.get(KEY+'-pre-companion-30015')};
}
const parent=load('../regional-guardian-playtest/index.html');
parent.ev("choose('Sword');s.gold=1234;s.materials.Ore=19;s.items[0].stats.Attack=12;s.running=true;save()");
const raw=parent.raw(),m=load('index.html',raw);assert.deepEqual(JSON.parse(m.ev('JSON.stringify(s)')),{...JSON.parse(raw),version:30016});m.ev('save()');assert.equal(m.backup(),raw);
const c=load('index.html'),ev=c.ev;
ev("choose('Sword');setTab('equipment');toggleUI('companions');render()");
assert.match(c.markup(),/Companions/);assert.match(c.markup(),/Recruit after actual floor 10 clear/);assert.match(c.markup(),/claimCompanion\('EF-CMP-R1-01'\)/);
const ids=JSON.parse(ev("JSON.stringify(Slots.companions.map(p=>p.id))"));
assert.equal(ids.length,4);for(const id of ids)assert.equal(ev("claimCompanion("+JSON.stringify(id)+")"),false);
assert.equal(ev("claimCompanion('__proto__')"),false);
function progress(f){const map={};for(let x=0;x<5;x++){let n=Math.max(0,Math.min(200,f-x*200));if(n)map['r01-b0'+(x+1)]=n;}ev("s.pilotWorld.clearedThrough="+JSON.stringify(map)+";s.pilotWorld.position={floor:"+Math.min(1000,f+1)+",mode:'"+(f===1000?'farm':'push')+"'};syncPosition();save()")}
for(const [ix,f] of [10,210,700,1000].entries()){
 progress(f);let id=JSON.stringify(ids[ix]);assert.equal(ev("claimCompanion("+id+")"),true);assert.equal(ev("claimCompanion("+id+")"),false);
 if(ix<3)assert.equal(ev("claimCompanion("+JSON.stringify(ids[ix+1])+")"),false);
}
assert.equal(ev("Object.keys(s.companions.owned).length"),4);assert.equal(ev("activeCompanion()"),null);
for(const [i,role] of ['smash','mineral','defense','exorcism'].entries()){
 assert.equal(ev("selectCompanion("+JSON.stringify(ids[i])+")"),true);
 assert.equal(ev("companionPct('"+role+"')"),i===1?5:2);
 for(const other of ['smash','mineral','defense','exorcism'].filter(x=>x!==role))assert.equal(ev("companionPct('"+other+"')"),0);
}
assert.equal(ev("selectCompanion(null)"),true);assert.equal(ev("activeCompanion()"),null);
assert.equal(ev("selectCompanion('__proto__')"),false);
ev("selectCompanion('EF-CMP-R1-01');s.running=true");assert.equal(ev("selectCompanion('EF-CMP-R1-02')"),false);ev("s.running=false;farm(55);s.running=true;save()");
for(let n=0;n<25;n++)ev("s.wait=0;spawn();s.enemy.hp=1;s.clock=999;normalTick(.2)");
assert.equal(ev("s.companions.owned['EF-CMP-R1-01']"),25);assert.equal(ev("companionLevel(s.companions.owned['EF-CMP-R1-01'])"),2);
ev('batch=true');for(let n=0;n<25;n++)ev("s.wait=0;spawn();s.enemy.hp=1;s.clock=999;normalTick(.2)");ev('batch=false;save()');
assert.equal(ev("s.companions.owned['EF-CMP-R1-01']"),50);assert.equal(ev("s.companions.owned['EF-CMP-R1-02']"),0);
assert.equal(load('index.html',c.raw()).ev("s.companions.owned['EF-CMP-R1-01']"),50);
ev("s.running=false;save()");let before=ev("JSON.stringify(s.companions)");assert.equal(ev("startRewardChallenge(200)"),true);ev("guardianChallenge.clone.enemy.hp=1;guardianChallenge.clone.clock=999;challengeTick(.2)");assert.equal(ev("JSON.stringify(s.companions)"),before);
ev("s.companions.owned['EF-CMP-R1-01']=224;growCompanion();growCompanion();save()");assert.equal(ev("s.companions.owned['EF-CMP-R1-01']"),225);assert.equal(ev("companionPct('smash')"),5);
for(const [id,role,max] of [[ids[1],'mineral',10],[ids[2],'defense',5],[ids[3],'exorcism',5]]){ev("selectCompanion("+JSON.stringify(id)+");s.companions.owned["+JSON.stringify(id)+"]=225;save()");assert.equal(ev("companionPct('"+role+"')"),max)}
for(const mutation of ["q.companions.active='unknown'","q.companions.owned['EF-CMP-R1-02']=226","q.companions.owned['bad']=0","q.companions.owned['EF-CMP-R1-02']=-1","q.pilotWorld.clearedThrough['r01-b05']=199"]){assert.throws(()=>ev("(()=>{let q=JSON.parse(JSON.stringify(s));"+mutation+";Account.validate(q)})()"))}
ev("setTab('equipment');render()");assert.match(c.markup(),/Crownling/);assert.match(c.markup(),/Level 10\/10/);
ev("setTab('combat');render()");assert.match(c.markup(),/Companion: Crownling/);
assert.equal(ev('storageBlocked'),false);
console.log('PASS four actual-clear claim gates, no duplicates, one active or rest, no passive stacking, all growth caps, online/batched normal combat EXP, isolated guardian challenge, reload, invalid ledger rejection, UI and migration');
// Actual stat hooks on stable source, using controlled combat fixtures.
ev("selectCompanion(null);farm(55);s.wait=0;spawn();s.enemy.name='Heartwood Guardian';s.enemy.max=100000;s.enemy.hp=100000");
const enemyProfile=JSON.parse(ev("JSON.stringify(profile(s.enemy))"));
assert.ok(enemyProfile.classes.length);
ev("s.enemy.name='Crystal Excavator'");assert.equal(ev("heavyEnemy(s.enemy)"),true);
ev("s.running=false");const damage0=ev("hitBase(activeWeapon(),s.enemy)");
 assert.equal(ev("selectCompanion('EF-CMP-R1-01')"),true);assert.ok(Math.abs(ev("hitBase(activeWeapon(),s.enemy)")/damage0-1.05)<1e-10);
ev("selectCompanion(null);s.enemy.name='Hollow Monarch'");assert.equal(ev("profile(s.enemy).classes.includes('Exorcism')"),true);
const damage1=ev("hitBase(activeWeapon(),s.enemy)");
ev("selectCompanion('EF-CMP-R1-04')");assert.ok(Math.abs(ev("hitBase(activeWeapon(),s.enemy)")/damage1-1.05)<1e-10);
ev("selectCompanion(null);s.enemy.atk=10;s.running=true;s.hp=vit();s.clock=0;s.enemyClock=2;normalTick(.01)");
const loss=ev("vit()-s.hp");assert.ok(loss>0);
ev("s.running=false;selectCompanion('EF-CMP-R1-03');s.running=true;s.hp=vit();s.clock=0;s.enemyClock=2;normalTick(.01)");
assert.ok(Math.abs((ev("vit()-s.hp"))/loss-.95)<1e-9);
ev("s.running=false;selectCompanion(null);farm(55);s.running=true;Math.random=()=>0;s.carry={};s.materials={};");
for(let i=0;i<10;i++)ev("s.wait=0;spawn();s.enemy.mat='Ore';s.enemy.hp=1;s.clock=999;normalTick(.2)");
const minerals=ev("s.materials.Ore");assert.ok(minerals>=10);
ev("s.running=false;selectCompanion('EF-CMP-R1-02');s.running=true;s.carry={};s.materials={};");
for(let i=0;i<10;i++)ev("s.wait=0;spawn();s.enemy.mat='Ore';s.enemy.hp=1;s.clock=999;normalTick(.2)");
assert.equal(ev("s.materials.Ore"),minerals+1);
ev("s.running=false;selectCompanion('EF-CMP-R1-01');s.companions.owned['EF-CMP-R1-01']=40;s.running=true;s.wait=0;spawn();s.enemy.hp=1;s.clock=999;save();s.savedAt=Date.now()-1200;catchup(s.savedAt)");
assert.ok(ev("s.companions.owned['EF-CMP-R1-01']")>40);assert.equal(ev('storageBlocked'),false);
assert.equal(load('index.html',c.raw()).ev("s.companions.owned['EF-CMP-R1-01']"),ev("s.companions.owned['EF-CMP-R1-01']"));
console.log('PASS actual targeted damage multiplier, defense mitigation, deterministic mineral yield via normal reward path, actual catchup() persisted companion growth');
