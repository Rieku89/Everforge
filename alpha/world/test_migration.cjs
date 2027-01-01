'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const M=require('./migration.cjs'),P=require('./progression.cjs');
let tests=0;
function test(name,f){f();tests++;console.log('PASS '+name)}
const real=fs.readFileSync(path.join(__dirname,'fixtures','v0.4.3-synthetic.json'),'utf8');
const original=JSON.parse(real);
function fixtures(){
 const base=original;return [
  {...base,floor:1,cleared:0,mode:'push',prestige:{...base.prestige,lifetime:0,startFloor:1}},
  {...base,floor:21,cleared:20,mode:'push',prestige:{...base.prestige,lifetime:20,startFloor:1}},
  {...base,floor:200,cleared:200,mode:'farm',prestige:{...base.prestige,lifetime:200,startFloor:1}},
  {...base,floor:100,cleared:99,mode:'push',prestige:{...base.prestige,lifetime:200,startFloor:100,count:1}},
  {...base,floor:10,cleared:100,mode:'farm',prestige:{...base.prestige,lifetime:150,startFloor:1}}
 ];
}
class Store{
 constructor(raw){this.data=new Map([[M.OLD_KEY,raw],['everforge01-v0.4.2-backup','backup'],['other','untouched']]);this.writes=[];this.fail=false}
 getItem(k){return this.data.has(k)?this.data.get(k):null}
 setItem(k,v){if(this.fail)throw new Error('QuotaExceededError');this.data.set(k,v);this.writes.push(k)}
}
test('real regression-generated v0.4.3 synthetic export preserves every field and exact original bytes',()=>{
 const c=M.createCandidate(real);assert.deepEqual(c.account,original);assert.equal(M.exportOriginal(c),real);
 assert.deepEqual(M.decodeCandidate(M.encodeCandidate(c)),c);
 assert.equal(c.world.route,'legacy');assert.deepEqual(c.world.clearedThrough,{});
 assert.equal(c.world.legacyLifetime,original.prestige.lifetime);
});
test('early, mid, cap, farming and post-prestige snapshots preserve all progression, inventory and unknown data',()=>{
 for(const f of fixtures()){
  f.unknown={items:[{name:'future item',stat:123}],metadata:null};
  const raw=JSON.stringify(f,null,2)+'\n';const c=M.createCandidate(raw);
  assert.equal(M.exportOriginal(c),raw);assert.deepEqual(c.account,f);
  assert.deepEqual(M.createCandidate(raw),c);assert.equal(c.world.legacyLifetime,f.prestige.lifetime);
  assert.deepEqual(M.decodeCandidate(M.encodeCandidate(c)).account,f);
 }
});
test('migration writes only separate alpha key; second migration idempotent; all existing backups unchanged',()=>{
 const s=new Store(real),c=M.migrateFromStorage(s);
 assert.deepEqual(s.writes,[M.ALPHA_KEY]);assert.equal(s.getItem(M.OLD_KEY),real);
 assert.equal(s.getItem('everforge01-v0.4.2-backup'),'backup');assert.equal(s.getItem('other'),'untouched');
 assert.deepEqual(M.migrateFromStorage(s),c);assert.deepEqual(s.writes,[M.ALPHA_KEY]);
});
test('missing and malformed old save fail closed with zero writes',()=>{
 for(const raw of [null,'{bad','{}']){
  const s=new Store(raw);assert.throws(()=>M.migrateFromStorage(s));assert.deepEqual(s.writes,[]);
  assert.equal(s.getItem(M.ALPHA_KEY),null);
 }
});
test('quota failure during migration preserves original and no partially written candidate',()=>{
 const s=new Store(real);s.fail=true;assert.throws(()=>M.migrateFromStorage(s),/QuotaExceededError/);
 assert.equal(s.getItem(M.OLD_KEY),real);assert.equal(s.getItem(M.ALPHA_KEY),null);
 s.fail=false;assert.equal(M.migrateFromStorage(s).revision,0);
});
test('persisted travel, first clear and return to legacy, no changes to account or original backup',()=>{
 const s=new Store(real);let c=M.migrateFromStorage(s);
 let r=M.commitAction(s,c.revision,{type:'enter-biome',biomeId:'r01-b01'},200);c=r.candidate;assert.equal(c.revision,1);
 r=M.commitAction(s,c.revision,{type:'combat-clear',event:{floor:1,milestone:'regular'}},200);c=r.candidate;
 assert.equal(r.firstClear.id,'expanded-floor-0001');assert.equal(c.revision,2);
 assert.deepEqual(M.loadCandidate(s),c);assert.deepEqual(c.account,original);
 const replay=M.commitAction(s,c.revision,{type:'combat-clear',event:{floor:1,milestone:'regular'}},200);
 assert.equal(replay.firstClear,null);assert.equal(replay.changed,false);assert.equal(s.writes.length,3);
 r=M.commitAction(s,c.revision,{type:'return-legacy'},200);c=r.candidate;
 assert.equal(c.world.route,'legacy');assert.equal(c.world.clearedThrough['r01-b01'],1);assert.deepEqual(c.account,original);
 assert.equal(M.exportOriginal(c),real);assert.equal(s.getItem(M.OLD_KEY),real);
 assert.deepEqual(M.migrateFromStorage(s),c);assert.equal(c.account.floor,original.floor);
});
test('failed clear persistence does not return first-clear event or advance revision, retry records once',()=>{
 const s=new Store(real);let c=M.migrateFromStorage(s);
 c=M.commitAction(s,0,{type:'enter-biome',biomeId:'r01-b01'},200).candidate;
 const before=s.getItem(M.ALPHA_KEY);s.fail=true;
 assert.throws(()=>M.commitAction(s,c.revision,{type:'combat-clear',event:{floor:1,milestone:'regular'}},200),/QuotaExceededError/);
 assert.equal(s.getItem(M.ALPHA_KEY),before);assert.equal(s.getItem(M.OLD_KEY),real);
 s.fail=false;const r=M.commitAction(s,c.revision,{type:'combat-clear',event:{floor:1,milestone:'regular'}},200);
 assert.equal(r.firstClear.id,'expanded-floor-0001');assert.equal(r.candidate.revision,c.revision+1);
 assert.throws(()=>M.commitAction(s,c.revision,{type:'return-legacy'},200),/Stale/);
});
test('changed legacy save, corrupt alpha save and unsupported schema never overwritten',()=>{
 const s=new Store(real);M.migrateFromStorage(s);const before=s.getItem(M.ALPHA_KEY);
 s.data.set(M.OLD_KEY,JSON.stringify({...original,gold:original.gold+1}));
 assert.throws(()=>M.migrateFromStorage(s),/changed/);
 assert.throws(()=>M.commitAction(s,0,{type:'enter-biome',biomeId:'r01-b01'},200),/changed/);
 assert.equal(s.getItem(M.ALPHA_KEY),before);
 s.data.set(M.OLD_KEY,real);s.data.set(M.ALPHA_KEY,'bad json');
 assert.throws(()=>M.migrateFromStorage(s));assert.equal(s.getItem(M.ALPHA_KEY),'bad json');
 const c=M.createCandidate(real);
 for(const bad of [{...c,schema:99},{...c,revision:-1},{...c,source:{...c.source,hash:'bad'}},
 {...c,account:{...c.account,gold:0}},{...c,world:{...c.world,legacyLifetime:200}}])
 assert.throws(()=>M.validateCandidate(bad));
});
test('invalid action or unavailable content causes no persisted changes',()=>{
 const s=new Store(real);const c=M.migrateFromStorage(s);const before=s.getItem(M.ALPHA_KEY);
 assert.throws(()=>M.commitAction(s,c.revision,{type:'not-real'},200));
 assert.throws(()=>M.commitAction(s,c.revision,{type:'enter-biome',biomeId:'r02-b01'},200));
 assert.throws(()=>M.commitAction(s,c.revision,{type:'combat-clear',event:{floor:1,milestone:'regular'}},200));
 assert.equal(s.getItem(M.ALPHA_KEY),before);
});
console.log('TOTAL '+tests+' migration suites passed');
