'use strict';
// Browser adapter: Web Crypto hashes a captured original export; shared core
// executes synchronously afterward and verifies that storage hasn't changed.
const {describeLegacySave}=require('./legacy-core.cjs');
const {OLD_KEY,ALPHA_KEY,createMigrationApi}=require('./migration-core.cjs');
const progression=require('./progression.cjs');
const topology=require('./world.cjs');
async function inspectorFor(raw){
 if(typeof raw!=='string')throw new TypeError('Legacy save text required');
 if(!globalThis.crypto?.subtle)throw new Error('Web Crypto is unavailable; use a secure context');
 const bytes=new TextEncoder().encode(raw);
 const hash=Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
 const result=describeLegacySave(raw,hash,bytes.byteLength);
 return input=>{
  if(input!==raw)throw new Error('Legacy source changed during inspection; preserve both saves');
  return result;
 };
}
async function inspectLegacySave(raw){return (await inspectorFor(raw))(raw)}
async function createCandidate(raw){return createMigrationApi(await inspectorFor(raw)).createCandidate(raw)}
async function decodeCandidate(text){
 if(typeof text!=='string')throw new TypeError('Alpha save text required');
 let c;try{c=JSON.parse(text)}catch{throw new TypeError('Malformed alpha save')}
 return createMigrationApi(await inspectorFor(c?.source?.originalExport)).decodeCandidate(text)
}
async function loadCandidate(storage){
 const text=storage.getItem(ALPHA_KEY);
 return text===null?null:decodeCandidate(text);
}
// Use an origin-scoped exclusive Web Lock for all alpha writers. A browser
// without Web Locks may inspect/export, but cannot write alpha checkpoints.
async function withWriteLock(callback){
 const locks=globalThis.navigator?.locks;
 if(!locks||typeof locks.request!=='function')throw new Error('Web Locks unavailable; alpha writes disabled');
 return locks.request(ALPHA_KEY,{mode:'exclusive'},callback);
}
async function migrateFromStorage(storage){
 return withWriteLock(async()=>{
  const raw=storage.getItem(OLD_KEY);
  if(raw===null)throw new Error('No legacy save found');
  const api=createMigrationApi(await inspectorFor(raw));
  return api.migrateFromStorage(storage)
 })
}
async function commitAction(storage,expectedRevision,action,availableThrough){
 return withWriteLock(async()=>{
  const raw=storage.getItem(OLD_KEY);
  if(raw===null)throw new Error('No legacy save found');
  const api=createMigrationApi(await inspectorFor(raw));
  return api.commitAction(storage,expectedRevision,action,availableThrough)
 })
}
async function exportOriginal(candidate){
 const api=createMigrationApi(await inspectorFor(candidate?.source?.originalExport));
 return api.exportOriginal(candidate)
}
module.exports={OLD_KEY,ALPHA_KEY,inspectLegacySave,createCandidate,decodeCandidate,loadCandidate,
 migrateFromStorage,commitAction,exportOriginal,progression,topology};
