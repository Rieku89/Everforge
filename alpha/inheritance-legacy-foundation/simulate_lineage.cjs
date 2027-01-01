'use strict';
// Reproducible example, no player data and no live game writes.
const fs=require('node:fs'),path=require('node:path'),S=require('./sandbox.cjs'),P=require('./fixture-policy.json'),R=require('../equipment-foundation/registry.cjs');
const w=(id,g,f,grade,stats)=>({fixture:true,id:'fixture-'+id,cat:'weapon',generation:g,family:f,grade,identity:grade?R.variants(f)[0].label:null,level:0,locked:false,stats,natural:{},abilities:{},masteryRank:0,refinement:{},inheritance:null,legacy:null});
const base=S.start([w('I',1,'Sword',4,{Attack:100,Beast:80}),w('II',2,'Hammer',0,{Attack:40,Smash:20}),w('III',3,'Lance',0,{Attack:60,Beast:10}),w('IV',4,'Bow',0,{Attack:50})],P);
let s=base,events=[],rows=[];
function apply(kind,receipt,other={}){
 const e={kind,receipt,expectedHash:S.digest(s),...other};s=S.commit(s,e,P);events.push(e)
}
for(const [a,b,k] of [['I','II','donor-signature'],['II','III','carry-ancestor'],['III','IV','carry-ancestor']]){
 const donorId='fixture-'+a,recipientId='fixture-'+b,q=S.preview(s,donorId,recipientId,k,P);
 apply('inherit','inherit-'+a+'-'+b,{donorId,recipientId,choice:k,previewHash:S.digest(q)});
 rows.push({from:a,to:b,ordinary:q.ordinary,ancestral:q.ancestral,combined:q.total,awakeAtCommon:q.recipientReserve.awakened,dormantAtCommon:q.recipientReserve.dormant,legacy:q.selectedLegacy});
}
const curve=[];
for(let grade=0;grade<=8;grade++){
 const before=S.inspection(s,'fixture-IV',P);curve.push({rarity:grade,level:0,awake:before.stats.awakened,dormant:before.stats.dormant,potency:before.legacy.activePotencyUnits});
 apply('level-fixture','lvl-'+grade,{weaponId:'fixture-IV',level:P.levelCaps[grade]});
 const after=S.inspection(s,'fixture-IV',P);curve.push({rarity:grade,level:P.levelCaps[grade],awake:after.stats.awakened,dormant:after.stats.dormant,potency:after.legacy.activePotencyUnits});
 if(grade<8)apply('rarity-fixture','grade-'+grade,{weaponId:'fixture-IV',grade:grade+1,...(grade===0?{identity:R.variants('Bow')[1].label}:{})});
}
const out={status:'synthetic-fixture-only',transfers:rows,awakeningCurve:curve,final:S.inspection(s,'fixture-IV',P),receipts:s.receipts};
if(S.digest(S.replay(base,events,P))!==S.digest(s))throw Error('Fixture replay mismatch');
const target=path.join(__dirname,'LINEAGE_FIXTURE_RESULTS.json'),data=JSON.stringify(out,null,2)+'\n';
if(process.argv.includes('--check')){if(fs.readFileSync(target,'utf8')!==data)throw Error('Stale fixture result')}else fs.writeFileSync(target,data);
console.log('PASS three-generation fixture chain, '+curve.length+' awakening endpoints, event replay; no live effects');
