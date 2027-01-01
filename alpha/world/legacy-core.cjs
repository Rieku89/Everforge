'use strict';
// Shared browser/Node validation. No storage or crypto dependency.
const {getLegacyFloor,getFloor}=require('./world.cjs');
const bounded=(v,lo,hi)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;
function describeLegacySave(raw,originalHash,originalBytes) {
 if(typeof raw!=='string')throw new TypeError('Expected the original save JSON text');
 let save;try{save=JSON.parse(raw)}catch{throw new TypeError('Invalid save JSON')}
 if(!save||Array.isArray(save)||typeof save!=='object'||save.version!==2||
    save.expansion!==1||save.masterySchema!==1||save.efficiency?.schema!==1||save.prestige?.schema!==1)
   throw new RangeError('Unrecognized legacy save schema; use historical migration separately');
 if(!bounded(save.floor,1,200)||!bounded(save.cleared,0,200)||
    !bounded(save.prestige.lifetime,save.cleared,200)||
    !bounded(save.prestige.startFloor,1,Math.min(save.cleared+1,200))||
    !['push','farm'].includes(save.mode)||!Array.isArray(save.items)||!Array.isArray(save.equipped))
   throw new RangeError('Legacy progress outside supported bounds; preserve original export');
 return Object.freeze({
  status:'migration-policy-required', originalHash, originalBytes,
  legacy:Object.freeze({floor:save.floor,cleared:save.cleared,lifetime:save.prestige.lifetime,
    startFloor:save.prestige.startFloor,mode:save.mode,location:getLegacyFloor(save.floor),
    itemCount:save.items.length}),
  // Demonstrates why identical floor integers cannot be used as a migration.
  plannedSameNumber:getFloor(save.floor),
  // Original text, including all unknown fields, is preserved exactly.
  originalExport:raw
 });
}
module.exports={describeLegacySave};
