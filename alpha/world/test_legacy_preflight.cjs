'use strict';
const assert=require('node:assert/strict');
const {inspectLegacySave}=require('./legacy-preflight.cjs');
const {createHash}=require('node:crypto');
function fixture(overrides={}){
 return {version:2,expansion:1,masterySchema:1,efficiency:{schema:1,floors:{20:{kills:100}}},prestige:{schema:1,lifetime:0,startFloor:1,relics:0,artifacts:{}},floor:1,cleared:0,mode:'push',items:[{name:'Rusty Sword',stats:{Attack:5},futureProperty:{preserve:true}}],equipped:[0],materials:{Ore:10},...overrides};
}
function inspect(s){
 const raw=JSON.stringify(s,null,2)+'\n',result=inspectLegacySave(raw);
 assert.equal(result.originalExport,raw);
 assert.deepEqual(JSON.parse(result.originalExport),s);
 assert.equal(result.originalHash,createHash('sha256').update(raw).digest('hex'));
 assert.equal(result.originalBytes,Buffer.byteLength(raw));assert.equal(result.status,'migration-policy-required');
 assert.deepEqual(result,inspectLegacySave(raw));return result;
}
assert.equal(inspect(fixture()).legacy.location.biome,'Verdant Hollow');
assert.equal(inspect(fixture({floor:21,cleared:20,prestige:{schema:1,lifetime:20,startFloor:1}})).legacy.location.biome,'Ironroot Mines');
const capped=inspect(fixture({floor:200,cleared:200,mode:'farm',prestige:{schema:1,lifetime:200,startFloor:1}}));
assert.equal(capped.legacy.location.biome,'Shattered Expanse');assert.equal(capped.plannedSameNumber.biome,'Verdant Hollow');
const post=inspect(fixture({floor:100,cleared:99,prestige:{schema:1,lifetime:200,startFloor:100,count:1,relics:400000,artifacts:{blade:5}}}));
assert.equal(post.legacy.lifetime,200);assert.equal(post.legacy.startFloor,100);
assert.equal(inspect(fixture({floor:10,cleared:100,mode:'farm',prestige:{schema:1,lifetime:150,startFloor:1}})).legacy.floor,10);
for(const bad of [null,[],{},fixture({version:1}),fixture({floor:201}),fixture({cleared:-1}),fixture({mode:'unknown'}),fixture({prestige:{schema:1,lifetime:201,startFloor:1}})])assert.throws(()=>inspectLegacySave(JSON.stringify(bad)),RangeError);
assert.throws(()=>inspectLegacySave('{bad'),TypeError);
console.log('PASS: early, mid, cap, post-prestige and prior-floor farm save preflight; byte preservation, hash, deterministic read-only results, unsupported/invalid input rejected.');
