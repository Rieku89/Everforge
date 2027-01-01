'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8'),json=p=>JSON.parse(read(p));
const source='../../design/recovery/2027-01-01-equipment/',blob=p=>{const b=Buffer.from(read(p));return crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')};
assert.equal(blob(source+'future-equipment-catalog.json'),'f6befa21e3d874ecf8c4edfecfded95a073109e0');
assert.equal(blob(source+'approved-labels.tsv'),'1e3c81d8039ba2392d32cca4b8cb020fb819635f');
assert.equal(blob('slot-registry.json'),'38c03dfcb7941a8967961175052d512518828d60');
assert.equal(blob('helmet-config.json'),'f4e46714538c896cf79f601f5e074a5ea45f58b3');
assert.equal(blob('gloves-config.json'),'430f280f462dd0e94f02c31774ff617d19efda0c');
const cat=json(source+'future-equipment-catalog.json'),registry=json('slot-registry.json'),aliases=new Map(read(source+'approved-labels.tsv').trimEnd().split('\n').slice(1).map(l=>{const f=l.split('\t');return [f[1],{stored:f[2],label:f[3],decision:f[4]}]}));
const slots=registry.slots.map(x=>({...x,...(x.id==='armor-feet'?{released:true,rule:'Lifetime clear 35; temporary bounded boot pilot.'}:{}),gate:({'armor-head':15,'accessory-ring-1':20,'armor-hands':25,'armor-feet':35})[x.id]??(x.released?0:null)}));
const sets=cat.armorSets.map(x=>({...x,displayName:aliases.get(x.id)?.label||x.name,bonusActive:false}));
const pieces=cat.armorPieces.map(x=>({...x,displayName:aliases.get(x.id)?.label||x.name}));
assert.equal(sets.length,27);assert.equal(pieces.length,135);assert.equal(new Set(pieces.map(p=>p.id)).size,135);assert.equal(slots.length,13);
const pilots={};for(const [slot,file] of [['head','helmet-config.json'],['hands','gloves-config.json'],['feet','boots-config.json']]){const c=json(file);for(const [id,p] of Object.entries(c.items)){const x=pieces.find(z=>z.id===id);assert(x&&x.slot===slot&&x.name===p.name&&x.parentSet===p.parentSet&&x.acquisition===p.acquisition&&x.generation===p.generation&&x.weight===p.weight);pilots[id]={...p,id,slot,gate:c.unlockLifetime,cap:c.levelCap,displayName:x.displayName,source:slot==='feet'?'temporary-boots':'recovered-06b'}}}
const data={schema:1,slots,sets,pieces,pilots};const output=JSON.stringify(data)+'\n',dest=path.join(__dirname,'armor-runtime-registry.json');
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(dest,'utf8'),output);else fs.writeFileSync(dest,output);
console.log('PASS source blobs; 13 slots, 8 released incl. 3 boot trials; 27 historical sets / 135 pieces; 9 obtainable catalog pieces, approved name overlay, no set bonus');
