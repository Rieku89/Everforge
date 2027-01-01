'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{webcrypto}=require('node:crypto');
const src=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').split('<script type="text/plain" id="alphaGame">')[1].split('</script>')[0],KEY='everforge-alpha-growth-spectrum-a4ab-v1';
const baseline=fs.readFileSync(path.join(__dirname,'../../releases/v0.4.3/index.html'),'utf8').split('<script>')[1].split('</script>')[0];
function context({raw=null,boot=false,existing=null,now=1700000000000,legacy=false}={}){
 let time=now,fail=false,html='',alerts=[],writes=[],downloads=[],farmInput={value:''},dialog={open:false,showModal(){this.open=true}};
 const storage=existing||new Map([['everforge01','PRODUCTION SENTINEL'],['everforge-alpha-verdant-a2-v1','A2 SENTINEL'],['everforge01-alpha-world-v1','A1 SENTINEL'],['everforge-alpha-world-a2b-v1','A2b SENTINEL'],['everforge-alpha-world-a2cd-v1','A2cd SENTINEL'],['everforge-alpha-world-a2ef-v1','Realm I SENTINEL']]);
 if(raw!==null)storage.set(KEY,raw);
 class Clock extends Date{static now(){return time}}
 const ctx=vm.createContext({console,crypto:webcrypto,TextEncoder,AlphaSession:{locked:true,verifiedRaw:storage.get(KEY)??null},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('quota');storage.set(k,v);writes.push(k)}},Date:Clock,Blob,URL:{createObjectURL:b=>{downloads.push(b);return 'blob:test'},revokeObjectURL(){}},confirm:()=>true,alert:a=>alerts.push(a),setInterval(){},setTimeout(){},location:{protocol:'file:',reload(){}},window:{addEventListener(){}},document:{hidden:false,addEventListener(){},activeElement:null,createElement(t){if(t==='template')return {set innerHTML(v){html=v},content:{childNodes:[]}};return {click(){},style:{}}},getElementById(k){if(k==='farmChoice')return farmInput;if(k==='offlineDialog')return dialog;if(k==='offlineReport')return {textContent:''};return {childNodes:[]}}}});
 const ev=c=>vm.runInContext(c,ctx);
 const script=legacy?baseline:src;
 vm.runInContext(boot?script:script.slice(0,script.lastIndexOf('render();catchup(away);save();')),ctx);
 return {ev,storage,writes,alerts,downloads,farmInput,html:()=>html,advanceTime:n=>{time+=n},fail:v=>{fail=v},snapshot:()=>JSON.parse(ev('JSON.stringify(s)')),saved:()=>storage.has(KEY)?JSON.parse(storage.get(KEY)):null};
}
function seed(c,n=71){c.ev(`let rngSeed=${n};Math.random=()=>{rngSeed=(rngSeed*1664525+1013904223)>>>0;return rngSeed/4294967296}`)}
function legacyFixture(f=41,lifetime=f-1,mode='push'){
 const ctx=context({legacy:true});ctx.ev(`s=fresh('Sword');s.chosen=true;s.floor=${f};s.cleared=${mode==='farm'?lifetime:f-1};s.mode='${mode}';s.prestige.lifetime=${lifetime};s.gold=12345;s.cores=7;s.materials.Ore=190;s.prestige.relics=321;s.prestige.earned=500;s.prestige.count=2;s.prestige.artifacts={heart:2};s.efficiency.floors[10]=emptyEff();s.efficiency.floors[10].kills=9;s.efficiency.floors[10].ms=99999;s.unknownFuture={marker:'preserve me'};s.running=false;s.savedAt=1700000000000;s.items[0].locked=true;s.hp=90;render();`);return JSON.stringify(ctx.snapshot(),null,2)+'\n'
}
function high(c){c.ev(`s.items[0]=Object.assign(item('Fangblade','weapon','Sword'),{grade:4,identity:'Beast',level:30,traits:{2:0,3:0,4:0},stats:{Attack:280,Beast:280,Smash:280,Exorcism:280,Flame:280,Lightning:280,Chill:280,Cyclone:280},mastery:{rank:600,xp:0},refinement:{Attack:50,Beast:50,Smash:50,Exorcism:50,Flame:50,Lightning:50,Chill:50,Cyclone:50}});for(let i of s.items.slice(1).filter(i=>i.cat==='armor')){i.grade=4;i.level=30;i.stats={Defense:280,Ward:280,Vitality:280,Endurance:280};i.identity='Medium';i.traits={2:2,3:2,4:2};i.mastery={rank:100,xp:0}};s.hp=vit();render();save()`)}
function stage(c,f){c.ev(`s=fresh('Sword');s.chosen=true;s.pilotWorld.clearedThrough={};for(const b of WorldTopology.biomes.slice(0,Account.CAP/200)){const n=Math.max(0,Math.min(200,${f}-b.first));if(n)s.pilotWorld.clearedThrough[b.id]=n}s.pilotWorld.position={floor:${f},mode:'push'};syncPosition();s.running=false;save()`);high(c)}
// Deliberately extreme stress-only stats, beyond attainable progression. Real combat
// and reward functions still execute; never import this into a personal game.
function extreme(c){high(c);c.ev(`const w=s.items[0];w.refinement=Object.fromEntries(['Attack','Beast','Smash','Exorcism','Flame','Lightning','Chill','Cyclone'].map(k=>[k,10000]));w.mastery={rank:10000,xp:0};for(const a of s.items.filter(i=>i.cat==='armor')){a.refinement={Defense:10000,Ward:10000,Vitality:10000,Endurance:10000};a.mastery={rank:10000,xp:0}}s.hp=vit();render();save()`)}
module.exports={context,seed,legacyFixture,high,stage,extreme,KEY,src};
