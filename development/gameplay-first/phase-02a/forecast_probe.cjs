/* Design-only probe of existing Phase 01C engine forecasts. No runtime modifications.
 * Usage: node forecast_probe.cjs path/to/index.html */
const fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(process.argv[2],'utf8').split('<script>')[1].split('</script>')[0];
function context(){
 let disk=new Map();const c=vm.createContext({console,Date,Blob,URL,localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)},confirm:()=>true,alert(){},setInterval(){},setTimeout(){},window:{addEventListener(){}},document:{hidden:false,addEventListener(){}}});
 const ev=x=>vm.runInContext(x,c);ev(src.slice(0,src.lastIndexOf('render();catchup(away);save();')));ev('render=()=>{};let seed=71;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}');return ev
}
const scenarios=[
 ['Fresh sword','Sword',0,0,0,0,[1,2,3,5,10]],
 ['Fresh hammer','Hammer',0,0,0,0,[1,2,3,5,10]],
 ['Fresh bracelet','Bracelet',0,0,0,0,[1,2,3,5,10]],
 ['Uncommon +10 mixed','Sword',1,10,45,20,[5,10,15,20,21,25]],
 ['Rare +15 mixed','Hammer',2,15,100,45,[15,20,30,40,41,60]],
 ['Unique +30 mixed','Sword',4,30,280,180,[60,80,100,120,140,160,180,200]],
];
for(const [name,family,g,level,atk,armor,floors] of scenarios){
 const ev=context();
 ev(`s=fresh('${family}');s.chosen=true;s.strategy='Adaptive';Object.assign(s.items[0],{grade:${g},level:${level},stats:{Attack:${atk},Smash:${Math.round(atk*.5)},Beast:${Math.round(atk*.5)},Exorcism:${Math.round(atk*.5)}}});if(${g}){s.items[0].identity='Smash';s.items[0].traits={2:0,3:1,4:2}};for(let i of s.items.slice(1)){i.grade=${g};i.level=${level};i.stats={Defense:${armor},Ward:${armor},Vitality:${armor}};if(${g}){i.identity='Medium';i.traits={2:0,3:1,4:2}}}s.hp=vit()`);
 for(const f of floors){
  const r=ev(`(()=>{let f=${f};s.floor=f;s.cleared=f;s.prestige.lifetime=f;s.hp=vit();let hp=s.hp,normal=pools[f-1].map(j=>{let m=mobs[j],h=regularHP(f,m);return pick({name:m[0],hp:h,max:h,atk:regularATK(f,m),boss:false})});let avg=normal.reduce((n,x)=>n+x.net,0)/normal.length,min=Math.min(...normal.map(x=>x.net));let boss=bosses[f],b=boss?pick({name:boss[0],hp:boss[1],max:boss[1],atk:boss[2],boss:true}):null;let finite=normal.every(x=>Number.isFinite(x.net)&&Number.isFinite(x.time))&&(!b||(Number.isFinite(b.net)&&Number.isFinite(b.time)));let farmSafe=finite&&normal.every(x=>x.survive)&&avg>=0&&hp+min>=.35*vit();let pushSafe=finite&&normal.every(x=>x.survive)&&(!b||b.survive)&&hp+Math.min(0,min)*requiredEncounters(f)+Math.min(0,b?.net||0)>=.35*vit();return {floor:f,hp:Math.round(hp),meanNet:Math.round(avg),worstNet:Math.round(min),bossNet:b?Math.round(b.net):null,farmSafe,pushSafe}})()`);
  console.log(name,JSON.stringify(r));
 }
}
console.log('Starter bounded-sample observations: five simulated minutes each, seed 71; floor 1 marked cleared for fixture.');
for(const f of ['Sword','Hammer','Bracelet']){
 const ev=context();
 const r=ev(`(()=>{s=fresh('${f}');s.chosen=true;s.cleared=1;s.prestige.lifetime=1;s.floor=1;s.mode='farm';s.running=true;for(let n=0;n<1500;n++)tick(.2);let x=s.efficiency.floors[1];return {family:'${f}',kills:x.kills,defeats:x.defeats,level:s.items[0].level,finalHP:Math.round(s.hp),maxHP:vit(),gold:x.gold}})()`);
 console.log('STARTER',JSON.stringify(r))
}
