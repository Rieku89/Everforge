'use strict';
const assert=require('node:assert/strict'),{load}=require('./sim-harness.cjs');
const curr=load('index.html'),old=load('../acquisition-collection-playtest/index.html'),ev=curr.ev;
const fams=ev('Object.keys(forms)');
const world=JSON.parse(ev("JSON.stringify(Array.from({length:1000},(_,j)=>{const f=j+1;return [f,counts[j],...pools[j].reduce((a,k)=>[a[0]+regularHP(f,mobs[k])/pools[j].length,a[1]+regularATK(f,mobs[k])/pools[j].length,a[2]+regularXP(f,mobs[k])/pools[j].length,a[3]+regularGold(f,mobs[k])/pools[j].length],[0,0,0,0]),bosses[f]?.slice(1,5)]}))"));
for(const [f,count,hp,atk,xp,gold,boss] of world){assert(Number.isInteger(count)&&count>0&&count<=64);assert([hp,atk,xp,gold].every(n=>Number.isFinite(n)&&n>0));if(f%10===0)assert(boss?.every(n=>n>0));else assert(!boss)}
assert.equal(world[999][1],64);assert(world[999][2]<old.ev("pools[999].reduce((a,k)=>a+regularHP(1000,mobs[k])/pools[999].length,0)"));assert.equal(ev('MAX_FLOOR'),1000);
assert.equal(ev("JSON.stringify(Tier.policy)"),old.ev("JSON.stringify(Tier.policy)"));
assert.equal(ev("JSON.stringify(RarityTrial.config)"),old.ev("JSON.stringify(RarityTrial.config)"));
console.log('PASS all 1000 floors, intact 100 milestones, positive finite encounter/reward values; unchanged Tier II policy, rarity caps, inheritance and level rules');
old.ev("choose('Sword');s.gold=123456;s.cores=20;s.items[0].level=5;s.items[0].stats.Attack=12;s.items[0].sp=12;s.powders=11;s.materials.Ore=32;s.running=true;spawn();save()");
const oldRaw=old.raw(),late=load('index.html',oldRaw);
assert.deepEqual(JSON.parse(late.ev('JSON.stringify(s)')),JSON.parse(oldRaw));
late.ev('s.running=false;save()');const initial=JSON.parse(late.raw());
late.ev('buy("Core",1)');assert.equal(late.ev('s.gold'),initial.gold-450);assert.equal(late.ev('s.cores'),21);
late.ev('buyPowder(1)');assert.equal(late.ev('s.gold'),initial.gold-450-1200);assert.equal(late.ev('s.powders'),12);
late.ev("setTab('merchant');changeShopSection('Materials');shopItem='Core';render()");assert.match(late.markup(),/450g each/);
late.ev("changeShopSection('Training & ability coins');shopItem='Powder';render()");assert.match(late.markup(),/1,200g each|1200g each/);
console.log('PASS 30018 existing save loaded exactly, in-progress encounter and powder stock retained; merchant gold costs and labels match');
for(const f of fams){const c=load('index.html'),e=c.ev;e("choose("+JSON.stringify(f)+");s.gold=1e8;s.cores=1000;s.pilotWorld.clearedThrough={'r01-b01':60};s.pilotWorld.position={floor:61,mode:'push'};syncPosition();save()");
 for(let g=0;g<8;g++){
   e("{let i=s.items[0];i.level="+[5,8,15,20,30,35,40,45][g]+";i.stats.Attack=cap(i);for(const k of ['Smash','Beast','Exorcism'])i.stats[k]=cap(i);s.selected=0;save()}");
   const r=JSON.parse(e('JSON.stringify(evolutionPrice(s.items[0]))')),gold=e('s.gold'),cores=e('s.cores');e("s.gold="+(r.gold-1)+";save()");
   if(g<4)e('evolve(1)');else assert.equal(e('advanceRarityTrial()'),false);assert.equal(e('s.items[0].grade'),g);
   e('s.gold='+gold+';save()');if(g<4)e('evolve(1)');else assert.equal(e('advanceRarityTrial()'),true);
   assert.equal(e('s.items[0].grade'),g+1);assert.equal(e('s.gold'),gold-r.gold);assert.equal(e('s.cores'),cores-r.cores);
 }
 assert.equal(e("Collection.count(s.gearCollection,'t1-weapon')"),9);
 assert.equal(e('storageBlocked'),false);
}
console.log('PASS all six weapon families, 48 actual evolution transactions, insufficient-gold rejection, new cost deductions and discoveries');
ev("choose('Sword');s.gold=1e6;s.pilotWorld.clearedThrough={'r01-b01':60};s.pilotWorld.position={floor:61,mode:'push'};syncPosition();save();buyCatalogArmor('EF-ARM-M-T1-02-TORSO');equipCatalogArmor(s.selected);buyCatalogArmor('EF-ARM-M-T1-02-LEGS');equipCatalogArmor(s.selected)");
const base=ev("setBonus('defense')");assert.equal(base,2);
ev("for(const j of s.equipped){const i=s.items[j];if(i.cat==='armor'){i.grade=4;i.identity='Medium';i.traits={2:0,3:0,4:0}}}");
assert.equal(ev("setBonus('defense')"),6);
const damp=ev("ringBonus({cat:'accessory',grade:0,level:0,stats:{Gold:260},name:'test'},'Gold')");assert(damp>60&&damp<260);
console.log('PASS flat set scaling and accessory diminishing returns preserve identity and raw attributes');
const matrix=ev(`JSON.stringify(Object.keys(forms).map(f=>{
 const label=identities(item(names[f],'weapon',f))[1],t1={...item(names[f],'weapon',f),grade:8,rarityTrial:true,identity:label,level:50,natural:{},traits:{2:0,3:1,4:0},stats:{Attack:1200}};
 const req=isHybrid(t1)?Trial.requirements(f,label,1200):{[label]:1200};Object.assign(t1.stats,req);
 const out=[],root=Tier.roots.find(r=>r.family===f),enemy=[...pools[899].map(j=>({name:mobs[j][0],max:regularHP(900,mobs[j]),hp:regularHP(900,mobs[j]),atk:regularATK(900,mobs[j]),boss:false})),{name:bosses[1000][0],max:bosses[1000][1],hp:bosses[1000][1],atk:bosses[1000][2],boss:true}];
 const mean=w=>enemy.reduce((a,e)=>a+expectedDPS(w,e),0)/enemy.length;
 const ref=mean(t1);
 for(let g=0;g<=4;g++){const i={...item(root.name,'weapon',f),generation:2,grade:g,level:Tier.policy.grades[g][0],tierRoot:root.id,stats:{Attack:Tier.policy.grades[g][1]},natural:{},traits:g>=2?{2:0,...(g>=3?{3:1}:{}),...(g>=4?{4:0}:{})}:{},...(g?{identity:label}:{})};
 if(g)Object.assign(i.stats,isHybrid(i)?Trial.requirements(f,label,Tier.policy.grades[g][1]):{[label]:Tier.policy.grades[g][1]});const plain=mean(i);Tier.inherit(i,t1);out.push([Math.round(plain/ref*100),Math.round(mean(i)/ref*100)])}
 return {family:f,deity:Math.round(ref),tiers:out}
}))`);
console.log('CROSSOVER '+matrix);
const rows=JSON.parse(matrix);
for(const x of rows){assert(x.tiers[0][1]<65,x.family);assert(x.tiers[1][1]<90,x.family);assert(x.tiers[4][1]>100,x.family)}
console.log('PASS equal-family controlled crossover: inherited Common/Uncommon remain below Tier I Deity; inherited Unique exceeds it. No Realm II floor claims.');
