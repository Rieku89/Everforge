/* Actual Phase04B source in isolated VMs. Web Locks and storage are controlled fakes,
   not evidence of browser/OS behavior. No user save is read. */
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const html=fs.readFileSync(process.argv[2]||__dirname+'/index.html','utf8'),src=html.split('<script>')[1].split('</script>')[0];
const KEY='everforge01', BACKUP='everforge01-pre-foundation';
let pass=0,fail=0;function check(name,fn){try{assert.ok(fn());console.log('PASS '+name);pass++}catch(e){console.log('FAIL '+name+': '+e.message);fail++}}
const owner={held:false};
function context({disk=new Map(),lock={held:false},supported=true,deny=null,readback=false,now=1700000000000}={}){
 let failure=deny, corruptReadback=readback, writes=[],events={},blobs=[],download=[],release=null,fakeNow=now,markup='';
 class Clock extends Date{static now(){return fakeNow}constructor(...x){super(...(x.length?x:[fakeNow]))}}
 const locks={request(name,options,fn){assert.equal(name,'everforge01-writer');assert.equal(options.ifAvailable,true);if(lock.held){fn(null);return Promise.resolve()}lock.held=true;return Promise.resolve(fn({name})).finally(()=>{lock.held=false})}};
 let c=vm.createContext({console,crypto:crypto.webcrypto,navigator:supported?{locks}:{},Date:Clock,Blob,URL:{createObjectURL(b){blobs.push(b);return 'blob:local'},revokeObjectURL(){}},localStorage:{getItem(k){if(corruptReadback&&k===KEY&&writes.at(-1)===KEY){corruptReadback=false;return 'not the written bytes'}return disk.get(k)??null},setItem(k,v){if(k===failure)throw Error('Injected write failure');writes.push(k);disk.set(k,String(v))}},confirm:()=>true,alert(){},setInterval(){},setTimeout(){},window:{addEventListener(n,f){events[n]=f}},document:{hidden:false,addEventListener(n,f){events[n]=f},getElementById(){return null},createElement(tag){if(tag==='template')return {set innerHTML(v){markup=v},content:{childNodes:[]}};return {click(){download.push(this.download)}}}}});
 const ev=x=>vm.runInContext(x,c); // use actual boot call, replace only DOM output, not gameplay
 const marker=src.lastIndexOf('// render();catchup(away);save();');
 ev(src.slice(0,marker));ev('const actualRender=render;render=()=>{};patch=()=>{};let seed=71;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}');ev(src.slice(marker));
 return {ev,markup:()=>markup,obj:x=>JSON.parse(ev('JSON.stringify('+x+')')),disk,writes,blobs,download,deny(k){failure=k},readback(){corruptReadback=true;writes.length=0},now(n){fakeNow=n},event(n,e={}){events[n]?.(e)}};
}
const raw=c=>c.disk.get(KEY);

const importRaw=(c,x)=>c.ev('importSave({text:async()=>'+JSON.stringify(JSON.stringify(x))+'})');
(async()=>{
 const base=context();base.ev('choose("Sword");s.gold=9876;spawn();save()');const good=base.obj('s');
 const cases=[
 ['non-numeric enemy attack',x=>x.enemy.atk="bad"],
 ['missing enemy attack',x=>delete x.enemy.atk],
 ['zero encounter maximum',x=>x.enemy.max=0],
 ['enemy HP beyond maximum',x=>x.enemy.hp=x.enemy.max+1],
 ['malformed encounter object',x=>x.enemy="bad"],
 ['malformed bestiary attack',x=>Object.values(x.bestiary)[0].atk="bad"],
 ['malformed bestiary object',x=>x.bestiary=[]],
 ['non-numeric player HP',x=>x.hp="bad"],
 ['invalid combat clock',x=>x.clock="bad"],
 ['malformed combat running flag',x=>x.running="false"],
 ['invalid permanent weapon trait',x=>{x.items[0].grade=2;x.items[0].identity="Beast";x.items[0].traits={2:99}}],
 ['invalid permanent armor trait',x=>{x.items[1].grade=2;x.items[1].identity="Light";x.items[1].traits={2:-1}}],
 ['non-array active abilities',x=>x.items[0].active={Critical:true}],
 ['fractional learned rank',x=>{x.items[0].abilities={Critical:0.5};x.items[0].active=["Critical"]}],
 ['unknown active ability',x=>x.items[0].active=["not-a-skill"]],
 ['missing gear display name',x=>delete x.items[0].name],
 ];
 for(const [name,mut] of cases){
  let x=structuredClone(good);mut(x);let c=context({disk:new Map([[KEY,JSON.stringify(good)]])});
  let bytes=raw(c),mem=c.obj('s'),res;try{res=await importRaw(c,x)}catch(e){res='threw'}
  check('Import rejects '+name+' before replacing memory or durable save',()=>res===false&&raw(c)===bytes&&JSON.stringify(c.obj('s'))===JSON.stringify(mem));
  let bad=JSON.stringify(x),d=new Map([[KEY,bad]]),z=context({disk:d});
  check('Boot preserves exact corrupted bytes for recovery: '+name,()=>z.ev('saveLock==="recovery"')&&d.get(KEY)===bad&&z.writes.length===0);
 }
 // Actual render fault probes, independent of save validation.
 check('Trait renderer is defensive against invalid indexes',()=>{try{return typeof base.ev('traitUI({...s.items[0],grade:2,traits:{2:99}})')==="string"}catch{return false}});
 check('Identity UI escapes legacy text',()=>!base.ev('identityUI({...s.items[1],identity:"<img src=x>"})').includes('<img src=x>'));
 // Preserve transitional states and old schemas: no new save version, no lost data.
 let v1=structuredClone(good);v1.version=1;delete v1.equipmentSchema;delete v1.saveLineage;delete v1.saveRevision;delete v1.selected;v1.items.forEach(i=>delete i.itemId);
 const compat=context({disk:new Map([[KEY,JSON.stringify(v1)]])});
 check('Historic v1 migration remains accepted, with exact migration backup',()=>compat.ev('!saveLock&&s.version===2&&s.gold===9876')&&compat.disk.get(BACKUP)===JSON.stringify(v1));
 let trans=structuredClone(good);trans.wait=-0.05;trans.items[0].grade=2;trans.items[0].identity="Beast";trans.items[0].abilities={Critical:2};trans.items[0].active=["Critical"];
 let c=context({disk:new Map([[KEY,JSON.stringify(trans)]])});
 check('Negative fractional wait from tick, unset traits and valid abilities stay compatible',()=>c.ev('!saveLock&&s.wait===-.05&&s.items[0].abilities.Critical===2'));
 for(const v of [2,3,4]){
  const c=context();c.ev('choose("Hammer");s.floor=81;s.cleared=80;s.prestige.lifetime=80;s.gold=10000;s.items.push(item("Copper Ring","accessory"));s.equipped.push(s.items.length-1);save()');
  if(v>=3)c.ev('tierUnlock(efEpoch)');if(v>=4)c.ev('hybridBuy("Lance",efEpoch)');
  const old=raw(c),gold=c.ev('s.gold'),ids=c.obj('s.items.map(i=>i.itemId)'),next=context();
  let ok=await importRaw(next,JSON.parse(old));check('Valid v'+v+' import retains gold, equipment IDs, and pauses',()=>ok&&next.ev('s.version')===v&&next.ev('s.gold')===gold&&next.ev('!s.running')&&JSON.stringify(ids)===JSON.stringify(next.obj('s.items.map(i=>i.itemId)')));
  const boot=context({disk:new Map([[KEY,old]])});check('Valid v'+v+' native reload retains equipment IDs',()=>boot.ev('!saveLock&&s.version==='+v)&&JSON.stringify(ids)===JSON.stringify(boot.obj('s.items.map(i=>i.itemId)')));
 }
 for(const f of JSON.parse(fs.readFileSync(__dirname+'/legacy-fixtures.json','utf8'))){
  const previous=JSON.stringify(f.save),boot=context({disk:new Map([[KEY,previous]])});
  check('Archive-generated '+f.source+' preserves gold, kills, floor, inventory stats, and exact migration backup',()=>boot.ev('!saveLock&&s.version===2')&&boot.disk.get(BACKUP)===previous&&['gold','kills','floor','cleared','materials','cores','enemy'].every(k=>JSON.stringify(boot.obj('s.'+k))===JSON.stringify(f.save[k]))&&JSON.stringify(boot.obj('s.items.map(i=>i.stats)'))===JSON.stringify(f.save.items.map(i=>i.stats)));
  const next=context();const ok=await importRaw(next,f.save);
  check('Archive-generated '+f.source+' imports and preserves prior gameplay',()=>ok&&next.ev('s.version===2&&!s.running&&s.kills==='+f.save.kills+'&&s.gold==='+f.save.gold));
 }
 console.log('Summary: '+pass+' passed, '+fail+' failed.');if(fail)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
