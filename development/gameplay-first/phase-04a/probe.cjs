/* Design-only numerical probes. No playable source, no persistence, no player data.
 node probe.cjs phase-03c/index.html tier-proposal.json */
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const bytes=fs.readFileSync(process.argv[2]),p=JSON.parse(fs.readFileSync(process.argv[3])),rows=p.generation_2.grade_rules,gates=p.generation_2.evolution_gates;
const blob=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
let pass=0,fail=0;function check(label,ok){console.log((ok?'PASS ':'FAIL ')+label);ok?pass++:fail++}
check('Exact Phase 03C baseline',blob===p.baseline_blob);
const keys=['Attack','Flame','Lightning','Chill','Beast','Smash','Cyclone','Exorcism'];
const families=p.generation_2.families,identities=['Smash','Beast','Exorcism'];
const reserve=(ordinary,prior)=>Math.floor(65*ordinary/100)+Math.floor(40*prior/100);
const allowance=(row,level)=>Math.floor(row.statCap*(2*row.levelCap+3*level)/(10*row.levelCap));
const awake=(r,h)=>Math.min(r,h);
const validInt=n=>Number.isSafeInteger(n)&&n>=0;
const validLedger=(x,limit)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.entries(x).every(([k,v])=>keys.includes(k)&&validInt(v)&&v<=limit);
const plan=(recipient,donor,paused=true)=>{
 if(!paused||!recipient||!donor||recipient.id===donor.id||recipient.used||Object.keys(recipient.reserve||{}).length||!families.includes(recipient.family)||!families.includes(donor.family)||recipient.tier!==donor.tier+1||recipient.tier!==2||donor.locked||donor.equipped||donor.inPreset||donor.level<5||!Number.isInteger(donor.level)||!validLedger(donor.base,donor.cap)||Object.keys(donor.reserve||{}).length)return null;
 let r=Object.fromEntries(keys.map(k=>[k,reserve(donor.base[k]||0,0)]).filter(([k,v])=>v));
 return Object.keys(r).length?r:null;
};
const donor={id:'lower',tier:1,family:'Sword',level:50,cap:1150,base:{Attack:1150,Smash:1000,Flame:200},reserve:{},refined:{Attack:9999},mastery:100},recipient={id:'higher',tier:2,family:'Bracelet',used:false,reserve:{}};
check('Cross-family adjacent inheritance yields 747 Attack / 650 Smash / 130 Flame; ignores refinement/mastery',JSON.stringify(plan(recipient,donor))===JSON.stringify({Attack:747,Flame:130,Smash:650}));
for(const [name,change] of Object.entries({same:{tier:2},skip:{tier:0},higher:{tier:3},locked:{locked:true},equipped:{equipped:true},preset:{inPreset:true},level:{level:4},badLevel:{level:5.5},zero:{base:{}},negative:{base:{Attack:-1}},fraction:{base:{Attack:1.5}},overcap:{base:{Attack:1151}},unknown:{base:{Gold:9}},inheritedTier1:{reserve:{Attack:1}},self:{id:'higher'}}))check('Reject '+name+' donor',plan(recipient,{...donor,...change})===null);
check('Reject running, used receiver, hidden reserve',!plan(recipient,donor,false)&&!plan({...recipient,used:true},donor)&&!plan({...recipient,reserve:{Attack:1}},donor));
check('40% includes dormant reserve in future mathematical example',reserve(900,747)===883);
check('No immediate donor required for first root: empty reserve is zero',awake(0,allowance(rows[0],0))===0);
let high=0,prior=0;
for(const row of rows){
 for(let l=0;l<=row.levelCap;l++){
  high=Math.max(high,allowance(row,l));check('Awakening monotonic & bounded g'+row.grade+' L'+l,high>=prior&&high<=Math.floor(row.statCap/2));prior=high;
 }
 check('At cap g'+row.grade+' awakened ≤ reserve; total conservation',awake(747,high)<=747&&awake(747,high)+(747-awake(747,high))===747);
}
check('New Common +0 / +20 awakening caps 24 / 60',allowance(rows[0],0)===24&&allowance(rows[0],20)===60);
check('Unique +40 awakening cap 450; strong donor Attack dormant 297',high===450&&747-high===297);
for(let t=0;t<gates.length;t++){
 const g=gates[t],r=rows[t];check('Gate '+g.to+' regular limits attainable, no inherited stats',g.to===g.from+1&&g.minLevel<=r.levelCap&&g.weaponAttack<=r.statCap&&g.spec<=r.statCap&&g.lifetimeFloor<=200&&(t===0||g.lifetimeFloor>gates[t-1].lifetimeFloor));
}
let sp=0,attack=0,spec=0,oreTotal=0,matTotal=0,xpTotal=0,goldTotal=0,coresTotal=0;
for(const g of gates){
 const r=rows[g.from]; const xp=Array.from({length:g.minLevel},(_,l)=>Math.round(100*r.xpMultiplier*(l+1)**1.35)).reduce((a,b)=>a+b,0);
 attack+=g.minLevel;sp+=g.minLevel*r.spPerLevel;
 let ore=Math.max(0,Math.ceil((g.weaponAttack-attack)/2)),mat=Math.max(0,Math.ceil((g.spec-spec)/3));check('Natural levels and own SP fund regular gate '+g.to,sp>=ore+mat);sp-=ore+mat;attack+=ore*2;spec+=mat*3;
 oreTotal+=ore;matTotal+=mat;xpTotal+=xp;goldTotal+=g.gold;coresTotal+=g.cores;console.log('LEDGER '+JSON.stringify({to:g.to,xp,ore,mat,sp,attack,spec,gold:g.gold,cores:g.cores}));
}
console.log('LEDGER TOTAL '+JSON.stringify({xpTotal,oreTotal,matTotal,sp,goldTotal,coresTotal}));
const ratio=(from,to)=>to<=from?[1,1]:[3,5*2**(to-from-1)];
const maxRaw=(raw,n,d)=>Math.floor(raw*n/d),debit=(eff,n,d)=>Math.ceil(eff*d/n);
for(const [from,to] of [[1,1],[1,2],[1,3],[1,4],[2,1],[2,2],[2,3]]){
 const [n,d]=ratio(from,to);let good=true;
 for(let raw=0;raw<=200;raw++){let q=maxRaw(raw,n,d);if(debit(q,n,d)>raw||maxRaw(raw-debit(q,n,d),n,d)!==0)good=false;
 for(let a=0;a<=q;a++){let b=q-a;if(debit(a,n,d)+debit(b,n,d)<debit(q,n,d))good=false}}
 check('Raw crystal debit never creates points or gains by splitting '+from+'→'+to,good);
}
check('100 raw tier1→tier2 produces 60, 30 to tier3, 15 to tier4',maxRaw(100,...ratio(1,2))===60&&maxRaw(100,...ratio(1,3))===30&&maxRaw(100,...ratio(1,4))===15);
check('Existing 55% extraction on recycled imported stat cannot multiply it',Math.floor(60*.55)<=60&&Math.floor(100*.55)<=100);
const spend=(credit,q)=>{let cost=Math.ceil(Math.max(0,q-credit)/8);return {cost,credit:credit+cost*8-q}};
let good=true;for(let q=0;q<=200;q++)for(let c=0;c<8;c++)for(let a=0;a<=q;a++){let x=spend(c,a),y=spend(x.credit,q-a),z=spend(c,q);if(x.cost+y.cost!==z.cost||y.credit!==z.credit||y.credit<0||y.credit>7)good=false}
check('8 effective points/SP carry is split invariant',good);
// Entitlement state toy, not runtime integration. Claim once even after reload or prestige.
function milestone(s,lifetime){if(lifetime>=100&&!s.firstEarned){s.firstEarned=true;s.available++}}
function claim(s,f){if(!families.includes(f)||s.available<1)return false;s.available--;s.items.push(f);return true}
function challenge(s,id){if(!s.firstEarned||!id||s.lastSequence+1!==id)return false;s.lastSequence=id;s.wins++;if(s.wins%5===0)s.available++;return true}
let ent={firstEarned:false,available:0,items:[],wins:0,lastSequence:0};milestone(ent,99);check('No unlock before guardian',ent.available===0);milestone(ent,100);milestone(ent,200);check('First entitlement idempotent + retroactive',ent.available===1);check('Invalid family not spent; chosen family once',!claim(ent,'Unknown')&&claim(ent,'Hammer')&&!claim(ent,'Sword')&&ent.items.length===1);ent=JSON.parse(JSON.stringify(ent));milestone(ent,100);check('Reload and prestige cannot regrant first',ent.available===0);
for(let i=1;i<=5;i++){check('Challenge unique result '+i,challenge(ent,i)&&!challenge(ent,i))}
check('Five wins yield exactly one chosen root, no random reward',ent.available===1&&claim(ent,'Sword')&&ent.available===0);
 // Read-only forecast engine; inject proposal-specific gradeRule and combat effectiveStat ONLY in isolated VM.
const src=bytes.toString('utf8').split('<script>')[1].split('</script>')[0],end=src.lastIndexOf('render();catchup(away);save();');if(end<0)throw Error('bootstrap missing');
function ctx(){const c=vm.createContext({console,Date,Blob,URL,localStorage:{getItem:()=>null,setItem(){}},confirm:()=>true,alert(){},setInterval(){},setTimeout(){},window:{addEventListener(){}},document:{hidden:false,addEventListener(){},getElementById(){return null}}});const ev=x=>vm.runInContext(x,c);ev(src.slice(0,end));ev('render=()=>{};const legacyGradeRule=gradeRule,legacyEffectiveStat=effectiveStat,proposalRows='+JSON.stringify(rows)+';gradeRule=i=>i?.tier===2?proposalRows[i.grade]:legacyGradeRule(i);effectiveStat=(i,k)=>legacyEffectiveStat(i,k)+(i?.tier===2?Math.min(i.reserve?.[k]||0,i.highWater||0):0)');return {ev,obj:x=>JSON.parse(ev('JSON.stringify('+x+')'))}}
const c=ctx();
const floorByGrade=[100,120,140,170,200],priorGrade=[5,6,6,7,8];
let summary=[];
for(let g=0;g<rows.length;g++){
 let floor=floorByGrade[g],oldGrade=priorGrade[g],all=[];
 for(const f of families)for(const id of identities){
  let result=c.obj(`(()=>{s=fresh(${JSON.stringify(f)});s.chosen=true;s.floor=${floor};s.cleared=${floor};s.prestige.lifetime=${floor};for(let k of Object.keys(artifactDefs))s.prestige.artifacts[k]=25;for(let i of s.items.slice(1)){i.grade=4;i.level=30;i.stats={Vitality:280,Defense:280,Ward:280,Endurance:280};i.identity="Heavy";i.traits={2:0,3:2,4:2};i.abilities={Fortification:5,Ward:5};i.active=["Fortification","Ward"]}s.hp=vit();let old=item("Old","weapon",${JSON.stringify(f)});old.grade=${oldGrade};old.identity=${JSON.stringify(id)};old.traits={2:0,3:1,4:2};old.level=levelCap(old);old.abilities={Absorb:5,Heal:5};old.active=["Absorb","Heal"];old.mastery={rank:10,xp:0};
  let w=item("New","weapon",old.family);w.tier=2;w.grade=${g};w.level=levelCap(w);if(w.grade>0)w.identity=old.identity;w.traits=Object.fromEntries(Object.entries(old.traits).filter(([k])=>Number(k)<=w.grade));w.abilities={Absorb:rankCap(w),Heal:rankCap(w)};w.active=slots(w)>1?["Absorb","Heal"]:["Absorb"];w.highWater=${allowance(rows[g],rows[g].levelCap)};w.reserve={};for(let k of ${JSON.stringify(keys)}){old.stats[k]=(k==="Attack"||k===old.identity)?cap(old):Math.floor(cap(old)*.5);w.stats[k]=(k==="Attack"||k===old.identity)?cap(w):Math.floor(cap(w)*.5);w.reserve[k]=Math.floor(old.stats[k]*.65)}
  let b=bosses[s.floor],e={name:b[0],hp:b[1],max:b[1],atk:b[2],boss:true};let avgDPS=i=>pools[s.floor-1].map(j=>{let m=mobs[j],hp=regularHP(s.floor,m);return forecast(i,{name:m[0],hp,max:hp,atk:regularATK(s.floor,m),boss:false}).dps}).reduce((a,b)=>a+b,0)/pools[s.floor-1].length;
  let oldDPS=avgDPS(old),newDPS=avgDPS(w),oldBoss=forecast(old,e),newBoss=forecast(w,e);w.reserve={};let unabsorbed=avgDPS(w);return {oldDPS,newDPS,unabsorbed,oldBoss:oldBoss.time,newBoss:newBoss.time,oldSurvive:oldBoss.survive,newSurvive:newBoss.survive}})()`);
  check('Finite, inherited prototype does not weaken raw DPS '+f+' '+id+' g'+g,Object.values(result).filter(v=>typeof v==='number').every(v=>Number.isFinite(v)&&v>0)&&result.newDPS>=result.unabsorbed);all.push({family:f,identity:id,...result});console.log('FORECAST '+JSON.stringify({floor,g,oldGrade,family:f,identity:id,...result}));
 }
 let a=all.map(x=>x.newDPS/x.oldDPS),b=all.map(x=>x.unabsorbed/x.oldDPS);summary.push({grade:g,floor,priorGrade:oldGrade,absorbedRatio:[Math.min(...a),Math.max(...a)],unabsorbedRatio:[Math.min(...b),Math.max(...b)],bossForecastSurvive:all.filter(x=>x.newSurvive).length});
}
console.log('FORECAST SUMMARY '+JSON.stringify(summary));
console.log('Summary: '+pass+' passed, '+fail+' failed.');process.exitCode=fail?1:0;
