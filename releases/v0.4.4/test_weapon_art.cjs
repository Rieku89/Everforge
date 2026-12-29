const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'game.js'),'utf8');
const contextSrc=fs.readFileSync(path.join(__dirname,'test_release.cjs'),'utf8');
const setup=contextSrc.slice(contextSrc.indexOf('function context('),contextSrc.indexOf('const a=context(old);'));
const context=Function('vm',setup+'; return context')(vm);
const c=context(src);const e=c.ev;let n=0;
function check(v,name){assert.ok(v,name);console.log('PASS',name);n++}
let nodes=JSON.parse(fs.readFileSync(path.join(__dirname,'weapon-map.json')));
check(nodes.length===39&&new Set(nodes.map(x=>x.id)).size===39,'39 unique weapon IDs');
for(const x of nodes){let i={cat:'weapon',family:x.family,grade:x.grade,identity:x.identity,name:'Player custom name',stats:{Smash:1e9,Exorcism:1e9,Beast:1e9}};
 let data=e('weaponArtFor('+JSON.stringify(i)+')');
 check(data.src===x.asset&&data.name===x.name&&fs.existsSync(path.join(__dirname,data.src)),x.id+' exact art and asset');}
check(e("weaponArtFor({cat:'weapon',family:'Sword',grade:4,identityPending:true})")===null,'legacy unresolved fallback');
check(e("weaponArtFor({cat:'weapon',family:'Sword',grade:5,identity:'Beast'})")===null,'future grade fallback');
check(e("weaponArtFor({cat:'armor',family:'Sword',grade:1,identity:'Smash'})")===null,'nonweapon fallback');
for(const f of ['Sword','Hammer','Bracelet']){
 e(`s=fresh('${f}');s.chosen=true;s.running=false;s.selected=0;render()`);
 check(c.html().includes('assets/weapons/'+f.toLowerCase()+'/base/g00.webp'),f+' common sprite in rendered equipment');
 for(const id of ['smash','beast','exorcism'])check(c.html().includes('assets/weapons/'+f.toLowerCase()+'/'+id+'/g01.webp'),f+' '+id+' preview HTML');
 e("s.items[0].grade=3;s.items[0].identity='Beast';s.items[0].name='Custom preserved';render()");
 check(c.html().includes('Custom preserved')&&c.html().includes('assets/weapons/'+f.toLowerCase()+'/beast/g04.webp'),f+' preserved custom name and next-grade preview');
}
console.log('TOTAL',n,'weapon art assertions passed');
