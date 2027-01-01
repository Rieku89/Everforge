'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const KEY='everforge-alpha-verdant-a2-v1';
function context({raw=null,boot=false,existing=null,now=1700000000000}={}){
 let time=now,fail=false,html='',alerts=[],writes=[],dialog={open:false,showModal(){this.open=true}};
 const storage=existing||new Map([['everforge01','PRODUCTION SENTINEL'],['everforge01-alpha-world-v1','A1 SENTINEL']]);
 if(raw!==null)storage.set(KEY,raw);
 class Clock extends Date{static now(){return time}}
 const ctx=vm.createContext({console,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('quota');storage.set(k,v);writes.push(k)}},Date:Clock,Blob,URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},confirm:()=>true,alert:a=>alerts.push(a),setInterval(){},setTimeout(){},location:{protocol:'file:',reload(){}},window:{addEventListener(){}},document:{hidden:false,addEventListener(){},activeElement:null,createElement(t){if(t==='template')return {set innerHTML(v){html=v},content:{childNodes:[]}};return {click(){},style:{}}},getElementById(k){if(k==='offlineDialog')return dialog;if(k==='offlineReport')return {textContent:''};return {childNodes:[]}}}});
 const ev=c=>vm.runInContext(c,ctx);
 vm.runInContext(boot?src:src.slice(0,src.lastIndexOf('render();catchup(away);save();')),ctx);
 return {ev,storage,writes,alerts,html:()=>html,advanceTime:n=>{time+=n},fail:v=>{fail=v},
 snapshot:()=>JSON.parse(ev('JSON.stringify(s)')),saved:()=>storage.has(KEY)?JSON.parse(storage.get(KEY)):null};
}
function seed(c,n=71){c.ev(`let rngSeed=${n};Math.random=()=>{rngSeed=(rngSeed*1664525+1013904223)>>>0;return rngSeed/4294967296}`)}
// Synthetic test fixture, not a player progression result; actual tick/reward functions still execute.
function stage(c,f,high=false){
 c.ev(`s=fresh('Sword');s.chosen=true;s.cleared=${f-1};s.floor=${f};s.prestige.lifetime=${f-1};
 s.pilotWorld=PilotProgress.createWorld();if(${f-1}>0)s.pilotWorld.clearedThrough['r01-b01']=${f-1};
 s.pilotWorld.position={floor:${f},mode:'push'};s.mode='push';s.running=false;
 if(${high}){s.items[0]=Object.assign(item('Fangblade','weapon','Sword'),{grade:4,identity:'Beast',level:30,traits:{2:0,3:0,4:0},stats:{Attack:280,Beast:280,Smash:280,Exorcism:280,Flame:280,Lightning:280,Chill:280,Cyclone:280},mastery:{rank:600,xp:0},refinement:{Attack:50,Beast:50,Smash:50,Exorcism:50,Flame:50,Lightning:50,Chill:50,Cyclone:50}});
 for(let i of s.items.slice(1)){i.grade=4;i.level=30;i.stats={Defense:280,Ward:280,Vitality:280,Endurance:280};i.identity='Medium';i.traits={2:2,3:2,4:2};i.mastery={rank:100,xp:0}}
 }s.hp=vit();s.running=true;save();`);
}
module.exports={context,seed,stage,KEY};
