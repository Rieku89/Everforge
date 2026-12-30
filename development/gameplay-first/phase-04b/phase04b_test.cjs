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
(async()=>{
 let c=context();
 check('Fresh boot obtains writer but does not create a save before starter choice',()=>c.ev('efOwner&&!saveLock&&!s.chosen')&&!c.disk.has(KEY));
 check('Starter commits stable item IDs, a lineage and revision',()=>c.ev('choose("Sword")')&&c.ev('s.equipmentSchema===1&&s.saveRevision===1&&s.items.every(i=>efValidId(i.itemId,"i"))'));
 c.ev('s.gold=10000;save();buyWeapon("Sword");buyWeapon("Sword");buyWeapon("Hammer")');
 check('Same catalog/name copies have different stable IDs',()=>c.ev('new Set(s.items.map(i=>i.itemId)).size===s.items.length'));
 c.ev('s.items[3].level=5;s.items[3].stats.Attack=10;s.items[3].natural={Attack:0};s.items[4].level=5;s.items[4].stats.Attack=20;s.items[4].natural={Attack:0};s.items[5].level=5;s.items[5].stats.Attack=30;s.items[5].natural={Attack:0};equipWeapon(5,"secondary");s.selected=3;s.carry={xp3:.25,xp4:.5,xp5:.75,gold:.2};s.presets={A:[0,1,2,5],B:[0,1,2,3]};s.enemy={name:"Test",hp:10,max:10,atk:1,xp:1,gold:1,weapon:5};save()');
 const selected=c.obj('s.items[3].itemId'),second=c.obj('s.items[5].itemId'),other=c.obj('s.items[4].itemId'),epoch=c.ev('efEpoch');
 check('ID-backed selection and equipped/enemy/preset/XP carry resolve correctly before donor removal',()=>c.ev('efRefs.get(s).selected===s.items[3].itemId&&efRefs.get(s).equipped.includes(s.items[5].itemId)&&efEnemyRefs.get(s.enemy)===s.items[5].itemId&&efRefs.get(s).carry["id:"+s.items[5].itemId]===.75'));
 check('Spectrum consumes exactly targeted physical copy',()=>c.ev('efIntent("spectrum",'+JSON.stringify(selected)+',"",'+epoch+')')&&c.ev('efIndex(s,'+JSON.stringify(selected)+')===-1&&efIndex(s,'+JSON.stringify(other)+')>=0&&s.crystals.length===1&&efValidId(s.crystals[0].crystalId,"c")'));
 check('Removal remaps equip, enemy, preset and XP carry by actual IDs; dependent preset cleared',()=>c.ev('s.items[s.enemy.weapon].itemId==='+JSON.stringify(second)+'&&s.items[s.equipped.at(-1)].itemId==='+JSON.stringify(second)+'&&s.presets.A.at(-1)===s.enemy.weapon&&s.presets.B.length===0&&s.carry.xp3===.5&&s.carry.xp4===.75&&s.carry.gold===.2'));
 check('Stale intent cannot consume the replacement positional neighbor',()=>{let before=raw(c);return c.ev('efIntent("spectrum",'+JSON.stringify(selected)+',"",'+epoch+')')===false&&raw(c)===before});
 c.ev('s.selected=0;s.items[0].sp=10;save()');let cid=c.obj('s.crystals[0].crystalId'),id=c.obj('s.items[0].itemId'),e=c.ev('efEpoch');
 c.ev('s.running=true;save()');
 check('Spectrum and attribute transfers blocked during active combat',()=>{let before=raw(c);return c.ev('transfer(0,"Attack")')===false&&c.ev('spectrum(3)')===false&&raw(c)===before});
 c.ev('s.running=false;save()');c.deny(KEY);
 check('Injected primary-write failure rolls back recipient and crystal',()=>{let before=raw(c),state=c.obj('s');return c.ev('efIntent("transfer",'+JSON.stringify(id)+','+JSON.stringify(cid)+','+e+',"Attack")')===false&&raw(c)===before&&JSON.stringify(c.obj('s'))===JSON.stringify(state)});
 c.deny(null);
 check('Retry commits the transfer once and removes exhausted crystal',()=>c.ev('efIntent("transfer",'+JSON.stringify(id)+','+JSON.stringify(cid)+','+e+',"Attack")')&&c.ev('s.crystals.length===0&&s.items[0].stats.Attack>0'));
 check('Old crystal ID cannot transfer again',()=>c.ev('efIntent("transfer",'+JSON.stringify(id)+','+JSON.stringify(cid)+','+e+',"Attack")')===false);
 // Legacy input: remove bridge metadata; preserve valid gear/refs and all gameplay fields.
 let legacy=JSON.parse(raw(c));delete legacy.equipmentSchema;delete legacy.saveRevision;delete legacy.saveLineage;legacy.items.forEach(i=>delete i.itemId);legacy.crystals.forEach(i=>delete i.crystalId);legacy.running=false;
 let bytes=JSON.stringify(legacy),d=new Map([[KEY,bytes]]),m=context({disk:d});
 check('Legacy boot backs up exact bytes before additive migration',()=>d.get(BACKUP)===bytes&&m.ev('!saveLock&&s.equipmentSchema===1&&s.items.every(i=>i.itemId)'));
 check('Legacy migration preserves gold, order, equipment, presets, enemy and carry',()=>{let x=m.obj('s');return ['gold','equipped','presets','enemy','carry'].every(k=>JSON.stringify(x[k])===JSON.stringify(legacy[k]))&&x.items.map(i=>i.name).join()===legacy.items.map(i=>i.name).join()});
 let migrated=raw(m);let re=context({disk:new Map([[KEY,migrated],[BACKUP,bytes]])});
 check('Reload retains physical item IDs and lineage',()=>re.obj('s.items.map(i=>i.itemId)').join()===m.obj('s.items.map(i=>i.itemId)').join()&&re.ev('s.saveLineage')===m.ev('s.saveLineage'));
 for(const [name,mut] of [['duplicate item ID',x=>x.items[1].itemId=x.items[0].itemId],['bad crystal ID',x=>x.crystals=[{name:'x',cat:'weapon',stats:{Attack:1},abilities:{},crystalId:'bad'}]],['unsupported bridge',x=>x.equipmentSchema=2],['dangling selected',x=>x.selected=100],['dangling preset',x=>x.presets.A=[0,100]],['dangling enemy',x=>x.enemy.weapon=100],['dangling XP carry',x=>x.carry.xp999=.5]]){
  let x=JSON.parse(migrated);mut(x);let bad=JSON.stringify(x),disk=new Map([[KEY,bad]]),z=context({disk});
  check(name+' fails closed without altering stored save',()=>z.ev('saveLock==="recovery"')&&disk.get(KEY)===bad);
 }
 let z=context({disk:new Map([[KEY,bytes]]),deny:BACKUP});
 check('Migration backup failure prevents primary replacement',()=>z.ev('saveLock==="recovery"')&&raw(z)===bytes);
 z=context({disk:new Map([[KEY,bytes]]),deny:KEY});
 check('Migration primary failure leaves original with exact backup',()=>z.ev('saveLock==="recovery"')&&raw(z)===bytes&&z.disk.get(BACKUP)===bytes);
 // Real engine save revision + simulated lock arbitration.
 let shared=new Map([[KEY,migrated]]),lock={held:false},a=context({disk:shared,lock}),b=context({disk:shared,lock});
 check('Cooperating second writer fails closed and does not mutate disk',()=>a.ev('efOwner')&&b.ev('saveLock==="busy"&&!efOwner')&&b.ev('save()')===false);
 a.event('pagehide');await new Promise(r=>setImmediate(r));let q=context({disk:shared,lock});
 check('Simulated lock handoff preserves IDs and progression',()=>q.ev('efOwner&&!saveLock')&&q.obj('s.items.map(i=>i.itemId)').join()===m.obj('s.items.map(i=>i.itemId)').join());
 z=context({disk:new Map([[KEY,migrated]]),supported:false});
 check('No Web Locks means fail closed, no fallback writer',()=>z.ev('saveLock==="unsupported"&&!efOwner')&&raw(z)===migrated&&z.writes.length===0);
 z=context({disk:new Map([[KEY,migrated]])});let external=JSON.stringify({...JSON.parse(raw(z)),gold:999999});z.disk.set(KEY,external);z.event('storage',{key:KEY});
 check('Observed legacy-client overwrite freezes current writer without replacing bytes',()=>z.ev('saveLock==="conflict"')&&raw(z)===external&&z.ev('save()')===false);
 // Import stale or failed operations do not replace current progress.
 let imp=context({disk:new Map([[KEY,migrated]])}),prior=raw(imp),lineage=imp.ev('s.saveLineage');
 imp.deny('everforge01-preimport');
 let rejected=await imp.ev('importSave({text:async()=>'+JSON.stringify(bytes)+'})');check('Import backup failure leaves entire prior timeline',()=>rejected===false&&raw(imp)===prior);
 imp.deny(null);assert.equal(await imp.ev('importSave({text:async()=>'+JSON.stringify(bytes)+'})'),true);
 check('Explicit import pauses, verifies exact prior raw, and creates new lineage',()=>imp.ev('!s.running&&s.saveLineage!=='+JSON.stringify(lineage))&&imp.disk.get('everforge01-pre-foundation-import')===prior);
 // Offline direct parity, with identity metadata stripped from comparison only.
 let direct=context({disk:new Map([[KEY,migrated]])});direct.ev('s.enemy=null;s.floor=1;s.cleared=1;s.mode="farm";s.running=true;save()');let start=raw(direct);
 const online=context({disk:new Map([[KEY,start]])});online.ev('for(let j=0;j<300&&s.running;j++)tick(.2);save()');
 const offline=context({disk:new Map([[KEY,start]]),now:1700000060000});
 check('60s offline simulation preserves exact combat/economy state versus direct ticks',()=>{let a=online.obj('s'),b=offline.obj('s');for(let k of ['gold','cores','kills','floor','materials','items','equipped','carry','enemy','automation','efficiency'])if(JSON.stringify(a[k])!==JSON.stringify(b[k])){console.log('parity field',k);return false}return true});
 // Render actual templates including selection, synthesis, crystal and evolution handlers.
 const ui=context({disk:new Map([[KEY,migrated]])});
 ui.ev('s.selected=0;s.crystals.push({name:"Crystal",cat:"weapon",stats:{Attack:3},abilities:{Heal:1},grade:1});efIds(s);actualRender()');
 check('Actual render template emits ID/epoch UI handlers',()=>ui.markup().includes('efIntent(&quot;select&quot;')&&ui.markup().includes('efIntent(&quot;transfer&quot;')&&ui.markup().includes('efIntent(&quot;synth&quot;'));
 const html=ui.markup(),decode=v=>v.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 check('Every rendered inline click handler compiles',()=>{for(const m of html.matchAll(/onclick="([^"]*)"/g))new vm.Script(decode(m[1]));return [...html.matchAll(/onclick="/g)].length>50});
 const oldView=ui.ev('efEpoch');ui.ev('s.selected=1');check('Stale recipient ID blocks action despite matching epoch',()=>ui.ev('efIntent("synth",'+JSON.stringify(ui.obj('s.items[0].itemId'))+',"",'+oldView+',"Ore")')===false);
 let rollback=context({disk:new Map([[KEY,start]]),now:1700000060000,deny:KEY});
 check('Failed offline save rolls back in memory, freezes and keeps durable original',()=>rollback.ev('saveLock==="recovery"&&s.efficiency.runMs===0')&&raw(rollback)===start);
 const retry=context({disk:rollback.disk,now:1700000060000});
 check('Reload retries failed offline interval once',()=>retry.ev('!saveLock&&s.efficiency.runMs===60000')&&JSON.parse(raw(retry)).efficiency.runMs===60000);
 const once=retry.obj('s.efficiency.runMs');retry.ev('catchup(1700000000000)');check('Successful offline catch-up cannot repeat',()=>retry.ev('s.efficiency.runMs')===once);
 // Legacy client can preserve existing IDs but purchase a new copy without ID.
 let reentry=JSON.parse(migrated);reentry.items.push({name:'Rusty Sword',cat:'weapon',family:'Sword',grade:0,level:0,sp:0,xp:0,stats:{}});let rebytes=JSON.stringify(reentry),rd=new Map([[KEY,rebytes],[BACKUP,bytes]]),rr=context({disk:rd});
 check('Legacy reentry preserves prior IDs and assigns only missing new IDs',()=>rr.obj('s.items.slice(0,-1).map(i=>i.itemId)').join()===m.obj('s.items.map(i=>i.itemId)').join()&&rr.ev('efValidId(s.items.at(-1).itemId,"i")')&&rd.get('everforge01-pre-foundation-reentry')===rebytes&&rd.get(BACKUP)===bytes);
 let uncertain=context({disk:new Map([[KEY,migrated]])});uncertain.ev('s.gold=10000;save()');uncertain.readback();
 check('Primary readback mismatch freezes writer and keeps uncommitted candidate export',()=>uncertain.ev('buyWeapon("Sword")')===false&&uncertain.ev('saveLock==="recovery"&&typeof efUnsaved==="string"'));
 console.log('PHASE04B '+pass+' passed, '+fail+' failed');if(fail)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
