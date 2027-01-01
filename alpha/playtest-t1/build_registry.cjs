'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const source=path.join(__dirname,'../../design/recovery/2027-01-01-tier-i/CATALOG.json'),raw=fs.readFileSync(source),x=JSON.parse(raw);
const old=require('../equipment-foundation/runtime-registry.json'),acc=require('../accessory-foundation/accessory-registry.json'),armor=require('../armor-slot-foundation/armor-runtime-registry.json');
const keys=new Set(),weapons={};
for(const w of x.weapons){
 assert.equal(w.grade,old.grades[w.grade_index]);assert(w.status==='approved_design_only');const f=old.families[w.family];assert(f);
 const branch=w.branch==='base'?'base':w.branch.toLowerCase().replace('-lead','-lean');
 const v=branch==='base'?null:f.variants.find(v=>v.id===branch);assert(branch==='base'||v,w.design_id+' '+branch);
 const key=[w.family,v?.label||'base',w.grade_index].join('|');assert(!keys.has(key));keys.add(key);
 weapons[key]={id:w.design_id,name:w.approved_name};
}
assert.equal(keys.size,150);
for(const [f,v] of Object.entries(old.families)){assert(weapons[f+'|base|0']);for(const a of v.variants)for(let g=1;g<=8;g++)assert(weapons[[f,a.label,g].join('|')]);}
const accessories={};
for(const a of x.accessories){const oldA=acc.entries.find(q=>q.id===a.catalog_id);assert(oldA);assert.equal(oldA.signature.id,a.signature_ingredient_id);assert.equal(oldA.purpose,a.mechanical_function);accessories[a.catalog_id]={name:a.approved_name,ability:a.ability_name,visual:a.recovered_visual_summary};}
assert.equal(Object.keys(accessories).length,18);
const sets={},pieces={};
for(const s of x.armor_sets){assert(armor.sets.some(q=>q.id===s.catalog_id));sets[s.catalog_id]=s.approved_name;}
for(const a of x.armor_forms){assert(armor.pieces.some(q=>q.id===a.catalog_piece_id));assert.equal(a.grade,old.grades[a.grade_index]);const k=a.catalog_piece_id+'|'+a.grade_index;assert(!pieces[k]);pieces[k]={name:a.approved_name,prefix:a.grade_prefix,slot:a.slot_label,visual:a.visual_description};}
assert.equal(Object.keys(sets).length,9);assert.equal(Object.keys(pieces).length,405);assert.equal(Object.values(pieces).filter(p=>p.name===null).length,45);assert.equal(Object.values(pieces).filter(p=>p.visual!==null).length,360);
const r={sourceHash:crypto.createHash('sha256').update(raw).digest('hex'),weapons,accessories,sets,pieces};
const output=JSON.stringify(r,null,2)+'\n',fn=path.join(__dirname,'tier-i-display.json');if(process.argv.includes('--check'))assert.equal(fs.readFileSync(fn,'utf8'),output);else fs.writeFileSync(fn,output);
console.log('PASS 150 family/identity/grade mappings, 18 accessory and 9 set stable IDs, 405 grade/slot forms; no rules or missing prose invented');
