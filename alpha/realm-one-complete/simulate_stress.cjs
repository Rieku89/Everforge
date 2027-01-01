'use strict';
const assert=require('node:assert/strict'),{context,seed,stage,extreme}=require('./harness.cjs');
// Synthetic high-power fixture only, not a model of naturally attainable progression.
const c=context();seed(c);stage(c,1);extreme(c);c.ev('s.running=true;save()');
const result=JSON.parse(c.ev(`(()=>{let ticks=0;while(ticks<2000000&&s.running&&expandedTotal()<1000){tick(.2);ticks++}return JSON.stringify({ticks,simulatedMinutes:ticks/300,cleared:expandedTotal(),floor:s.floor,mode:s.mode,running:s.running,cores:s.cores,blocked:storageBlocked,defeats:s.efficiency.push.defeats})})()`));
console.log('Synthetic high-power, actual combat ticks: '+JSON.stringify(result));
assert.equal(result.cleared,1000);assert.equal(result.floor,1000);assert.equal(result.mode,'farm');assert.equal(result.running,false);assert.equal(result.cores,100);assert.equal(result.blocked,false);
console.log('PASS all 1000 floors and 100 first-clear rewards through actual combat ticks; not a balance simulation');
