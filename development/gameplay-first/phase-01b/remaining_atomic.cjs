/* Differential and failure-injection tests against Phase 01A. No player data.
 * Usage: node remaining_atomic.cjs phase-01/index.html phase-01b/index.html */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function context(path){
 const src=fs.readFileSync(path,'utf8').split('<script>')[1].split('</script>')[0];
 new vm.Script(src);
 let disk=new Map(),failureKey=null,alerts=[],downloads=[],blobs=[];
 const c=vm.createContext({console,Date,Blob,URL:{createObjectURL(b){blobs.push(b);return 'blob:test'},revokeObjectURL(){}},localStorage:{getItem:k=>disk.get(k)||null,setItem(k,v){if(failureKey===k)throw Error('Injected write failure');disk.set(k,v)}},confirm:()=>true,alert:m=>alerts.push(m),setInterval(){},setTimeout(){},window:{addEventListener(){}},document:{hidden:false,addEventListener(){},createElement(){return {click(){downloads.push(this.download)}}}}});
 const ev=x=>vm.runInContext(x,c);ev(src.slice(0,src.lastIndexOf('render();catchup(away);save();')));ev('render=()=>{};Math.random=()=>0.4');
 return {ev,disk,alerts,downloads,blobs,fail(k='everforge01'){failureKey=k},recover(){failureKey=null}};
}
const baseline=process.argv[2],candidate=process.argv[3];
let pass=0,fail=0,reproduced=0;
function check(name,ok){if(ok){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name)}}
function state(c){return c.ev('(()=>{let x=JSON.parse(JSON.stringify(s));delete x.savedAt;return JSON.stringify([x,bagView,evolutionChoice])})()')}
const actions=[
 ['Common → Uncommon','s.gold=1000;s.cores=4;Object.assign(s.items[0],{level:5,stats:{Smash:12}});evolutionChoice="Absorb";s.items[0].abilities={Absorb:1}','evolve(0)'],
 ['Uncommon → Rare','s.gold=1000;s.cores=4;Object.assign(s.items[0],{level:8,grade:1,identity:"Smash",abilities:{Absorb:2}});evolutionChoice="Absorb"','evolve(1)'],
 ['Rare → Superior','s.gold=3000;s.cores=4;Object.assign(s.items[0],{level:15,grade:2,identity:"Smash",traits:{2:0},stats:{Attack:90,Smash:60}})','evolve(1)'],
 ['Superior → Unique','s.gold=6000;s.cores=5;s.cleared=60;Object.assign(s.items[0],{level:20,grade:3,identity:"Smash",traits:{2:0,3:1},stats:{Smash:100}})','evolve(2)'],
 ['Refinement','s.gold=10000;s.materials.Ore=1000;s.items[0].stats.Attack=30','refine("Ore",5)'],
 ['Ability fusion','s.items[0].abilities={Absorb:1};s.items[0].grade=1;s.items.push(Object.assign(item("Donor","weapon","Sword"),{level:5,stats:{Attack:20},abilities:{Absorb:1},refinement:{Attack:2}}))','fuse(3,"Absorb")'],
 ['Ability crystal transfer','s.crystals=[{name:"Donor",cat:"weapon",stats:{Attack:2},abilities:{Absorb:1}}]','transferAbility(0,"Absorb")'],
 ['Teach ability','s.items[0].sp=5;s.coins={Absorb:2}','teach("Absorb")'],
 ['Ability selection','s.items[0].abilities={Absorb:1};s.items[0].active=["Absorb"]','toggleAbility("Absorb")'],
 ['Legacy trait selection','Object.assign(s.items[0],{grade:2,identity:"Smash",traits:{}})','chooseTrait(2,0)'],
 ['Legacy identity selection','Object.assign(s.items[0],{grade:1,identityPending:true})','selectIdentity(0)'],
 ['Material purchase','s.gold=1000','buy("Ore",4)'],
 ['Core purchase','s.gold=1000','buy("Core",2)'],
 ['Ability coin purchase','s.gold=1000','buyCoin("Absorb",3)'],
 ['Powder purchase','s.gold=1000','buyPowder(4)'],
 ['Powder use','s.powders=5','powder(3)'],
 ['Armor purchase','s.gold=1000;bagView=false','buyArmor("Torso")'],
 ['Ring purchase','s.gold=1000;s.cleared=20;bagView=false','buyRing()'],
 ['Weapon purchase','s.gold=1000;bagView=false','buyWeapon("Hammer")'],
 ['Material sale','s.materials.Ore=10','sell("Ore",5)'],
 ['Core sale','s.cores=8','sell("Core",2)'],
 ['Gear sale','s.items.push(item("Donor","weapon","Hammer"));s.items.push(item("Other","weapon","Sword"));s.equipped.push(4);s.carry={xp3:.5,xp4:.25};s.presets={A:[0,1,2,4]}','sellGear(3)'],
 ['Armor equip','s.items.push(Object.assign(item("Other","armor"),{part:"Torso"}));bagView=true','equipArmor(3)'],
 ['Ring equip','s.cleared=20;s.items.push(item("Copper Ring","accessory"));bagView=true','equipRing(3)'],
 ['Weapon equip','s.items.push(item("Hammer","weapon","Hammer"))','equipWeapon(3,"secondary")'],
 ['Equipment lock','','toggleLock()'],
 ['Artifact discovery','s.prestige.relics=1000','discoverArtifact()'],
 ['Artifact upgrade','s.prestige.relics=1000;s.prestige.artifacts.chronicle=1','upgradeArtifact("chronicle")'],
 ['Preset save','','preset("Assault",false)'],
 ['Preset load','s.items.push(item("Hammer","weapon","Hammer"));s.presets={Assault:[3,1,2]};s.presetStrategies={Assault:"Manual"}','preset("Assault",true)'],
 ['Efficiency reset','s.mode="farm";s.efficiency.floors[1]={ms:1000,kills:1}','effResetFloor()'],
 ['Starter selection','s=fresh("Sword")','choose("Hammer")'],
];
(async()=>{
 for(const [name,setup,action] of actions){
  const a=context(baseline),b=context(candidate);
  for(const c of [a,b])c.ev('s=fresh("Sword");s.chosen=true;'+setup+';save()');
  const prev=state(a),old=state(b),disk=b.disk.get('everforge01');
  a.fail();a.ev(action);
  if(state(a)!==prev){reproduced++;console.log('BASELINE DEFECT '+name)}
  else console.log('BASELINE NO MUTATION '+name);
  b.fail();check(name+' returns false on save error',b.ev(action)===false);
  check(name+' restores state and UI selection',state(b)===old);
  check(name+' leaves persisted save unchanged',b.disk.get('everforge01')===disk);
  check(name+' alerts cancellation',b.alerts.length===1&&b.alerts[0].includes('cancelled'));
  // Fresh baseline, success path compared to candidate retry.
  const good=context(baseline);good.ev('s=fresh("Sword");s.chosen=true;'+setup+';save()');good.ev(action);
  b.recover();check(name+' retry succeeds',b.ev(action)===true);
  check(name+' original success-state parity',state(b)===state(good)&&state(b)!==old);
  check(name+' committed exactly to storage',b.ev('JSON.stringify(s)')===b.disk.get('everforge01'));
 }
 const c=context(candidate);
 c.ev('s=fresh("Sword");s.chosen=true;s.gold=222;save()');
 // Import a realistic valid save whose first inventory item is armor (original starter sold).
 c.ev('let imported=fresh("Hammer");imported.chosen=true;imported.gold=999;imported.items=[imported.items[1],imported.items[2],imported.items[0]];imported.equipped=[2,0,1];imported.selected=2;imported.running=true;let file={text:async()=>JSON.stringify(imported)}');
 const pre=state(c),disk=c.disk.get('everforge01');
 c.fail('everforge01-preimport');check('Import aborts on backup write failure',await c.ev('importSave(file)')===false);
 check('Failed backup leaves current state and save intact',state(c)===pre&&c.disk.get('everforge01')===disk);
 c.fail();check('Import aborts on primary write failure',await c.ev('importSave(file)')===false);
 check('Failed primary leaves state and primary intact',state(c)===pre&&c.disk.get('everforge01')===disk);
 check('Pre-import backup preserves previous account',JSON.parse(c.disk.get('everforge01-preimport')).gold===222);
 c.recover();check('Valid sold-starter save imports',await c.ev('importSave(file)')===true);
 check('Imported account paused and primary preserved',c.ev('s.gold===999&&s.equipped[0]===2&&s.items[2].family==="Hammer"&&!s.running'));
 check('Import target committed',c.ev('JSON.stringify(s)')===c.disk.get('everforge01'));
 check('Pre-import backup exports previous account',c.ev('exportImportBackup()')===true&&c.downloads.at(-1)==='everforge-preimport.json'&&JSON.parse(await c.blobs.at(-1).text()).gold===222);
 const current=state(c),currentDisk=c.disk.get('everforge01');
 for(const [name,data] of [['invalid JSON','"x"'],['bad equipped index','JSON.stringify({...imported,equipped:[99]})'],['unknown weapon family','JSON.stringify({...imported,items:[...imported.items.slice(0,2),{...imported.items[2],family:"Unknown"}]})'],['negative gold','JSON.stringify({...imported,gold:-1})'],['missing materials','JSON.stringify({...imported,materials:null})']]){
  check(name+' rejected',await c.ev('importSave({text:async()=>'+data+'})')===false);
  check(name+' leaves existing save intact',state(c)===current&&c.disk.get('everforge01')===currentDisk);
 }
 check('Unreadable file rejected',await c.ev('importSave({text:async()=>{throw Error("read failure")}})')===false);
 c.ev('let legacy=fresh("Sword");legacy.version=1;legacy.chosen=true;legacy.gold=345;legacy.floor=20;legacy.cleared=20;delete legacy.efficiency;delete legacy.prestige;delete legacy.masterySchema;delete legacy.expansion');
 check('Synthetic version-1 import migrates',await c.ev('importSave({text:async()=>JSON.stringify(legacy)})')===true&&c.ev('s.version===2&&s.floor===21&&s.gold===345&&s.efficiency.schema===1&&!s.running'));
 c.ev('let resolveFirst;let older=importSave({text:()=>new Promise(r=>resolveFirst=r)});let newer=importSave({text:async()=>JSON.stringify({...imported,gold:444})})');
 check('Later import accepted first',await c.ev('newer')===true&&c.ev('s.gold===444'));
 c.ev('resolveFirst(JSON.stringify({...imported,gold:555}))');check('Delayed older import cannot overwrite later',await c.ev('older')===false&&c.ev('s.gold===444'));
 c.fail();check('Manual save reports failure not success',c.ev('manualSave()')===false&&c.ev('notice.includes("unavailable")'));
 check('Export remains available without storage',c.ev('exportSave()')===true&&c.downloads.at(-1)==='everforge-save.json'&&JSON.parse(await c.blobs.at(-1).text()).gold===444);
 c.recover();check('Manual save reports success after recovery',c.ev('manualSave()')===true&&c.ev('notice==="Saved"'));
 console.log('Summary: '+pass+' passed, '+fail+' failed; '+reproduced+' baseline mutation paths reproduced.');process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);process.exitCode=1});
