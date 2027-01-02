'use strict';
const {load}=require('./sim-harness.cjs'),assert=require('node:assert/strict');
const c=load('index.html'),ev=c.ev;ev("choose('Sword');render=()=>{};batch=true;");
const output=[];
for(const family of ev('Object.keys(forms)'))for(const [floor,grade] of [[30,1],[100,2],[200,3],[400,4],[600,5],[800,6],[900,7],[1000,7],[1000,8]]){
 const r=ev(`(()=>{
 const f=${floor},g=${grade},family=${JSON.stringify(family)};
 const identity=identities(item(names[family],'weapon',family))[family==='Sword'?1:family==='Hammer'?0:family==='Bracelet'?2:1];
 const w={...item(names[family],'weapon',family),grade:g,identity,level:10+g*5,natural:{},traits:g>=2?{2:0,...(g>=3?{3:1}:{}),...(g>=4?{4:0}:{})}:{},abilities:{Absorb:Math.min(5,1+g),Critical:Math.min(5,1+g)},active:g>0?['Absorb','Critical']:['Absorb'],...(g>=5?{rarityTrial:true}:{})};
 w.stats.Attack=Math.floor(cap(w)*.8);
 Object.assign(w.stats,isHybrid(w)?Trial.requirements(family,identity,Math.floor(cap(w)*.8)):{[identity]:Math.floor(cap(w)*.8)});
 const ag=Math.max(0,g-1),arts=Slots.data.sets.find(q=>q.id==='EF-ARM-M-T1-02').members.slice(0,f>=35?5:f>=25?4:3);
 const armor=arts.map(id=>{const p=Slots.catalogById(id),i={...item(p.name,'armor'),armorDesignId:id,part:({head:'Head',torso:'Torso',legs:'Legs',hands:'Hands',feet:'Feet'})[p.slot],grade:ag,identity:ag?'Medium':undefined,level:10+ag*5,traits:ag>=2?{2:2,...(ag>=3?{3:2}:{}),...(ag>=4?{4:2}:{})}:{}};i.stats={Defense:Math.floor(cap(i)*.65),Ward:Math.floor(cap(i)*.65),Vitality:Math.floor(cap(i)*.65),Endurance:Math.floor(cap(i)*.5)};return i});
 s.items=[w,...armor];s.equipped=s.items.map((_,j)=>j);s.selected=0;
 const res=[],m=bosses[f],foes=[...pools[f-1].map(j=>{const m=mobs[j];return {name:m[0],hp:regularHP(f,m),max:regularHP(f,m),atk:regularATK(f,m),boss:false}}),{name:m[0],hp:m[1],max:m[1],atk:m[2],boss:true}];
 for(const enemy of foes){s.enemy={...enemy,weapon:0,accessoryFirstHitSpent:false};s.hp=vit();s.time=0;s.clock=0;s.enemyClock=0;s.wait=0;s.running=true;delete w.combatState;challengeSim={outcome:null};let n=0;while(!challengeSim.outcome&&n++<30000)normalTick(.2);res.push({name:enemy.name,boss:enemy.boss,win:challengeSim.outcome==='win',sec:Math.round(s.time),hp:Math.round(s.hp)});challengeSim=null}
 return {family,floor:f,grade:g,regularWins:res.filter(x=>!x.boss&&x.win).length,regularTotal:res.length-1,regularAvg:Math.round(res.filter(x=>!x.boss).reduce((a,x)=>a+x.sec,0)/(res.length-1)),boss:res.at(-1)};
 })()`);
 output.push(r);
}
console.log(JSON.stringify(output,null,2));
const end=output.filter(x=>x.floor===1000);console.error('F1000',JSON.stringify(end));
assert(end.filter(x=>x.grade===8).every(x=>x.boss.win),'all six representative Deity fixtures clear final boss');
