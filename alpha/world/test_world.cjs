'use strict';
const assert=require('node:assert/strict');
const {WORLD,biomes,getFloor,getMilestone,getLegacyFloor}=require('./world.cjs');
assert.equal(biomes.length,20);
const ids=new Set(), regions=new Set();
for(let i=0;i<biomes.length;i++){
 const b=biomes[i];
 assert.equal(b.first,i*200+1); assert.equal(b.last,(i+1)*200);
 assert.equal(b.realm,Math.floor(i/5)+1); assert.equal(b.biome,i%5+1);
 assert(!ids.has(b.id));ids.add(b.id);
 assert.equal(b.regions.length,2); assert.equal(b.regions[0].id,'outer'); assert.equal(b.regions[1].id,'inner');
 assert.equal(b.regions[0].first,b.first);assert.equal(b.regions[0].last,b.first+99);
 assert.equal(b.regions[1].first,b.first+100);assert.equal(b.regions[1].last,b.last);
}
const counts={regular:0,miniboss:0,elite:0,'major-boss':0,'biome-guardian':0,'realm-guardian':0};
for(let f=1;f<=WORLD.maxFloor;f++){
 const x=getFloor(f);assert.equal(x.floor,f);assert(x.realmFloor>=1&&x.realmFloor<=1000);
 assert(x.biomeFloor>=1&&x.biomeFloor<=200);assert(x.regionFloor>=1&&x.regionFloor<=100);
 assert.equal(x.realm,Math.floor((f-1)/1000)+1);
 assert.equal(x.region,(f-1)%200<100?'outer':'inner');
 assert.equal(x.milestone,f%1000===0?'realm-guardian':f%200===0?'biome-guardian':f%100===0?'major-boss':f%50===0?'elite':f%10===0?'miniboss':'regular');
 assert.equal(getMilestone(f),x.milestone);counts[x.milestone]++;regions.add(x.regionId);
}
assert.equal(regions.size,40);
assert.deepEqual(counts,{regular:3600,miniboss:320,elite:40,'major-boss':20,'biome-guardian':16,'realm-guardian':4});
for(const f of [0,-1,4001,1.5,NaN,Infinity,'1',null,undefined]) {
 assert.throws(()=>getFloor(f),RangeError);assert.throws(()=>getMilestone(f),RangeError);
}
assert.equal(getFloor(1000).milestone,'realm-guardian');assert.equal(getFloor(1001).realm,2);
assert.equal(getFloor(4000).milestone,'realm-guardian');assert.equal(getFloor(101).region,'inner');
for(let f=1;f<=200;f++){let x=getLegacyFloor(f);assert.equal(x.floor,f);assert.equal(x.biomeIndex,Math.floor((f-1)/20)+1);}
assert.equal(getLegacyFloor(200).biome,'Shattered Expanse');
assert.equal(getFloor(200).biome,'Verdant Hollow');
assert.throws(()=>getLegacyFloor(201),RangeError);
assert(Object.isFrozen(biomes)&&Object.isFrozen(biomes[0].regions[0]));
console.log('PASS: 4,000 planned floors, 20 biome ranges, 40 regions, all milestone counts, all 200 legacy floor coordinates, invalid inputs and immutability.');
console.log(JSON.stringify(counts));
