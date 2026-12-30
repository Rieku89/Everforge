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
const TB='everforge01-pre-tier2';
let c=context();
check('fresh v2, no Tier II state',()=>c.ev('choose("Sword")&&s.version===2&&s.tier2===undefined'));
c.ev('s.gold=1e6;s.cleared=79;s.floor=80;s.prestige.lifetime=79;save()');
check('cannot activate before floor 80',()=>c.ev('tierUnlock(efEpoch)===false'));
c.ev('s.cleared=80;s.floor=81;s.prestige.lifetime=80;save()');
let before=raw(c);c.deny(TB);
check('verified backup required before opt-in',()=>c.ev('tierUnlock(efEpoch)===false&&s.version===2')&&raw(c)===before);
c.deny(null);c.deny(KEY);
check('primary failure leaves v2 untouched',()=>c.ev('tierUnlock(efEpoch)===false&&s.version===2')&&raw(c)===before);
c.deny(null);
check('paused opt-in preserves exact backup and gear IDs',()=>c.ev('tierUnlock(efEpoch)&&s.version===3&&s.tier2.entitlement==="locked"')&&c.disk.get(TB)===before&&c.obj('s.items.map(i=>i.itemId)').join()===JSON.parse(before).items.map(i=>i.itemId).join());
check('opting in again cannot overwrite backup',()=>c.ev('tierUnlock(efEpoch)===false')&&c.disk.get(TB)===before);
check('39 Tier II unique nodes, 75 Tier I nodes unchanged',()=>c.ev('Object.keys(T2_CONFIG.names).length===39&&Object.keys(WEAPON_NODE_LABELS).length===75&&new Set(Object.values(T2_CONFIG.names)).size===39'));
check('no pre-F100 reconstruction',()=>c.ev('tierForge("Sword","entitlement",efEpoch)===false'));
c.ev('s.cleared=100;s.prestige.lifetime=100;s.floor=101;tierEarnEntitlement();save()');
check('first entitlement only once',()=>c.ev('s.tier2.entitlement==="available"'));
c.ev('for(const x of T2_CONFIG.roots.Sword.slice(0,3))tierGrant(x.id);save()');
let prior=raw(c),n=c.ev('s.items.length');c.deny(KEY);
check('forge primary failure rolls back all fee/components and entitlement',()=>c.ev('tierForge("Sword","entitlement",efEpoch)===false')&&raw(c)===prior&&c.ev('s.tier2.entitlement==="available"&&s.tier2.stock["EF-CMP-T2-S-01"]===1'));
c.deny(null);
check('reconstruct consumes exactly matching data, unique ID and no auto-equip',()=>c.ev('tierForge("Sword","entitlement",efEpoch)')&&c.ev('s.tier2.entitlement==="redeemed"&&s.items.length==='+n+'+1&&isT2(s.items.at(-1))&&s.items.at(-1).name==="Resonant Blade"&&!s.equipped.includes(s.items.length-1)&&s.tier2.stock["EF-CMP-T2-S-01"]===0&&s.tier2.discovered["EF-CMP-T2-S-04"]'));
check('cannot replay entitlement',()=>c.ev('tierEarnEntitlement();tierForge("Sword","entitlement",efEpoch)===false&&s.tier2.entitlement==="redeemed"'));
let z=context({disk:new Map([[KEY,raw(c)]])});
check('v3 reload preserves discovered forms and entitlement',()=>z.ev('!saveLock&&s.version===3&&s.tier2.entitlement==="redeemed"&&s.tier2.forms["weapon.t2.sword.base.g00"]'));
for(const [name,mut] of [['v2 with incompatible state',x=>x.version=2],['unknown component',x=>x.tier2.stock.unknown=1],['negative stock',x=>x.tier2.stock["EF-CMP-T2-S-01"]=-1],['invalid tier grade',x=>x.items.at(-1).grade=5],['invalid T2 identity',x=>x.items.at(-1).identity="Beast"],['missing discovery',x=>delete x.tier2.forms["weapon.t2.sword.base.g00"]]]){
 let x=JSON.parse(raw(c));mut(x);let data=JSON.stringify(x),bad=context({disk:new Map([[KEY,data]])});check(name+' fails closed',()=>bad.ev('saveLock==="recovery"')&&raw(bad)===data);
}
let late=context();late.ev('choose("Hammer");s.floor=120;s.cleared=119;s.prestige.lifetime=119;save();');
check('retroactive validated F100 lifetime opts in with only entitlement',()=>late.ev('tierUnlock(efEpoch)&&s.tier2.entitlement==="available"&&Object.keys(s.tier2.stock).length===0'));
check('forge interface can render',()=>c.ev('tierUI().includes("Resonant Blade")&&tierUI().includes("redeemed")'));

let r=context();r.ev('choose("Sword");s.cleared=80;s.floor=81;s.prestige.lifetime=80;s.gold=1e6;save();tierUnlock(efEpoch)');
check('normal reward engine awards only eligible source band',()=>r.ev('s.floor=81;s.mode="farm";Math.random=()=>.999;for(let n=0;n<40;n++){spawn();reward()}s.tier2.stock["EF-CMP-T2-S-01"]===1&&s.tier2.stock["EF-CMP-T2-H-01"]===1&&s.tier2.stock["EF-CMP-T2-B-01"]===1&&s.tier2.stock["EF-CMP-T2-S-02"]===undefined'));
check('repeat protection persists when stock is depleted',()=>r.ev('s.tier2.stock["EF-CMP-T2-S-01"]=0;for(let n=0;n<149;n++){spawn();reward()}s.tier2.stock["EF-CMP-T2-S-01"]===0&&s.tier2.protection["EF-CMP-T2-S-01"]===149'));
check('repeat threshold awards exactly one',()=>r.ev('spawn();reward();s.tier2.stock["EF-CMP-T2-S-01"]===1&&s.tier2.protection["EF-CMP-T2-S-01"]===0'));
check('no component credit on boss or out-of-band normal',()=>r.ev('let prior=JSON.stringify(s.tier2);tierNormalReward({boss:true},85);tierNormalReward({boss:false},90);tierNormalReward({boss:false},100);JSON.stringify(s.tier2)===prior'));
check('normal F100 clear grants one entitlement and normal first core',()=>r.ev('s.floor=100;s.mode="push";s.cleared=99;s.prestige.lifetime=99;s.count=requiredEncounters(100);spawn();let core=s.cores;reward();s.tier2.entitlement==="available"&&s.cores===core+1&&s.floor===101'));
for(const f of ['Sword','Hammer','Bracelet'])for(const [j,id] of ['Smash','Beast','Exorcism'].entries()){
 let q=context();q.ev('choose("Sword");s.cleared=100;s.floor=101;s.prestige.lifetime=100;s.gold=1e7;s.cores=100;save();tierUnlock(efEpoch);for(const x of T2_CONFIG.roots["'+f+'"].slice(0,3))tierGrant(x.id);save();tierForge("'+f+'","entitlement",efEpoch)');
 check(f+' '+id+' root and all four actual evolution commits',()=>q.ev('let i=s.items[s.selected],ok=isT2(i);for(let g=0;g<4;g++){let gate=T2_CONFIG.gates[g];s.prestige.lifetime=gate[0];s.cleared=gate[0];i.level=gate[1];i.stats.Attack=gate[2];i.stats["'+id+'"]=gate[3];save();ok=ok&&evolve('+j+');i=s.items[s.selected];ok=ok&&i.grade===g+1&&i.name===weaponConceptLabel(i)&&s.tier2.forms[weaponNodeId(i)]}ok&&i.grade===4&&i.identity==="'+id+'"&&!hasNextGrade(i)&&!evolve(0)'));
}

let a=context();a.ev('choose("Sword");s.cleared=100;s.floor=101;s.prestige.lifetime=100;s.gold=1e7;s.cores=100;save();tierUnlock(efEpoch);for(const x of T2_CONFIG.roots.Sword.slice(0,3))tierGrant(x.id);save();tierForge("Sword","entitlement",efEpoch);buyWeapon("Hammer");let d0=s.items[s.selected];d0.level=5;d0.stats={Attack:30,Smash:20};d0.natural={Attack:5};d0.abilities={Absorb:1};s.selected=s.items.findIndex(isT2);save()');
check('tier comparison: T1 up 60%, T2 same/down 100%, unknown no upward',()=>a.ev('let ti=s.items[s.selected];ti.sp=10;crystalMax(ti,{tier:1,stats:{Attack:17}},"Attack")===10&&crystalDebit(ti,{tier:1},10)===17&&crystalMax(ti,{tier:2,stats:{Attack:17}},"Attack")===17&&crystalMax(ti,{stats:{Attack:17}},"Attack")===0&&crystalRatio(s.items[0],{tier:2})===1'));
a.ev('s.crystals.push({name:"test",cat:"weapon",tier:1,grade:0,stats:{Attack:17},abilities:{}});save()');
check('actual transfer consumes raw ceiling and 8 usable points per SP with carry',()=>a.ev('(()=>{let i=s.items[s.selected],sp=i.sp;return transfer(0,"Attack",3)&&i.stats.Attack===3&&i.sp===sp-1&&i.crystalCredit===5&&s.crystals[0].stats.Attack===12&&transfer(0,"Attack",7)&&i.stats.Attack===10&&i.sp===sp-2&&i.crystalCredit===6&&s.crystals.length===0})()'));
check('preset-protected donor cannot be inherited',()=>a.ev('let j0=s.items.findIndex(x=>x.family==="Hammer");s.presets={Assault:[j0,1,2]};save();inheritWeapon(j0)===false'));
a.ev('s.presets={};save()');let old=raw(a);a.deny(KEY);
check('inheritance write failure preserves actual donor and recipient',()=>a.ev('inheritWeapon(s.items.findIndex(x=>x.family==="Hammer"))===false')&&raw(a)===old);
a.deny(null);
check('actual adjacent-tier inheritance consumes donor and yields ability-only crystal',()=>a.ev('let j=s.items.findIndex(x=>x.family==="Hammer");inheritWeapon(j)&&s.items.every(x=>x.family!=="Hammer")&&s.items[s.selected].ancestry.reserve.Attack===19&&s.items[s.selected].ancestry.reserve.Smash===13&&Object.keys(s.crystals.at(-1).stats).length===0&&s.crystals.at(-1).abilities.Absorb===1'));
check('reserve separate from ordinary stats and combat only',()=>a.ev('let t1=s.items[s.selected];stat(t1,"Attack")===10&&combatStat(t1,"Attack")===29&&effectiveStat(t1,"Attack")===10'));
check('ancestry persists and high-water rises with training',()=>a.ev('let t2=s.items[s.selected];let h=t2.ancestry.high;gain(t2,1e7,true);t2.ancestry.high>h&&t2.ancestry.high===Math.floor(cap(t2)/2)&&save()'));
check('ancestry cannot be installed twice',()=>a.ev('buyWeapon("Hammer");let j2=s.selected;s.items[j2].level=5;s.items[j2].stats.Attack=25;s.items[j2].natural={Attack:0};s.selected=s.items.findIndex(isT2);save();inheritWeapon(j2)===false'));
check('legacy known crystal can be classified but arbitrary name cannot',()=>a.ev('knownLegacyCrystal({name:"Rusty Sword",cat:"weapon",grade:0,stats:{Attack:1}})&&!knownLegacyCrystal({name:"Mystery",cat:"weapon",grade:0,stats:{Attack:1}})'));
let zz=context({disk:new Map([[KEY,raw(a)]])});check('reload preserves reserve and one-use flag',()=>zz.ev('!saveLock&&s.items.find(isT2).ancestry.reserve.Attack===19'));
console.log("TIER D "+pass+" passed, "+fail+" failed");if(fail)process.exitCode=1;
