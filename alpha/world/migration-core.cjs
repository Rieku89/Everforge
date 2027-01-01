'use strict';
// Separate, non-live alpha checkpoint. One setItem writes the complete envelope.
// Never writes, removes, or migrates everforge01 in place.
const P=require('./progression.cjs');
const OLD_KEY='everforge01',ALPHA_KEY='everforge01-alpha-world-v1';
function createMigrationApi(inspectLegacySave){
 if(typeof inspectLegacySave!=='function')throw new TypeError('Legacy inspector required');
function createCandidate(raw){
 const p=inspectLegacySave(raw);
 return {schema:1,revision:0,source:{version:'0.4.3',hash:p.originalHash,
   bytes:p.originalBytes,originalExport:p.originalExport},
   account:JSON.parse(raw),world:P.createWorld(p.legacy.lifetime)};
}
function validateCandidate(c){
 if(!c||typeof c!=='object'||c.schema!==1||!Number.isSafeInteger(c.revision)||c.revision<0||
    !c.source||c.source.version!=='0.4.3')throw new RangeError('Unrecognized alpha save');
 const p=inspectLegacySave(c.source.originalExport);
 if(c.source.hash!==p.originalHash||c.source.bytes!==p.originalBytes)
   throw new RangeError('Original legacy backup does not match its digest');
 // Account is read-only in this foundation. A2 must explicitly evolve its schema
 // before allowing account mutations/rewards. Unknown source fields remain intact.
 if(JSON.stringify(c.account)!==JSON.stringify(JSON.parse(c.source.originalExport)))
   throw new RangeError('Account snapshot changed in read-only alpha foundation');
 P.assertWorld(c.world);
 if(c.world.legacyLifetime!==p.legacy.lifetime)
   throw new RangeError('Legacy permits do not match historical progress');
 return c;
}
function decodeCandidate(text){
 if(typeof text!=='string')throw new TypeError('Alpha save text required');
 let c;try{c=JSON.parse(text)}catch{throw new TypeError('Malformed alpha save')}
 return validateCandidate(c)
}
function encodeCandidate(c){return JSON.stringify(validateCandidate(c))}
function exportOriginal(c){return validateCandidate(c).source.originalExport}
function loadCandidate(storage){
 const text=storage.getItem(ALPHA_KEY);
 return text===null?null:decodeCandidate(text)
}
function checkProductionSource(storage,c){
 if(storage.getItem(OLD_KEY)!==c.source.originalExport)
   throw new Error('Legacy save changed or missing; preserve both saves and reconcile explicitly')
}
function migrateFromStorage(storage){
 const raw=storage.getItem(OLD_KEY);
 if(raw===null)throw new Error('No legacy save found');
 const existing=loadCandidate(storage);
 if(existing){checkProductionSource(storage,existing);return existing}
 const candidate=createCandidate(raw);
 // Best-effort check immediately before the single-key write. Multi-tab CAS is
 // not provided by localStorage; do not use this prototype in a running live tab.
 checkProductionSource(storage,candidate);
 if(storage.getItem(ALPHA_KEY)!==null)throw new Error('Alpha save appeared during migration');
 storage.setItem(ALPHA_KEY,encodeCandidate(candidate));
 return candidate;
}
function applyAction(c,action,availableThrough){
 validateCandidate(c);
 if(!action||typeof action!=='object')throw new TypeError('Action required');
 let world,firstClear=null;
 switch(action.type){
  case 'enter-biome':world=P.enterBiome(c.world,action.biomeId,availableThrough);break;
  case 'travel':world=P.travel(c.world,action.floor,action.mode,availableThrough);break;
  case 'return-legacy':world=P.returnLegacy(c.world);break;
  case 'combat-clear':{
   const r=P.clearFloor(c.world,action.event,availableThrough);
   if(r.alreadyCleared)return {candidate:c,firstClear:null,changed:false};
   world=r.state;firstClear=r.firstClear;break;
  }
  default:throw new RangeError('Unknown alpha action');
 }
 if(JSON.stringify(world)===JSON.stringify(c.world))return {candidate:c,firstClear:null,changed:false};
 if(c.revision===Number.MAX_SAFE_INTEGER)throw new RangeError('Revision exhausted');
 const candidate={...c,revision:c.revision+1,world};
 return {candidate:validateCandidate(candidate),firstClear,changed:true};
}
function commitAction(storage,expectedRevision,action,availableThrough){
 const c=loadCandidate(storage);
 if(!c)throw new Error('Create alpha checkpoint first');
 if(c.revision!==expectedRevision)throw new Error('Stale alpha checkpoint revision');
 checkProductionSource(storage,c);
 const r=applyAction(c,action,availableThrough);
 if(!r.changed)return r;
 // A failed setItem throws; success/first-clear is never returned before persistence.
 checkProductionSource(storage,c);
 const current=loadCandidate(storage);
 if(!current||encodeCandidate(current)!==encodeCandidate(c))throw new Error('Alpha checkpoint changed');
 storage.setItem(ALPHA_KEY,encodeCandidate(r.candidate));
 return r;
}
return {OLD_KEY,ALPHA_KEY,createCandidate,validateCandidate,decodeCandidate,encodeCandidate,exportOriginal,
 loadCandidate,migrateFromStorage,applyAction,commitAction};
}
module.exports={OLD_KEY,ALPHA_KEY,createMigrationApi};
