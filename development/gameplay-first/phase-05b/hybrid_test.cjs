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


const raw=c=>c.disk.get(KEY), HB="everforge01-pre-hybrid";
function account(floor=80){let c=context();c.ev('choose("Sword");s.gold=1e7;s.cores=100;s.cleared='+floor+';s.floor='+Math.min(200,floor+1)+';s.prestige.lifetime='+floor+';save()');return c}
function enabled(floor=80){let c=account(floor);c.ev('tierUnlock(efEpoch)');return c}
let a=account();check('original three starter families unchanged',()=>a.ev('Object.keys(forms).join()=== "Sword,Hammer,Bracelet"&&Object.keys(names).length===3'));
check('hybrid unavailable until version3 opt-in',()=>a.ev('hybridBuy("Lance",efEpoch)===false&&s.version===2'));
check('unreleased or invalid source blocked',()=>a.ev('buyWeapon("Lance")===false&&hybridBuy("Daggers",efEpoch)===false'));
a.ev('tierUnlock(efEpoch)');let old=raw(a),id0=a.obj('s.items[0].itemId'),epoch=a.ev('efEpoch');
a.deny(HB);check('pre-hybrid backup failure preserves version3 and all resources',()=>a.ev('hybridBuy("Lance",efEpoch)===false&&s.version===3')&&raw(a)===old);a.deny(KEY);
check('primary failure rolls back version4 opt-in, price, discovery and purchase',()=>a.ev('hybridBuy("Lance",efEpoch)===false&&s.version===3&&s.hybrids===undefined')&&raw(a)===old);a.deny(null);
check('first deliberate purchase v4, exact pre-hybrid backup and stable old gear',()=>a.ev('hybridBuy("Lance",efEpoch)&&s.version===4&&s.items.at(-1).name==="Pilgrim Lance"&&s.hybrids.forms["weapon.hybrid.lance.base.g00"]&&s.gold===10000000-100&&!s.equipped.includes(s.items.length-1)')&&a.disk.get(HB)===old&&a.obj('s.items[0].itemId')===id0);
check('stale hybrid purchase intent rejected',()=>a.ev('hybridBuy("Lance",'+epoch+')===false'));
check('Tier II entitlement and state still available in v4',()=>a.ev('tierActive()&&s.tier2.entitlement==="locked"&&validImportStructure(s)'));
check('subsequent hybrid purchase distinct physical ID and no backup overwrite',()=>a.ev('hybridBuy("Lance",efEpoch)&&s.items.at(-1).itemId!==s.items.at(-2).itemId')&&a.disk.get(HB)===old);
check('all proposed hybrid IDs unique, no original/T2 label collision',()=>a.ev('Object.keys(HYBRID_CONFIG.nodes).length===75&&new Set([...Object.values(HYBRID_CONFIG.nodes),...Object.values(WEAPON_NODE_LABELS),...Object.values(T2_CONFIG.names)]).size===189'));
const families=a.obj('HYBRID_CONFIG.activeFamilies');
for(const f of families){
 for(let j=0;j<3;j++){
  let q=enabled(80);q.ev('hybridBuy("'+f+'",efEpoch)');
  check(f+' path '+j+' starts neutral; base family role, no specialization yet',()=>q.ev('Object.keys(hybridWeights(s.items[s.selected])).length===0&&matchingWeight(s.items[s.selected],{name:"Iron Golem"})===0'));
  check(f+' path '+j+' all eight actual rarity transactions, permanent weights and identity',()=>q.ev('(()=>{let i=s.items[s.selected],physical=i.itemId,ok=true;for(let g=0;g<8;g++){const gate=evolutionGate(i);const k=g===0?'+j+':0;const id=g===0?hybridIdentities(i)[k]:i.identity;i.level=gate.minLevel;i.stats.Attack=gate.weaponAttack||Math.min(cap(i),20);for(const [key,v] of hybridGateParts(i,g===0?gate.weaponSpec:gate.spec||0,id))i.stats[key]=v;if(gate.lifetimeFloor){s.prestige.lifetime=Math.max(s.prestige.lifetime,gate.lifetimeFloor);s.cleared=s.prestige.lifetime;s.floor=Math.min(200,s.cleared+1);tierEarnEntitlement()}if(!save()||!evolve(k))return false;i=s.items[s.selected];ok=ok&&i.grade===g+1&&i.itemId===physical&&i.identity===hybridIdentities(i)['+j+']&&i.name===weaponConceptLabel(i)&&s.hybrids.forms[weaponNodeId(i)]&&Math.abs(Object.values(hybridWeights(i)).reduce((a,b)=>a+b,0)-1)<1e-9}return ok&&i.grade===8&&!hasNextGrade(i)&&!evolve(0)})()'));
  check(f+' path '+j+' version4 reload persists hybrid node/identity',()=>{let r=context({disk:new Map([[KEY,raw(q)]])});return r.ev('!saveLock&&s.items[s.selected].grade===8&&validImportStructure(s)')});
 }
}
let b=enabled();b.ev('hybridBuy("Lance",efEpoch);let x=s.items[s.selected];x.level=5;x.stats={Smash:30,Beast:0};x.natural={};save()');
check('ordinary gate cannot be bypassed by one overinvested discipline',()=>b.ev('evolve(0)===false&&hybridGradeBlock(s.items[s.selected],0).includes("Beast")'));
b.ev('x=s.items[s.selected];x.stats.Beast=5;save()');let prev=raw(b);b.deny(KEY);check('hybrid evolution failed write leaves grade, stats, identity and resources untouched',()=>b.ev('evolve(0)===false')&&raw(b)===prev);b.deny(null);
check('correct split commits with grade-specific fixed budget',()=>b.ev('evolve(0)&&s.items[s.selected].identity==="smash-lead"&&disciplineWeight(s.items[s.selected],"Smash")===.65&&disciplineWeight(s.items[s.selected],"Beast")===.35&&disciplineWeight(s.items[s.selected],"Exorcism")===0'));
check('pure specialist 100%, hybrid 65/35, multi-class matched power never exceeds 1',()=>b.ev('(()=>{let i=s.items[s.selected];let all=Object.keys(affinities).map(name=>matchingWeight(i,{name}));return all.every(w=>w>=0&&w<=1)&&disciplineWeight({cat:"weapon",family:"Hammer",identity:"Smash"},"Smash")===1&&Object.values(hybridWeights(i)).reduce((a,b)=>a+b,0)===1})()'));
check('weighted innate matchup is independent of identity and bounded by source families',()=>b.ev('Object.keys(affinities).every(name=>{let e={name},x=familyMult({family:"Hammer"},e),y=familyMult({family:"Sword"},e),h=familyMult({family:"Lance"},e);return h>=Math.min(x,y)-1e-9&&h<=Math.max(x,y)+1e-9&&Math.abs(h-(x+y)/2)<1e-9})'));
check('grade trait matching bonuses scaled per target; no second full trait award',()=>b.ev('(()=>{let i=s.items[s.selected];let e=Object.keys(affinities).find(name=>profile({name}).classes.join()==="Smash");return !!e&&matchingWeight(i,{name:e})===.65&&matchingWeight({cat:"weapon",family:"Hammer",identity:"Smash"},{name:e})===1})()'));
let invalid=a.obj('s');for(const [name,mut] of [['v3 with hybrid',x=>x.version=3],['unknown identity',x=>x.items.at(-1).identity="Beast"],['missing discovery',x=>delete x.hybrids.forms["weapon.hybrid.lance.base.g00"]],['unknown hybrid node',x=>x.hybrids.forms.unknown=true],['fake tier II hybrid',x=>x.items.at(-1).tier=2],['unbounded stat',x=>x.items.at(-1).stats.Attack=999999],['unknown family',x=>x.items.at(-1).family="Daggers"]]){let x=JSON.parse(JSON.stringify(invalid));mut(x);let data=JSON.stringify(x),r=context({disk:new Map([[KEY,data]])});check(name+' fails closed',()=>r.ev('saveLock==="recovery"')&&raw(r)===data)}
check('actual markup contains hybrid merchant purchase and grade controls',()=>a.ev('merchantTab="buy";tab="merchant";actualRender();true')&&a.markup().includes('Hybrid weapons')&&a.markup().includes('Convergent Forging'));
for(const f of families){
 let q=enabled(100);q.ev('hybridBuy("'+f+'",efEpoch);let h=s.items[s.selected];h.level=5;h.stats={Attack:20,Smash:15,Beast:15,Exorcism:15};h.natural={Attack:5};save();evolve(1);h=s.items[s.selected];h.level=10;h.stats={Attack:60,Flame:60,Lightning:60,Chill:60,Cyclone:60,Smash:60,Beast:60,Exorcism:60};h.abilities={Absorb:2};h.active=["Absorb"];save();equipWeapon(s.selected,"primary");buyRing();equipRing(s.selected);s.mode="farm";s.floor=1;s.hp=vit();s.running=true;save()');
 let bytes=raw(q),on=context({disk:new Map([[KEY,bytes]])}),off=context({disk:new Map([[KEY,bytes]]),now:1700000120000});on.ev('for(let k=0;k<600&&s.running;k++)tick(.2);save()');
 function compare(c){let x=c.obj('s');delete x.saveRevision;delete x.savedAt;return x}
 check(f+' actual combat online/offline seeded parity',()=>on.ev('s.kills>0')&&require('util').isDeepStrictEqual(compare(on),compare(off)));
 check(f+' hybrid ordinary donor extraction remains tier1 compatible, no inherited special bonus',()=>q.ev('s.running=false;save();equipWeapon(0,"primary");s.selected=s.items.findIndex(isHybrid);let n=s.items[s.selected];let c=crystalFrom(n);c.tier===1&&c.resonanceCharge===undefined&&c.stats.Attack>0&&spectrum(s.selected)&&s.crystals.at(-1).tier===1'));
}
let d=enabled(100);d.ev('hybridBuy("Lance",efEpoch);let donor=s.items[s.selected];donor.level=5;donor.stats.Attack=25;donor.natural={Attack:5};save();for(const c of T2_CONFIG.roots.Sword.slice(0,3))tierGrant(c.id);save();tierForge("Sword","entitlement",efEpoch)');
check('hybrid can be adjacent lower-tier ancestral donor without inheriting hybrid discipline',()=>d.ev('inheritWeapon(s.items.findIndex(isHybrid))&&s.items[s.selected].ancestry.family==="Lance"&&s.items[s.selected].ancestry.reserve.Attack===16&&!s.items[s.selected].identity&&validImportStructure(s)'));
check('prestige retains hybrid and tier discovery even after donor consumption',()=>{let h=d.obj('s.hybrids'),t=d.obj('s.tier2');return d.ev('performPrestige()')&&JSON.stringify(d.obj('s.hybrids'))===JSON.stringify(h)&&JSON.stringify(d.obj('s.tier2'))===JSON.stringify(t)});
console.log("HYBRID "+pass+" passed, "+fail+" failed");if(fail)process.exitCode=1;
