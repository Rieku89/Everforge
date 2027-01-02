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
const parent=load('../companion-playtest/index.html');
parent.ev("choose('Sword');s.gold=1234;s.materials.Ore=19;s.items[0].stats.Attack=12;s.running=true;save()");
const raw=parent.raw(),m=load('index.html',raw);assert.deepEqual(JSON.parse(m.ev('JSON.stringify(s)')),{...JSON.parse(raw),version:30018});m.ev('save()');assert.equal(m.backup(),raw);
const c=load('index.html'),ev=c.ev;ev("choose('Sword');save();setTab('relics');render()");
assert.match(c.markup(),/Optional prestige replay/);assert.equal(ev('beginReplay(100)'),false);assert.equal(ev('claimPriorRelics()'),false);
ev("s.pilotWorld.clearedThrough={'r01-b01':9};s.pilotWorld.position={floor:10,mode:'push'};syncPosition();s.count=requiredEncounters(10);s.wait=0;s.running=true;spawn();s.enemy.hp=1;s.clock=999;normalTick(.2)");
assert.equal(ev('s.prestige.relics'),10);assert.equal(ev('s.expandedPrestige.claimed[10]'),true);assert.equal(ev('s.pilotWorld.clearedThrough["r01-b01"]'),10);
ev("s.running=false;s.pilotWorld.clearedThrough={'r01-b01':200,'r01-b02':200,'r01-b03':200,'r01-b04':200,'r01-b05':200};s.pilotWorld.position={floor:1000,mode:'farm'};syncPosition();save()");
const pending=ev('pendingRelics()'),before=ev('s.prestige.relics');assert.ok(pending>0);assert.equal(ev('claimPriorRelics()'),true);assert.equal(ev('s.prestige.relics'),before+pending);assert.equal(ev('claimPriorRelics()'),false);
assert.equal(ev('artifactCount()'),0);ev('discoverArtifact()');assert.equal(ev('artifactLevel("chronicle")'),1);ev('upgradeArtifact("chronicle")');assert.equal(ev('artifactLevel("chronicle")'),2);
const orig=ev('JSON.stringify([s.pilotWorld,s.floor,s.cleared,s.items,s.hp,s.gold,s.cores,s.kills,s.materials,s.tier2,s.companions])');
assert.equal(ev('beginReplay(105)'),false);assert.equal(ev('beginReplay(100)'),true);assert.equal(ev('s.expandedPrestige.replay.start'),60);assert.equal(ev('beginReplay(200)'),false);
assert.equal(ev('startReplayStage()'),true);ev('cancelGuardianChallenge()');assert.equal(ev('s.expandedPrestige.replay.next'),60);
const reward=ev('replayReward(100)'),rel=ev('s.prestige.relics');
for(let f=60;f<=100;f+=10){assert.equal(ev('s.expandedPrestige.replay.next'),f);assert.equal(ev('startReplayStage()'),true);assert.equal(ev('guardianChallenge.clone.enemy.boss'),true);ev("guardianChallenge.clone.enemy.hp=1;guardianChallenge.clone.clock=999;challengeTick(.2)");assert.equal(ev('guardianChallenge===null'),true);if(f<100)assert.equal(ev('s.prestige.relics'),rel);}
assert.equal(ev('s.expandedPrestige.replay'),null);assert.equal(ev('s.expandedPrestige.completed[100]'),1);assert.equal(ev('s.prestige.relics'),rel+reward);
assert.equal(ev('JSON.stringify([s.pilotWorld,s.floor,s.cleared,s.items,s.hp,s.gold,s.cores,s.kills,s.materials,s.tier2,s.companions])'),orig);
assert.equal(ev('beginReplay(200)'),true);assert.equal(ev('abandonReplay()'),true);assert.equal(ev('s.prestige.relics'),rel+reward);
assert.equal(load('index.html',c.raw()).ev('s.expandedPrestige.completed[100]'),1);
const pre=ev('s.prestige.relics');assert.equal(ev('startRewardChallenge(200)'),true);ev("guardianChallenge.clone.enemy.hp=1;guardianChallenge.clone.clock=999;challengeTick(.2)");assert.equal(ev('s.prestige.relics'),pre+15);assert.equal(ev('s.expandedPrestige.rematches[200]'),1);
assert.equal(ev('startGuardianChallenge("Sword")'),true);ev("guardianChallenge.clone.enemy.hp=1;guardianChallenge.clone.clock=999;challengeTick(.2)");assert.equal(ev('s.prestige.relics'),pre+35);assert.equal(ev('s.expandedPrestige.rematches[1000]'),1);
assert.equal(ev('storageBlocked'),false);
for(const mutation of ["q.expandedPrestige.claimed[11]=true","q.expandedPrestige.completed[105]=1","q.expandedPrestige.rematches[200]=999","q.expandedPrestige.earned=0","q.expandedPrestige.claimed=1","q.expandedPrestige.replay={end:100,start:10,next:10}"]){assert.throws(()=>ev("(()=>{let q=JSON.parse(JSON.stringify(s));"+mutation+";Account.validate(q)})()"))}
console.log('PASS actual first-clear, retroactive once-only claims, artifact purchase, 5 isolated replay stages/cancel/persistence/reward, guardian and family rematch relics, invalid ledgers, exact alpha.9 migration');
ev("s.gold=1e6;buyWeapon('Sword');let d=s.items[s.selected];d.grade=1;d.identity='Smash';d.level=5;d.stats.Attack=20;save();var donorIndex=s.selected;");
ev("let f=s.tier2.families.Sword;for(let j=0;j<3;j++){f.stock[j]=f.earned[j]=1}save()");
const root=ev("Tier.roots.find(r=>r.family==='Sword').id");assert.equal(ev("forgeTier2("+JSON.stringify(root)+")"),true);
assert.match(ev("inheritanceUI(s.items[s.selected])"),/Absorb \+ signature/);const count=ev('s.items.length');assert.equal(ev("absorbTier1(donorIndex,'invalid')"),false);assert.equal(ev("absorbTier1(donorIndex,'donor-signature')"),true);assert.equal(ev('s.items.length'),count-1);assert.equal(ev("s.items[s.selected].inheritance.total.Attack"),13);assert.equal(ev("s.items[s.selected].legacySignature.sourceFamily"),'Sword');assert.equal(ev("s.items[s.selected].legacySignature.sourceIdentity"),'Smash');assert.equal(ev("Tier.legacyPower(s.items[s.selected])"),.2);assert.match(ev("inheritanceUI(s.items[s.selected])"),/legacy signature/);
assert.equal(ev("absorbTier1(0,'donor-signature')"),false);
ev("var recipient=s.selected;equipWeapon(recipient,'primary');s.running=false;resetEncounter();save();s.enemy={name:'Crystal Excavator',hp:100,max:100,boss:true};s.enemy.weapon=s.equipped[0]");
assert.equal(ev("heavyEnemy(s.enemy)"),true);assert.ok(Math.abs(ev("legacyDamage(activeWeapon(),s.enemy)")-1.002)<1e-12);
const damage=ev('hitBase(activeWeapon(),s.enemy)'),plain=ev("(()=>{const a=activeWeapon().legacySignature;delete activeWeapon().legacySignature;const n=hitBase(activeWeapon(),s.enemy);activeWeapon().legacySignature=a;return n})()");assert.ok(Math.abs(damage/plain-1.002)<1e-12);
assert.equal(load('index.html',c.raw()).ev("s.items.find(i=>i.legacySignature).legacySignature.sourceIdentity"),'Smash');
const all=JSON.parse(ev("JSON.stringify(Tier.families.flatMap(f=>EquipmentRegistry.variants(f).map(v=>[f,v.label,Tier.legacyId(f,v.label)])))"));assert.equal(all.length,18);assert.equal(new Set(all.map(x=>x[2])).size,18);
for(const [family,identity,id] of all){
 const slot=ev("Tier.legacyChoice({cat:'weapon',family:"+JSON.stringify(family)+",identity:"+JSON.stringify(identity)+",grade:8,name:'Test form'})");
 assert.equal(slot.signatureId,id);assert.equal(slot.sourceGrade,8);
 const expr="(()=>{const i={...s.items[recipient],grade:0,level:0,legacySignature:"+JSON.stringify(slot)+"};return [Tier.legacyPower(i),Tier.legacyWeight(i,['Smash','Beast','Exorcism'])]})()";
 assert.deepEqual(JSON.parse(ev("JSON.stringify("+expr+")")),[.9,1]);
}
for(const mutation of ["q.items[recipient].legacySignature.sourceGrade=0","q.items[recipient].legacySignature.signatureId='bad'","delete q.items[recipient].inheritance","q.items[recipient].legacySignature.sourceTier=2","q.items[1].legacySignature=q.items[recipient].legacySignature"]){assert.throws(()=>ev("(()=>{let q=JSON.parse(JSON.stringify(s));"+mutation+";Account.validate(q)})()"))}
assert.equal(ev('storageBlocked'),false);
console.log('PASS genuine Tier II forge, donor consumed once, legacy optional signature provenance, active damage hook and all 18 identity IDs/weights, invalid slot rejection/reload');
// Current production direct migration bypasses unpromoted alpha.9.
const old8=load('../regional-guardian-playtest/index.html');old8.ev("choose('Sword');s.gold=6543;s.materials.Ore=33;s.running=true;save()");
let r8=old8.raw(),m8=load('index.html',r8);assert.deepEqual(JSON.parse(m8.ev('JSON.stringify(s)')),{...JSON.parse(r8),version:30018});m8.ev('save()');assert.equal(JSON.parse(m8.raw()).version,30018);
const o=load('index.html'),oe=o.ev;oe("choose('Sword');s.pilotWorld.clearedThrough={'r01-b01':9};s.pilotWorld.position={floor:10,mode:'push'};syncPosition();s.running=true;s.count=requiredEncounters(10);s.wait=0;spawn();s.enemy.hp=1;s.clock=999;save();s.savedAt=Date.now()-1200;catchup(s.savedAt)");
assert.equal(oe('s.expandedPrestige.claimed[10]'),true);assert.equal(oe('s.prestige.relics'),10);assert.equal(load('index.html',o.raw()).ev('s.prestige.relics'),10);
oe("s.running=false;s.pilotWorld.clearedThrough={'r01-b01':100};s.pilotWorld.position={floor:100,mode:'farm'};syncPosition();s.prestige.artifacts.compass=40;save()");
assert.equal(oe('replayStart(100)'),100);assert.equal(oe('beginReplay(100)'),true);assert.equal(oe('startReplayStage()'),true);oe('cancelGuardianChallenge()');assert.equal(oe('s.expandedPrestige.replay.next'),100);
assert.equal(oe('s.prestige.relics'),10);
console.log('PASS direct alpha.8 migration, actual offline first-clear relic checkpoint, Compass advance and cancelled replay');
