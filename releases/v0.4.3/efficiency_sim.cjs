const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(__dirname+'/index.html','utf8').split('<script>')[1].split('</script>')[0],game=src.slice(0,src.lastIndexOf('render();catchup(away);save();'));
function context(){let c=vm.createContext({console,localStorage:{getItem(){return null},setItem(){}},Date,Blob,URL,confirm:()=>true,alert(){},setInterval(){},setTimeout(){},window:{addEventListener(){}},document:{hidden:false,addEventListener(){},createElement(){return {content:{childNodes:[]}}},getElementById(){return {childNodes:[]}}}});vm.runInContext(game,c);return c}
const scenarios=[80,100,120,140,160,180,200].map(f=>['Same build',f,50,10]);
for(const [name,f,art,ref] of scenarios){
 const c=context();const result=vm.runInContext(`(()=>{
 let seed=71;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 s=fresh('Sword');s.chosen=true;s.prestige.count=1;s.prestige.lifetime=${f};s.cleared=${f};s.floor=${f};s.mode='farm';
 for(let k of Object.keys(artifactDefs))s.prestige.artifacts[k]=Math.min(${art},artifactDefs[k].cap);
 s.items=[Object.assign(item('Fangblade','weapon','Sword'),{grade:4,identity:'Beast',traits:{2:0,3:1,4:2},abilities:{Absorb:5,Heal:5},active:['Absorb','Heal']}),
 Object.assign(item('Soulbreaker','weapon','Hammer'),{grade:4,identity:'Smash',traits:{2:1,3:0,4:0},abilities:{Absorb:5,Heal:5},active:['Absorb','Heal']}),
 Object.assign(item('Iron Torso','armor'),{grade:4,identity:'Heavy',part:'Torso',traits:{2:0,3:2,4:2},abilities:{Fortification:5,Ward:5},active:['Fortification','Ward']}),
 Object.assign(item('Silkweave Legs','armor'),{grade:4,identity:'Light',part:'Legs',traits:{2:1,3:2,4:2},abilities:{Fortification:5,Ward:5},active:['Fortification','Ward']}),
 Object.assign(item('Merchant Ring','accessory'),{grade:4,identity:'Gold',traits:{2:0,3:0,4:0},abilities:{Fortune:5},active:['Fortune']})];
 s.equipped=[0,2,3,4,1];for(let i of s.items){i.level=30;i.sp=0;for(let [k,m] of Object.entries(mats))if(allowed(i,m[0])){i.stats[m[0]]=280;if(${ref})(i.refinement||={})[m[0]]=${ref}}}
 s.strategy='Adaptive';s.hp=vit();s.running=true;const e={name:mobs[pools[s.floor-1][0]][0],hp:regularHP(s.floor,mobs[pools[s.floor-1][0]]),max:regularHP(s.floor,mobs[pools[s.floor-1][0]]),atk:regularATK(s.floor,mobs[pools[s.floor-1][0]]),boss:false};const startDps=expectedDPS(s.items[0],e),startHP=vit();
 let results;for(let j=0;j<4500;j++)tick(.2);let r=s.efficiency.floors[${f}];return {requested:${f},finalFloor:s.floor,ms:r.ms,kills:r.kills,defeats:r.defeats,goldHour:Math.round(effRate(r.gold,r.ms)),materialsHour:Math.round(effRate(effMaterialTotal(r),r.ms)),primaryMasteryHour:Math.round(effRate(r.primaryMastery,r.ms)),secondaryMasteryHour:Math.round(effRate(r.secondaryMastery,r.ms)),materialBuyEquivalentHour:Math.floor(effRate(r.gold,r.ms)/12),actualMaterials:r.materials,ready:effStable(r)}})()`,c);console.log(name,'floor',f,JSON.stringify(result));
}
