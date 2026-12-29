const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(process.argv[2]||'work/v0.4.4c/game.js','utf8');
const cut=src.indexOf(' const names=');
if(cut<0)throw Error('source boundary missing');
const data=vm.runInNewContext(src.slice(0,cut)+`
JSON.stringify({
biomes, entries:[
...mobs.map((m,i)=>({id:'enemy.'+m[0].toLowerCase().replace(/[^a-z0-9]+/g,'-'),name:m[0],kind:'normal',biome:biomes[pools.findIndex(p=>p.includes(i))<0?0:Math.floor(pools.findIndex(p=>p.includes(i))/20)], firstFloor:pools.findIndex(p=>p.includes(i))+1, ...profile({name:m[0]}), material:m[5],status:'concept-pending'})),
...Object.entries(bosses).map(([f,m])=>({id:'boss.floor-'+String(f).padStart(3,'0'),name:m[0],kind:Number(f)%20===0?'major-boss':'mini-boss',biome:biome(Number(f)),firstFloor:Number(f),...profile({name:m[0]}),material:m[5],status:'concept-pending'}))]
})`);
const d=JSON.parse(data);
for(const e of d.entries)if(e.biome==='Verdant Hollow')e.status='first-board-concept';
if(d.entries.length!==56||new Set(d.entries.map(x=>x.id)).size!==56)throw Error('incorrect source coverage');
fs.writeFileSync('work/v0.4.5/bestiary.json',JSON.stringify(d,null,2)+'\n');
console.log('56 unique asset IDs: '+d.entries.filter(e=>e.kind==='normal').length+' normal, '+d.entries.filter(e=>e.kind==='mini-boss').length+' mini, '+d.entries.filter(e=>e.kind==='major-boss').length+' major');
