/* Phase 03C actual activated weapon rarity integration tests; synthetic storage/time and funded XP fixtures.
   node advanced_test.cjs candidate.html baseline.html grade_proposal.json weapon-registry.json */
const fs=require('node:fs'),vm=require('node:vm'),util=require('node:util');
const [candidate,baseline,proposalFile,registryFile]=process.argv.slice(2),p=JSON.parse(fs.readFileSync(proposalFile)),registry=JSON.parse(fs.readFileSync(registryFile)),START=1700000000000,BACKUP='everforge01-pre-rarity-v1';
const families=['Sword','Hammer','Bracelet'],ids=['Smash','Beast','Exorcism'],mats={Smash:'Stone',Beast:'Fang',Exorcism:'Dust'};
const same=(a,b)=>util.isDeepStrictEqual(a,b);
function ctx({file=candidate,disk=new Map(),now=START,launch=false,seed=71,deny=null}={}){
 const src=fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0],offset=src.lastIndexOf('render();catchup(away);save();');
 if(offset<0)throw Error('bootstrap missing');
 const writes=[],blobs=[],downloads=[],events={};let blocked=deny;
 class Clock extends Date{static now(){return now}constructor(...a){super(...(a.length?a:[now]))}}
 const c=vm.createContext({console,Date:Clock,Blob,URL:{createObjectURL(b){blobs.push(b);return 'blob:test'},revokeObjectURL(){}},localStorage:{getItem:k=>disk.get(k)??null,setItem(k,v){if(blocked===k)throw Error('injected '+k);writes.push(k);disk.set(k,v)}},confirm:()=>true,alert(){},setInterval(){},setTimeout(){},window:{addEventListener(n,fn){events[n]=fn}},document:{hidden:false,addEventListener(n,fn){events[n]=fn},getElementById(){return null},createElement(){return {click(){downloads.push(this.download)}}}}});
 const ev=x=>vm.runInContext(x,c);ev(src.slice(0,offset));ev('render=()=>{};let seed='+seed+';Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}');if(launch)ev(src.slice(offset));
 return {ev,obj:x=>JSON.parse(ev('JSON.stringify('+x+')')),disk,writes,blobs,downloads,deny(x){blocked=x},event(n,x){events[n]?.(x)},sim(n){ev('for(let j=0;j<'+n+'&&s.running;j++)tick(.2)')}};
}
let pass=0,fail=0;function check(n,v){console.log((v?'PASS ':'FAIL ')+n);v?pass++:fail++}
function state(c){const x=c.obj('s');delete x.savedAt;return x}
function currentUnique(c,family='Sword',identity='Smash'){
 c.ev(`s=fresh(${JSON.stringify(family)});s.chosen=true;s.gold=2000000;s.cores=200;s.materials={Ore:10000,Stone:10000,Fang:10000,Dust:10000};s.prestige.lifetime=200;s.floor=1;s.cleared=0;s.running=false;s.selected=0;
 let i=s.items[0];i.grade=4;i.level=0;i.name="Greater "+forms[i.family].branches[identities(i).indexOf(${JSON.stringify(identity)})];i.identity=${JSON.stringify(identity)};i.stats={Attack:110};i.stats[i.identity]=102;i.natural={Attack:48};i.sp=177;i.traits={2:1,3:2,4:0};i.abilities={Heal:5,Absorb:5};i.active=["Heal","Absorb"];i.fusionProgress={Heal:7};i.legacyMarker="keep";i.special="Flame";i.mastery={rank:3,xp:123};i.refinement={Attack:1};i.locked=true;s.presets={A:[0,1,2]};s.presetStrategies={A:"Adaptive"};s.hp=vit();save();`);
}
function fundGate(c,gate,identity){
 c.ev(`while(s.items[0].level<${gate.minLevel})gain(s.items[0],xp(s.items[0]),true);
 {let v=s.items[0],need=${gate.weaponAttack}-stat(v,"Attack");if(need>0)synth("Ore",Math.ceil(need/2));need=${gate.spec}-stat(v,${JSON.stringify(identity)});if(need>0)synth(${JSON.stringify(mats[identity])},Math.ceil(need/3));}save()`);
}
function firstReady(c,family='Sword',id='Smash'){currentUnique(c,family,id);fundGate(c,p.future_evolution_gates[0],id)}
function validSnapshot(c){return c.ev('validImportStructure(s)')}
(async()=>{
 let c=ctx();check('All nine weapon grades and only five armor/accessory grades active',c.ev('gradeRulesFor("weapon").length===9&&gradeRulesFor("armor").length===5&&gradeRulesFor("accessory").length===5'));
 const observed=new Set();
 for(const node of registry.nodes){
  const x={cat:'weapon',family:node.family,identity:node.identity,grade:node.grade,name:'Legacy name remains'};
  c.ev('var nodeFixture='+JSON.stringify(x));
  check(node.id+' actual runtime ID and text label',c.ev('weaponNodeId(nodeFixture)')===node.id&&c.ev('weaponConceptLabel(nodeFixture)')===node.proposed_display_name);
 }
 for(const rule of p.future_grade_rules){
  const got=c.obj('gradeRulesFor("weapon")['+rule.grade+']');check(rule.rarity+' exact approved grade rule',Object.entries(rule).every(([k,v])=>got[k]===v)&&got.legacyNaturalAllowance===null);
  for(const cat of ['armor','accessory'])check(cat+' '+rule.rarity+' invalid grade',c.ev('!validEquipmentGrade({cat:'+JSON.stringify(cat)+',grade:'+rule.grade+'})'));
  const formula=c.obj(`(()=>{let i=item("fixture","weapon","Sword");i.grade=${rule.grade};i.stats={Attack:100,Smash:100};i.natural={Attack:20};let a={xp:xp(i),cap:cap(i),max:levelCap(i),rank:rankCap(i),slots:slots(i),yield:donorYield(i)};gain(i,xp(i));a.sp=i.sp;a.attack=i.stats.Attack;return a})()`);
  check(rule.rarity+' real XP/SP/base cap/level/natural and donor formulas',formula.xp===Math.round(100*rule.xpMultiplier)&&formula.cap===rule.statCap&&formula.max===rule.levelCap&&formula.rank===5&&formula.slots===2&&formula.yield.Attack===Math.floor(90*.55)&&formula.yield.Smash===55&&formula.sp===rule.spPerLevel&&formula.attack===101);
 }
 for(const f of families)for(const id of ids){
  c=ctx();currentUnique(c,f,id);
  let compatible;
  for(const gate of p.future_evolution_gates){
   fundGate(c,gate,id);const original=c.obj('s'),label=f+' '+id+' '+gate.from+'→'+gate.to,w=original.items[0];
   const reasons=[
    ['level',`s.items[0].level=${gate.minLevel-1}`],['lifetime floor',`s.prestige.lifetime=${gate.lifetimeFloor-1};s.cleared=0`],
    ['base Attack not refined',`s.items[0].stats.Attack=${gate.weaponAttack-1};s.items[0].refinement.Attack=1000`],
    ['base specialty',`s.items[0].stats[${JSON.stringify(id)}]=${gate.spec-1}`],['gold',`s.gold=${gate.gold-1}`],['cores',`s.cores=${gate.cores-1}`],
    ['running','s.running=true'],['pending identity','s.items[0].identityPending=true'],['invalid prior trait','s.items[0].traits[4]=3'],['missing ledger','delete s.items[0].natural'],['ability above rank V','s.items[0].abilities.Heal=6']
   ];
   for(const [why,mut] of reasons){
    c.ev('s='+JSON.stringify(original)+';'+mut);const before=state(c),raw=c.disk.get('everforge01'),bak=c.disk.get(BACKUP);
    check(label+' rejects '+why,c.ev('advanceWeaponRarity()')===false&&same(before,state(c))&&c.disk.get('everforge01')===raw&&c.disk.get(BACKUP)===bak);
   }
   c.ev('s='+JSON.stringify(original));
   check(label+' UI shows real next rarity and required floor',c.ev('advancedEvolutionUI(s.items[0])').includes(p.future_grade_rules[gate.to-5].rarity)&&c.ev('advancedEvolutionUI(s.items[0])').includes('lifetime floor '+gate.lifetimeFloor)&&!c.ev('advancedEvolutionUI(s.items[0])').includes('Choose permanent evolution trait?'));
   // Old trait-evolution action remains blocked, including when an advanced gate is ready.
   check(label+' old trait action cannot advance or reroll',c.ev('evolve(0)')===false&&same(c.obj('s'),original));
   const raw=c.disk.get('everforge01');if(gate.from===4)compatible=c.disk.get(BACKUP);
   const ok=c.ev('advanceWeaponRarity()'),after=c.obj('s'),x=after.items[0];
   const n=registry.nodes.find(n=>n.family===f&&n.identity===id&&n.grade===gate.to);observed.add(c.ev('weaponNodeId(s.items[0])'));
   check(label+' commits exact costs and one grade, resets level/XP',ok===true&&x.grade===gate.to&&x.level===0&&x.xp===0&&after.gold===original.gold-gate.gold&&after.cores===original.cores-gate.cores);
   const unchanged=['name','identity','cat','family','stats','natural','sp','traits','abilities','active','fusionProgress','mastery','refinement','special','locked','legacyMarker'];
   check(label+' retains entire permanent equipment identity and progression',unchanged.every(k=>same(x[k],w[k]))&&same(after.equipped,original.equipped)&&same(after.presets,original.presets)&&same(after.presetStrategies,original.presetStrategies));
   check(label+' runtime label and valid durable save',c.ev('weaponNodeId(s.items[0])')===n.id&&c.ev('advancedWeaponLabel(s.items[0])')===n.proposed_display_name&&validSnapshot(c)&&c.disk.get('everforge01')===c.ev('JSON.stringify(s)'));
   if(gate.from===4){compatible=c.disk.get(BACKUP);const old=ctx({file:baseline,disk:new Map([['everforge01',compatible]]),launch:true});check(label+' first backup is compatible, paused, unspent',old.ev('!saveLock&&!s.running&&s.items[0].grade===4')&&JSON.parse(compatible).gold===original.gold&&JSON.parse(compatible).cores===original.cores)}
   else check(label+' never overwrites first compatible backup',c.disk.get(BACKUP)===compatible);
  }
  let before=state(c);check(f+' '+id+' Deity terminal and UI maximum',c.ev('advanceWeaponRarity()')===false&&same(before,state(c))&&c.ev('advancedEvolutionUI(s.items[0])').includes('maximum weapon rarity'));
  let saved=c.disk.get('everforge01'),r=ctx({disk:new Map([['everforge01',saved],[BACKUP,compatible]]),launch:true});check(f+' '+id+' Deity boot roundtrip retains item',r.ev('!saveLock&&s.items[0].grade===8')&&same(r.obj('s.items[0]'),c.obj('s.items[0]')));
  let old=ctx({file:baseline,disk:new Map([['everforge01',saved]]),launch:true});check(f+' '+id+' old runtime refuses incompatible higher grade without overwriting',old.ev('saveLock==="recovery"')&&old.disk.get('everforge01')===saved);
 }
 check('Every one of 36 advanced forms observed via actual four promotions across nine paths',observed.size===36&&registry.nodes.filter(x=>x.grade>=5).every(x=>observed.has(x.id)));
 // Actual backup failure and primary failure; no lost materials/currency.
 c=ctx();firstReady(c);let before=state(c),raw=c.disk.get('everforge01');
 c.deny(BACKUP);check('First expansion backup write failure rolls back all weapon state and durable data',c.ev('advanceWeaponRarity()')===false&&same(state(c),before)&&c.disk.get('everforge01')===raw&&!c.disk.has(BACKUP));
 c.deny('everforge01');check('Primary write failure after compatible backup leaves current grade and funds unchanged',c.ev('advanceWeaponRarity()')===false&&same(state(c),before)&&c.disk.get('everforge01')===raw&&JSON.parse(c.disk.get(BACKUP)).items[0].grade===4);
 c.deny(null);check('Retry after storage recovery promotes successfully',c.ev('advanceWeaponRarity()')===true&&c.ev('s.items[0].grade===5'));
 let bak=c.disk.get(BACKUP);check('Compatible backup export contains exact preserved data',c.ev('exportRarityBackup()')===true&&c.downloads.at(-1)==='everforge-pre-rarity-v1.json'&&await c.blobs.at(-1).text()===bak);
 // Higher-grade item transfer/import, current compatible local account preserved.
 const advanced=c.disk.get('everforge01');let dst=ctx();firstReady(dst,'Hammer','Beast');let prev=dst.disk.get('everforge01');
 check('Actual advanced import over compatible local account backs up and pauses',await dst.ev('importSave({text:async()=>'+JSON.stringify(advanced)+'})')===true&&dst.ev('s.items[0].grade===5&&!s.running')&&JSON.parse(dst.disk.get(BACKUP)).items[0].family==='Hammer'&&JSON.parse(dst.disk.get(BACKUP)).items[0].grade===4&&JSON.parse(dst.disk.get('everforge01-preimport')).items[0].family==='Hammer');
 dst=ctx();firstReady(dst);prev=dst.disk.get('everforge01');dst.deny(BACKUP);check('Advanced import backup failure preserves current durable account',await dst.ev('importSave({text:async()=>'+JSON.stringify(advanced)+'})')===false&&dst.disk.get('everforge01')===prev&&dst.ev('s.items[0].grade===4'));
 // Stale another tab cannot write a compatible backup or spend.
 let shared=new Map([['everforge01',raw]]),a=ctx({disk:shared}),b=ctx({disk:shared});b.ev('s.gold++;save()');let durable=shared.get('everforge01');check('Stale rarity promotion denied before backup write',a.ev('advanceWeaponRarity()')===false&&a.ev('saveLock==="conflict"')&&!shared.has(BACKUP)&&shared.get('everforge01')===durable);
 // Invalid newer save never migrated or overwritten; cover grade cap, traits, pending, ledger, equipment category and crystal shape.
 const corruptions=[
 ['missing natural ledger',x=>delete x.items[0].natural],['natural above base',x=>x.items[0].natural.Attack=x.items[0].stats.Attack+1],
 ['missing trait',x=>delete x.items[0].traits[3]],['invalid trait',x=>x.items[0].traits[4]=100],['invalid weapon ability rank',x=>x.items[0].abilities.Heal=6],['excess active abilities',x=>{x.items[0].abilities.Wisdom=1;x.items[0].active.push('Wisdom')}],['invalid fusion progress',x=>x.items[0].fusionProgress.Heal=100],['unknown identity',x=>x.items[0].identity='Flame'],
 ['pending identity',x=>x.items[0].identityPending=true],['beyond Deity',x=>x.items[0].grade=9],['level above grade cap',x=>x.items[0].level=36],
 ['armor above Unique',x=>x.items[1].grade=5],['old root with new rarity',x=>x.version=1],['invalid advanced crystal category',x=>x.crystals=[{cat:'armor',grade:5,stats:{Defense:10},abilities:{}}]],
 ['invalid advanced crystal rank',x=>x.crystals=[{cat:'weapon',grade:5,stats:{Attack:10},abilities:{Heal:6}}]]
 ];
 for(const [n,mutate] of corruptions){
  let x=JSON.parse(advanced);mutate(x);let bad=JSON.stringify(x),d=new Map([['everforge01',bad]]),boot=ctx({disk:d,launch:true});
  check(n+' boot recovery preserves raw bytes',boot.ev('saveLock==="recovery"')&&d.get('everforge01')===bad);
  dst=ctx();firstReady(dst);prev=dst.disk.get('everforge01');check(n+' import rejected without overwrite or backup',await dst.ev('importSave({text:async()=>'+JSON.stringify(bad)+'})')===false&&dst.disk.get('everforge01')===prev&&!dst.disk.has(BACKUP));
 }
 // Valid advanced crystal is acquired through real spectrumization of an unequipped advanced donor.
 c=ctx();firstReady(c);c.ev('advanceWeaponRarity();while(s.items[0].level<5)gain(s.items[0],xp(s.items[0]),true);s.items[0].locked=false;buyWeapon("Hammer");equipWeapon(s.items.length-1,"primary");save()');let donor=c.obj('s.items[0]');let expected=c.obj('donorYield(s.items[0])');
 check('Actual Ethereal spectrumization produces valid 55% base-stat crystal',c.ev('spectrum(0)')===true&&c.ev('s.crystals[0].grade===5&&s.crystals[0].cat==="weapon"')&&same(c.obj('s.crystals[0].stats'),expected)&&validSnapshot(c));
 let crystalRaw=c.disk.get('everforge01'),round=ctx({disk:new Map([['everforge01',crystalRaw],[BACKUP,c.disk.get(BACKUP)]]),launch:true});
 check('Advanced crystal roundtrip retains donor grade, stats and abilities',round.ev('!saveLock')&&same(round.obj('s.crystals[0]'),c.obj('s.crystals[0]')));
 // Combat and offline parity with real advanced weapon, current armor/ring, actual automation.
 c=ctx();firstReady(c);c.ev('advanceWeaponRarity();s.items[0].stats.Attack=420;s.items[0].stats.Smash=420;s.floor=1;s.cleared=4;s.mode="farm";for(let i of s.items.slice(1))i.stats={Vitality:30,Defense:30,Ward:30};s.hp=vit();setAutomationPolicy("farm");setAutomationFloor(1);startAutoFarm();save()');
 raw=c.disk.get('everforge01');
 // Lifetime unlock can cause ordinary ring migration; normalize once at same timestamp before parity.
 let normalized=ctx({disk:new Map([['everforge01',raw]]),launch:true});raw=normalized.disk.get('everforge01');
 let direct=ctx({disk:new Map([['everforge01',raw]])});direct.sim(3000);let offline=ctx({disk:new Map([['everforge01',raw]]),now:START+600000,launch:true});
 check('Actual advanced automated farm 10min direct/offline exact state parity',same(state(direct),state(offline))&&offline.ev('s.items[0].grade===5&&s.kills>0&&autoPolicy()==="farm"'));
 let after=state(offline);offline.ev('catchup('+START+')');check('Advanced offline rewards cannot replay',same(after,state(offline)));
 // Advanced promotion while an equipped build has automation state must invalidate measurement epoch, not budget.
 c=ctx();firstReady(c);c.ev('setAutomationPolicy("adaptive");s.automation.frontier={floor:1,ms:300000,kills:20,epoch:s.automation.epoch,power:1,used:true};save()');let epoch=c.ev('s.automation.epoch');
 check('Advanced promotion invalidates equipped automation build epoch but preserves spent retry budget',c.ev('advanceWeaponRarity()')===true&&c.ev('s.automation.epoch')===epoch+1&&c.ev('s.automation.frontier.used&&!s.running'));
 console.log('Summary: '+pass+' passed, '+fail+' failed.');process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);process.exitCode=1});
