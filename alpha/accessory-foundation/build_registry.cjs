'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../../design/recovery/2027-01-01-equipment');
const read=p=>fs.readFileSync(p,'utf8'),blob=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const original=read(path.join(dir,'future-equipment-catalog.json')),labels=read(path.join(dir,'approved-labels.tsv'));
assert.equal(blob(original),'f6befa21e3d874ecf8c4edfecfded95a073109e0');assert.equal(blob(labels),'1e3c81d8039ba2392d32cca4b8cb020fb819635f');
const x=JSON.parse(original),aliases=new Map(labels.trimEnd().split('\n').slice(1).map(r=>{const [,id,old,name]=r.split('\t');return [id,{old,name}]}));
function label(a){const v=aliases.get(a.id);if(v){assert.equal(v.old,a.name);return v.name}return a.name}
const ids=new Set(),ings=new Set(),counts={};
const entries=x.accessories.map(a=>{assert(!ids.has(a.id));ids.add(a.id);const i=x.signatureIngredients.find(q=>q.id===a.signatureIngredient);assert(i&&i.accessory===a.id&&!ings.has(i.id));ings.add(i.id);assert.equal(a.status,'approved_future_unreleased');assert.equal(i.status,a.status);const k=a.generation+':'+a.category;counts[k]=(counts[k]||0)+1;return {...a,displayName:label(a),acquisitionEnabled:false,signature:{...i,displayName:label(i),acquisitionEnabled:false}}});
assert.equal(ids.size,54);assert.equal(ings.size,54);assert.equal(x.signatureIngredients.length,54);
for(let t=1;t<=3;t++)for(const c of ['ring','amulet','cloak','talisman','brooch'])assert.equal(counts[t+':'+c],c==='ring'?6:3);
const out={schema:1,sourceCatalogBlob:blob(original),sourceLabelsBlob:blob(labels),status:'design-preview-only',entries};
const target=path.join(__dirname,'accessory-registry.json'),json=JSON.stringify(out,null,2)+'\n';
if(process.argv.includes('--check'))assert.equal(read(target),json);else fs.writeFileSync(target,json);
console.log('PASS 54 historic accessory IDs and 54 reciprocal unique signature IDs; approved aliases and exact per-tier/category counts; no runtime acquisition');
