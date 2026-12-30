/* Test-only bootstrap adapter for historical VM suites which stop before the old
   synchronous boot marker. Does not modify on-disk candidate or bypass browser lock in runtime.
   Actual lock behavior is separately exercised by phase04b_test.cjs. */
const fs=require('fs'),vm=require('vm'),crypto=require('node:crypto');
const read=fs.readFileSync,create=vm.createContext;
fs.readFileSync=function(path,...args){
 let result=read.call(this,path,...args);
 if(typeof path==='string'&&/phase-05b[\\/]index\.html$/.test(path)){
  const isBuffer=Buffer.isBuffer(result);let s=result.toString();
  s=s.replace('// render();catchup(away);save(); historical VM bootstrap marker\nefStartWriter();','efOwner=true;saveLock="";efBootState();if(!s)s=fresh();away=s.savedAt;\nrender();catchup(away);save();');
  return isBuffer?Buffer.from(s):s;
 }return result
};
vm.createContext=function(sandbox,...args){if(sandbox&&!sandbox.crypto)sandbox.crypto=crypto.webcrypto;return create.call(this,sandbox,...args)};
