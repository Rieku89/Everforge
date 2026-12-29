const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(__dirname+'/index.html','utf8').split('<script>')[1].split('</script>')[0];const game=src.slice(0,src.lastIndexOf('render();catchup(away);save();'));
function context(){const c=vm.createContext({console,localStorage:{getItem(){return null},setItem(){}},Date,Blob,URL,confirm:()=>true,alert(){},setInterval(){},setTimeout(){},window:{addEventListener(){}},document:{hidden:false,addEventListener(){},createElement(){return {content:{childNodes:[]}}},getElementById(){return {childNodes:[]}}}});vm.runInContext(game,c);return c}
const scenarios=[['Entry',25,0],['Established',100,20],['Endgame',300,60]];
for(const [name,art,rank] of scenarios){
 const c=context(); const out=vm.runInContext(`(()=>{
 let seed=41;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 let equip=()=>{s=fresh('Sword');s.chosen=true;s.prestige.count=1;s.prestige.lifetime=100;s.prestige.artifacts={};for(let k of Object.keys(artifactDefs))s.prestige.artifacts[k]=Math.min(${art},artifactDefs[k].cap);
 s.items=[Object.assign(item('Fangblade','weapon','Sword'),{grade:4,identity:'Beast',traits:{2:0,3:1,4:2},abilities:{Absorb:5,Heal:5},active:['Absorb','Heal']}),
 Object.assign(item('Soulbreaker','weapon','Hammer'),{grade:4,identity:'Smash',traits:{2:1,3:0,4:0},abilities:{Absorb:5,Heal:5},active:['Absorb','Heal']}),
 Object.assign(item('Iron Torso','armor'),{grade:4,identity:'Heavy',part:'Torso',traits:{2:0,3:2,4:2},abilities:{Fortification:5,Ward:5},active:['Fortification','Ward']}),
 Object.assign(item('Silkweave Legs','armor'),{grade:4,identity:'Light',part:'Legs',traits:{2:1,3:2,4:2},abilities:{Fortification:5,Ward:5},active:['Fortification','Ward']}),
 Object.assign(item('Merchant Ring','accessory'),{grade:4,identity:'Gold',traits:{2:0,3:0,4:0},abilities:{Fortune:5},active:['Fortune']})];
 s.equipped=[0,2,3,4,1];for(let i of s.items){i.level=30;i.sp=0;for(let [k,m] of Object.entries(mats))if(allowed(i,m[0])){i.stats[m[0]]=280;if(${rank})(i.refinement||={})[m[0]]=${rank}}}
 s.strategy='Adaptive';s.hp=vit()};
 let rows=[];for(let f of [100,101,110,120,140,160,180,200]){equip();s.floor=f;s.cleared=f-1;s.prestige.lifetime=Math.max(100,f-1);s.mode='push';s.running=true;let hp0=s.hp,minHP=hp0,kills=0,cap=18000;for(let k=0;k<cap&&s.running&&s.mode==='push'&&s.cleared<f;k++){tick(.2);minHP=Math.min(minHP,s.hp)}rows.push({floor:f,result:s.cleared>=f?'clear':s.mode==='farm'?'defeat':'60m timeout',seconds:Math.round(s.time),kills:s.kills,minHP:Math.round(minHP),maxHP:Math.round(hp0),regularHP:regularHP(f,mobs[pools[f-1][0]]),bossHP:bosses[f]?.[1]||0})};return rows
 })()`,c);console.log(name,'artifact',art,'refinement',rank,JSON.stringify(out));
}
