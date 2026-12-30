/* Candidate-only transaction tests; no player data. */
const fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(process.argv[2],'utf8').split('<script>')[1].split('</script>')[0];
let persisted=new Map(), failSave=false, alerts=0;
const c=vm.createContext({console,Date,Blob,URL,localStorage:{
 getItem:k=>persisted.get(k)||null,setItem(k,v){if(failSave&&k==='everforge01')throw Error('injected quota failure');persisted.set(k,v)}
},confirm:()=>true,alert(){alerts++},setInterval(){},setTimeout(){},window:{addEventListener(){}},document:{hidden:false,addEventListener(){}}});
const ev=x=>vm.runInContext(x,c);ev(src.slice(0,src.lastIndexOf('render();catchup(away);save();')));ev('render=()=>{}');
let pass=0,fail=0;
function check(name,ok){if(ok){pass++;console.log('PASS '+name)}else{fail++;console.log('FAIL '+name)}}
function test(name,setup,operation,success) {
 failSave=false;ev('s=fresh("Sword");s.chosen=true;'+setup+';save()');
 const before=ev('JSON.stringify(s)'),disk=persisted.get('everforge01'),oldAlerts=alerts;
 failSave=true;check(name+' returns failure on storage error',ev(operation)===false);
 check(name+' rolls back the complete serialized state',ev('JSON.stringify(s)')===before);
 check(name+' keeps last persisted save intact',persisted.get('everforge01')===disk);
 check(name+' displays a cancellation alert',alerts===oldAlerts+1 && ev('notice.includes("cancelled")'));
 failSave=false;check(name+' successfully retries',ev(operation)===true);
 check(name+' applies original amounts exactly once',ev(success));
 check(name+' saves resulting state',ev('JSON.stringify(s)')===persisted.get('everforge01'));
}
test('Synthesis','s.items[0].sp=5;s.materials.Ore=5','synth("Ore",2)','s.items[0].sp===3 && s.materials.Ore===3 && stat(s.items[0],"Attack")===4');
test('Spectrumization','s.items.push(Object.assign(item("Donor","weapon","Sword"),{level:5,stats:{Attack:20},refinement:{Attack:2}}));s.items.push(item("Other","weapon","Hammer"));s.selected=3;s.presets={A:[0,1,2,4],B:[0,1,2,3]};s.equipped=[0,1,2,4];s.carry={xp3:.5,xp4:.25};let refund=refinementRefund(s.items[3]).Ore','spectrum(3)','s.items.length===4&&s.items[3].family==="Hammer"&&s.crystals.length===1&&s.materials.Ore===refund&&s.equipped.includes(3)&&s.presets.A.includes(3)&&s.presets.B.length===0&&s.carry.xp3===.25');
test('Crystal transfer','s.items[0].sp=5;s.crystals=[{name:"Donor",cat:"weapon",stats:{Attack:7},abilities:{}}]','transfer(0,"Attack")','s.items[0].sp===4&&s.items[0].crystalCredit===1&&s.items[0].stats.Attack===7&&s.crystals.length===0');
check('Consumed crystal cannot be transferred again',ev('transfer(0,"Attack");s.items[0].sp===4&&s.items[0].stats.Attack===7'));
ev('s=fresh("Sword");s.chosen=true;s.items[0].level=5;save()');let before=ev('JSON.stringify(s)');
check('Equipped donor rejected with no state mutation',ev('spectrum(0)')===false&&ev('JSON.stringify(s)')===before);
console.log('Summary: '+pass+' passed, '+fail+' failed.');process.exitCode=fail?1:0;
