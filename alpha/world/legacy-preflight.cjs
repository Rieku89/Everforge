'use strict';
// Node wrapper: preserve the existing synchronous inspection API.
const {createHash}=require('node:crypto');
const {describeLegacySave}=require('./legacy-core.cjs');
function inspectLegacySave(raw){
 if(typeof raw!=='string')throw new TypeError('Expected the original save JSON text');
 return describeLegacySave(raw,createHash('sha256').update(raw,'utf8').digest('hex'),Buffer.byteLength(raw,'utf8'));
}
module.exports={inspectLegacySave};
