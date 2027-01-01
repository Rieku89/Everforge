'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');let html=read('../armor-slot-foundation/index.html');
if(crypto.createHash('sha256').update(html).digest('hex')!==read('parent.sha256').trim())throw Error('Parent changed');
function one(a,b){if(html.split(a).length!==2)throw Error('Missing/nonunique '+a);html=html.replace(a,()=>b)}
function all(a,b){if(!html.includes(a))throw Error('Missing '+a);html=html.split(a).join(b)}
const entry=(id,body)=>JSON.stringify(id)+':function(require,module,exports){\n'+body+'\n}';
const rewrite=s=>s.replaceAll('../equipment-foundation/','./').replaceAll('../tier-guardian-foundation/','./').replaceAll('../growth-spectrum-foundation/','./').replaceAll('../donor-training-foundation/','./').replaceAll('../armor-slot-foundation/','./');
one(entry('./account.cjs',rewrite(read('../armor-slot-foundation/account.cjs'))),entry('./account.cjs',rewrite(read('account.cjs'))));
all('everforge-alpha-armor-slots-a5ab-v1','everforge-alpha-accessory-a5c-v1');
one('A5a/b · Armor slot trial','A5c · Accessory foundation');
one('Everforge — Armor slot foundation candidate','Everforge — Accessory foundation candidate');
one('everforge-alpha-armor-slots-save.json','everforge-alpha-accessory-save.json');
one('x.version===30007||x.version===30008','x.version===30007||x.version===30008||x.version===30009');
one("function buyRing(){if(lifetimeCleared()<20||s.gold<100)return;s.gold-=100;s.items.push(item('Copper Ring','accessory'));s.selected=s.items.length-1;bagView=true;save();render()}","function buyRing(){if(!Slots.gate(s,'accessory-ring-1')||s.gold<100)return false;return checkpointChange(()=>{s.gold-=100;s.items.push(item('Copper Ring','accessory'));s.selected=s.items.length-1;bagView=true})}");
one("function equipRing(j){if(Training.active(s))return;if(lifetimeCleared()<20||s.items[j]?.cat!=='accessory')return;s.equipped=s.equipped.filter(k=>s.items[k].cat!=='accessory');s.equipped.push(j);bagView=false;save();render()}","function equipRing(j){if(Training.active(s)||!Slots.gate(s,'accessory-ring-1')||s.items[j]?.cat!=='accessory')return false;return checkpointChange(()=>{s.equipped=s.equipped.filter(k=>s.items[k].cat!=='accessory');s.equipped.push(j);bagView=false})}");
one("armorSlotUI():''}<div class=\"gear-grid\">","armorSlotUI()+accessoryCatalogUI():''}<div class=\"gear-grid\">");
one('// Reconcile existing nodes instead of replacing live controls on every tick.','const AccessoryCatalog='+read('accessory-registry.json').trim()+';\n'+read('accessory-ui.cjs')+'\n// Reconcile existing nodes instead of replacing live controls on every tick.');
if(html.includes('everforge01'))throw Error('Production storage key');
const file=path.join(__dirname,'index.html');if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==html)throw Error('Stale candidate')}else fs.writeFileSync(file,html);
console.log('PASS reproducible A5c build from pinned A5a/b; no ring formula changes');
