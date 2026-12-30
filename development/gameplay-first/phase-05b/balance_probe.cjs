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



// Equal ordinary stat fixtures; this is not earned progression or equal wall-time.
const out=context();out.ev('choose("Sword");s.cleared=100;s.floor=101;s.prestige.lifetime=100;save();tierUnlock(efEpoch);hybridBuy("Lance",efEpoch)');
const families=['Sword','Hammer','Bracelet','Lance','Scythe','Bow'];
const cases=out.obj('Object.entries(affinities).filter(([name,v],j,a)=>a.findIndex(([_,p])=>p[0]===v[0])===j).map(([name,v])=>[name,v[0]])');
for(const [name,aff] of cases){
 const data=[];
 for(const family of families){
  const entry=out.ev('(()=>{let w=item("Fixture","weapon","'+family+'");w.grade=4;w.identity=isHybrid(w)?hybridIdentities(w)[1]:'+JSON.stringify(family==='Sword'?'Beast':family==='Hammer'?'Smash':'Exorcism')+';w.stats={Attack:220,Beast:180,Smash:180,Exorcism:180,Flame:120,Chill:120,Lightning:120,Cyclone:120};let e={name:'+JSON.stringify(name)+',hp:10000,max:10000,atk:100,boss:false};return JSON.stringify({dps:Math.round(expectedDPS(w,e)),weight:matchingWeight(w,e),familyMult:familyMult(w,e)})})()');data.push({family,...JSON.parse(entry)});
 }
 check('finite matched budget '+aff,()=>data.every(r=>r.dps>0&&Number.isFinite(r.dps)&&r.weight<=1&&r.weight>=0));
 console.log('MATCHUP',name,aff,JSON.stringify(data));
}
for(const family of families){
 const c=context();c.ev('choose("'+(family==='Lance'||family==='Scythe'||family==='Bow'?'Sword':family)+'");s.gold=1e7;s.cores=100;s.cleared=80;s.floor=81;s.prestige.lifetime=80;save();tierUnlock(efEpoch)');
 if(family==='Lance'||family==='Scythe'||family==='Bow')c.ev('hybridBuy("'+family+'",efEpoch);let w=s.items[s.selected];for(let g=0;g<4;g++){let gate=evolutionGate(w),id=g===0?hybridIdentities(w)[1]:w.identity;w.level=gate.minLevel;w.stats.Attack=gate.weaponAttack||20;for(const [k,v] of hybridGateParts(w,g===0?gate.weaponSpec:gate.spec||0,id))w.stats[k]=v;save();evolve(g===0?1:0);w=s.items[s.selected]}equipWeapon(s.selected,"primary")');
 else c.ev('let w=s.items[0];w.grade=4;w.identity="'+(family==='Sword'?'Beast':family==='Hammer'?'Smash':'Exorcism')+'";w.traits={2:0,3:0,4:0};w.natural={Attack:0};save()');
 c.ev('let w0=s.items[s.equipped[0]];w0.level=30;w0.stats={Attack:220,Beast:180,Smash:180,Exorcism:180,Flame:120,Chill:120,Lightning:120,Cyclone:120};w0.natural={Attack:0};w0.abilities={Absorb:4,Heal:4};w0.active=["Absorb","Heal"];w0.traits={2:0,3:1,4:1};for(const a of s.items.filter(i=>i.cat==="armor")){a.grade=4;a.identity="Medium";a.traits={2:0,3:2,4:2};a.stats={Vitality:220,Ward:220,Defense:220,Endurance:100}}buyRing();equipRing(s.selected);s.hp=vit();save();farm(80);for(let n=0;n<3000&&s.running;n++)tick(.2);if(s.running)toggleCombat()');
 let farm=c.obj('({floor:s.floor,kills:s.kills,hp:Math.round(s.hp),seconds:Math.round(s.time),gold:s.gold,defeats:s.efficiency.floors[80]?.defeats||0})');
 check(family+' actual floor80 farm integrity',()=>farm.kills>0&&Number.isFinite(farm.gold)&&farm.hp>0&&c.ev('validImportStructure(s)'));
 console.log('FARM',family,JSON.stringify(farm));
 c.ev('s.cleared=79;s.floor=80;s.mode="push";s.count=requiredEncounters(80);s.enemy=null;s.wait=0;s.hp=vit();s.running=true;let start=s.time;let killed=s.kills;for(let n=0;n<3000&&s.running&&s.cleared<80&&s.floor===80;n++)tick(.2);if(s.running)toggleCombat()');
 const boss=c.obj('({cleared:s.cleared,seconds:Math.round(s.time-start),kills:s.kills-killed,hp:Math.round(s.hp),floor:s.floor})');
 check(family+' actual floor80 boss integrity',()=>boss.cleared>=80&&boss.kills===1&&boss.hp>0&&c.ev('validImportStructure(s)'));
 console.log('BOSS',family,JSON.stringify(boss));
}
console.log("HYBRID BALANCE "+pass+" passed, "+fail+" failed");if(fail)process.exitCode=1;
