/* Phase 03B differential grade/legacy migration checks against exact 02D and 03B sources.
   node grade_test.cjs baseline.html candidate.html */
const fs=require('node:fs'),vm=require('node:vm'),util=require('node:util');
const [baseline,candidate]=process.argv.slice(2),START=1700000000000;
function ctx(file,{disk=new Map(),fail=false,launch=false,seed=71}={}){
 const src=fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0],offset=src.lastIndexOf('render();catchup(away);save();');
 class Clock extends Date{static now(){return START}constructor(...a){super(...(a.length?a:[START]))}}
 let denied=fail;const c=vm.createContext({console,Date:Clock,Blob,URL,localStorage:{getItem:k=>disk.get(k)??null,setItem(k,v){if(denied&&k==='everforge01')throw Error('injected');disk.set(k,v)}},confirm:()=>true,alert(){},setInterval(){},setTimeout(){},window:{addEventListener(){}},document:{hidden:false,addEventListener(){},getElementById(){return null}}});
 const ev=x=>vm.runInContext(x,c);ev(src.slice(0,offset));ev('render=()=>{};let seed='+seed+';Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}');if(launch)ev(src.slice(offset));
 return {ev,obj:x=>JSON.parse(ev('JSON.stringify('+x+')')),disk,fail(v){denied=v}};
}
const same=(a,b)=>util.isDeepStrictEqual(a,b);
let pass=0,fail=0;function check(n,ok){console.log((ok?'PASS ':'FAIL ')+n);ok?pass++:fail++}
(async()=>{
 let old=ctx(baseline),now=ctx(candidate);
 check('Active rule table contains nine weapon rows and five armor/accessory rows, all immutable',now.ev('["weapon","armor","accessory"].every(cat=>gradeRulesFor(cat).length===(cat==="weapon"?9:5)&&Object.isFrozen(gradeRulesFor(cat))&&gradeRulesFor(cat).every(Object.isFrozen))'));
 for(const cat of ['weapon','armor','accessory'])for(let g=0;g<=4;g++){
  const expr=`(()=>{let cat=${JSON.stringify(cat)},g=${g},i=item("Fixture",cat,"Sword");i.grade=g;let key=cat==="weapon"?"Attack":cat==="armor"?"Defense":"Gold";i.stats[key]=20;i.natural=cat==="weapon"?{Attack:10}:{};i.abilities={Heal:5};i.active=["Heal"];let levels=[];for(let l=0;l<=10+g*5;l++){i.level=l;levels.push({xp:xp(i),atCap:masteryAtCap(i)})}i.level=0;let start={cap:cap(i),ranks:rankCap(i),slots:slots(i),ability:ar(i,"Heal"),yield:donorYield(i)};gain(i,xp(i),true);return {levels,start,newLevel:i.level,sp:i.sp,stats:i.stats,natural:i.natural}})()`;
  check(cat+' grade '+g+' exact differential caps, rank/slot, donor, all level XP thresholds and natural gain',same(old.obj(expr),now.obj(expr)));
  check(cat+' grade '+g+' active row and next-grade availability',now.ev(`validEquipmentGrade({cat:${JSON.stringify(cat)},grade:${g}})&&hasNextGrade({cat:${JSON.stringify(cat)},grade:${g}})===${g<4||cat==='weapon'}`));
 }
 for(let family of ['Sword','Hammer','Bracelet'])for(let identity of ['Smash','Beast','Exorcism']){
  const expression=`(()=>{s=fresh(${JSON.stringify(family)});s.chosen=true;let w=s.items[0];w.grade=3;w.level=15;w.identity=${JSON.stringify(identity)};w.traits={2:0,3:1};w.stats={Attack:93,Beast:60,Smash:60,Exorcism:60,Flame:25,Lightning:25,Chill:25,Cyclone:25};w.refinement={Attack:3};w.mastery={rank:3,xp:5};s.hp=vit();return mobs.map(m=>{let e={name:m[0],hp:m[1],max:m[1],atk:m[2],boss:false};let f=forecast(w,e);return [hitBase(w,e),expectedDPS(w,e),f.time,f.net,f.survive]})})()`;
  check(family+' '+identity+' exact differential forecast/damage for every normal enemy',same(old.obj(expression),now.obj(expression)));
 }
 for(const cat of ['weapon','armor','accessory'])for(const grade of [-1,5,6,7,8,9,1.5,"2",null]){
  const expected=cat==='weapon'&&Number.isInteger(grade)&&grade>=5&&grade<=8;check(cat+' grade '+JSON.stringify(grade)+' category validity',now.ev('validEquipmentGrade({cat:'+JSON.stringify(cat)+',grade:'+JSON.stringify(grade)+'})')===expected);
 }
 function basic(c){c.ev('s=fresh("Sword");s.chosen=true;s.running=false;s.gold=10000;s.items[0].level=8;s.items[0].grade=2;s.items[0].name="Greater Ironblade";s.items[0].stats={Attack:50,Smash:40,Flame:10};s.items[0].natural={Attack:13};s.items[0].sp=23;s.items[0].traits={2:1};s.items[0].special="Flame";s.items[0].mastery={rank:2,xp:45};s.items[0].refinement={Attack:1};s.items[0].locked=true;save()')}
 basic(now);
 const raw=now.disk.get('everforge01');
 const legacyCases=[
  ['cross-family', {name:'Ironblade',family:'Hammer'}],
  ['ambiguous', {name:'Ironblade Spiritblade'}],
  ['substring', {name:'An Ironblade replica'}],
  ['old elemental form', {name:'Greater Emberfang'}],
  ['old Superior form', {name:'Emberforge Sword'}],
  ['explicit invalid identity', {identity:'Flame'}],
  ['pending exact alias', {identityPending:true}]
 ];
 for(const [n,patch] of legacyCases){
  const before=JSON.parse(raw),w=before.items[0];Object.assign(w,patch);const original=JSON.parse(JSON.stringify(w));const disk=new Map([['everforge01',JSON.stringify(before)]]),b=ctx(candidate,{disk,launch:true});
  const got=b.obj('s.items[0]');check(n+' boot migration leaves identity pending and preserves weapon progression',got.identityPending===true&&!got.identity&&got.name===original.name&&same(got.stats,original.stats)&&same(got.natural,original.natural)&&got.sp===original.sp&&same(got.traits,original.traits)&&same(got.mastery,original.mastery)&&same(got.refinement,original.refinement)&&got.special===original.special&&got.locked===original.locked&&!b.ev('saveLock'));
 }
 for(let f of ['Sword','Hammer','Bracelet'])for(let j=0;j<3;j++){
  for(const prefix of ['', 'Greater ']){
   let obj=now.obj('({cat:"weapon",family:'+JSON.stringify(f)+',grade:2,name:'+JSON.stringify(prefix)+'+forms['+JSON.stringify(f)+'].branches['+j+']})');
   now.ev('var x='+JSON.stringify(obj)+';migrateIdentity(x)');
   check(f+' '+obj.name+' exact family-specific alias recovers '+['Smash','Beast','Exorcism'][j],now.ev('x.identity==='+JSON.stringify(['Smash','Beast','Exorcism'][j])+'&&!x.identityPending'));
  }
 }
 let before=JSON.parse(raw);Object.assign(before.items[0],{identity:'Beast',identityPending:true,name:'Greater Ironblade'});let d=new Map([['everforge01',JSON.stringify(before)]]);let b=ctx(candidate,{disk:d,launch:true});
 check('Valid deliberately assigned identity and original name win over alias; stale pending flag cleared',b.ev('s.items[0].identity==="Beast"&&s.items[0].name==="Greater Ironblade"&&!s.items[0].identityPending'));
 b.ev('s.items[0].identityPending=true');const retained=b.obj('s.items[0]');check('Conflicting stale pending flag cannot replace valid permanent identity',b.ev('selectIdentity(0)')===false&&same(b.obj('s.items[0]'),retained));
 before=JSON.parse(raw);before.items[0].name='Emberforge Sword';d=new Map([['everforge01',JSON.stringify(before)]]);b=ctx(candidate,{disk:d,launch:true});
 b.ev('s.running=true');check('Pending identity selection blocked while combat runs',b.ev('selectIdentity(2)')===false&&b.ev('s.items[0].identityPending'));b.ev('s.running=false');
 const pending=b.obj('s.items[0]');b.fail(true);check('Pending identity choice rolls back on write error',b.ev('selectIdentity(2)')===false&&same(b.obj('s.items[0]'),pending));
 b.fail(false);check('Explicit pending choice persists without renaming weapon',b.ev('selectIdentity(2)')===true&&b.ev('s.items[0].identity==="Exorcism"&&s.items[0].name==="Emberforge Sword"&&!s.items[0].identityPending'));
 let persisted=ctx(candidate,{disk:d,launch:true});check('Reload retains deliberate identity selection',persisted.ev('s.items[0].identity==="Exorcism"&&!s.items[0].identityPending'));
 // Actual import and boot reject invalid advanced records, preserving original durable data.
 for(const cat of ['weapon','armor','accessory']){
  let fresh=ctx(candidate);basic(fresh);let valid=fresh.disk.get('everforge01'),x=JSON.parse(valid),idx=cat==='weapon'?0:cat==='armor'?1:x.items.push({name:'Copper Ring',cat:'accessory',grade:0,level:0,xp:0,sp:0,stats:{}})-1;
  x.items[idx].grade=5;let bad=JSON.stringify(x);
  const rejected=await fresh.ev('importSave({text:async()=>'+JSON.stringify(bad)+'})');
  check(cat+' malformed/disallowed grade5 actual import fails without changing original durable save',rejected===false&&fresh.disk.get('everforge01')===valid);
  let disk=new Map([['everforge01',bad]]);let boot=ctx(candidate,{disk,launch:true});
  check(cat+' malformed/disallowed grade5 boot enters recovery without overwriting raw data',boot.ev('saveLock==="recovery"')&&disk.get('everforge01')===bad);
 }
 // Seeded actual online route parity for a valid legacy weapon and dual-equipped armor, with no identity changes.
 function run(file){
  let o=ctx(file);o.ev('s=fresh("Sword");s.chosen=true;s.gold=5000;s.cleared=4;s.prestige.lifetime=4;s.floor=1;s.mode="farm";s.items[0].grade=2;s.items[0].name="Greater Fangblade";s.items[0].identity="Beast";s.items[0].stats={Attack:70,Beast:60};s.items[0].traits={2:0};s.items[0].level=8;s.items[0].abilities={Heal:3};s.items[0].active=["Heal"];for(let i of s.items.slice(1))i.stats={Vitality:30,Defense:30,Ward:30};s.hp=vit();s.running=true;for(let j=0;j<3000;j++)tick(.2)');return o.obj('s')
 }
 check('Exact seeded 10-minute combat state parity for current-grade weapon',same(run(baseline),run(candidate)));
 console.log('Summary: '+pass+' passed, '+fail+' failed.');process.exitCode=fail?1:0
})().catch(e=>{console.error(e);process.exitCode=1});
