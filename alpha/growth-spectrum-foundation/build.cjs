'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');let html=read('../tier-guardian-foundation/index.html');
if(crypto.createHash('sha256').update(html).digest('hex')!==read('parent.sha256').trim())throw Error('Parent changed');
function one(a,b){if(html.split(a).length!==2)throw Error('Missing/nonunique '+a);html=html.replace(a,()=>b)}
function all(a,b){if(!html.includes(a))throw Error('Missing '+a);html=html.split(a).join(b)}
const entry=(id,body)=>JSON.stringify(id)+':function(require,module,exports){\n'+body+'\n}';
const account=read('account.cjs').replaceAll('../equipment-foundation/','./').replaceAll('../tier-guardian-foundation/','./');
const prior=read('../tier-guardian-foundation/account.cjs').replaceAll('../equipment-foundation/','./');
one(entry('./account.cjs',prior),[entry('./account.cjs',account),entry('./growth.cjs',read('growth.cjs').replaceAll('../equipment-foundation/','./')),entry('./spectrum.cjs',read('spectrum.cjs'))].join(','));
one("RarityTrial:load('./rarity.cjs')}})();const {Account,WorldProgress,WorldTopology,EquipmentRegistry,Trial,RarityTrial}=AlphaDomain;","RarityTrial:load('./rarity.cjs'),Growth:load('./growth.cjs'),Spectrum:load('./spectrum.cjs')}})();const {Account,WorldProgress,WorldTopology,EquipmentRegistry,Trial,RarityTrial,Growth,Spectrum}=AlphaDomain;");
all('everforge-alpha-tier-guardian-a3cd-v1','everforge-alpha-growth-spectrum-a4ab-v1');
one('A3c/d · Rarity trial','A4a/b · Growth trial');one('Everforge — Rarity trial candidate','Everforge — Growth and spectrum candidate');
one('everforge-alpha-rarity-trial-save.json','everforge-alpha-growth-trial-save.json');
one('x.version===30004||x.version===30005','x.version===30004||x.version===30005||x.version===30006');
one('if(i.cat===\'weapon\'){initNatural(i);if(stat(i,"Attack")<cap(i)){i.stats.Attack=stat(i,"Attack")+1;i.natural.Attack=(i.natural.Attack||0)+1}}','if(i.cat===\'weapon\'){naturalWeaponGain(i)}');
one("function donorYield(i){initNatural(i);let r=RarityTrial.value(i,'retention');return Object.fromEntries(Object.entries(i.stats).filter(([k])=>allowed(i,k)).map(([k,v])=>[k,Math.floor((v-Math.min(v,i.natural[k]||0)/2)*r)]).filter(([k,v])=>v>0))}","function donorYield(i){initNatural(i);return Spectrum.extraction(i,k=>allowed(i,k),RarityTrial.value(i,'retention'))}");
one("stats:donorYield(i),abilities:{...i.abilities},grade:i.grade}","stats:donorYield(i),abilities:{...i.abilities},grade:i.grade,...(i.cat==='weapon'?{generation:Spectrum.generation(i)}:{})}");
one("let q=Math.max(0,Math.min(quantity(n),c.stats[k]||0,cap(i)-stat(i,k),crystalCapacity(i)));if(!q)return;","let q=Math.max(0,Math.min(quantity(n),c.stats[k]||0,cap(i)-stat(i,k),crystalCapacity(i))),used=q;if(i.cat==='weapon'&&Spectrum.generation(c)!==Spectrum.generation(i)){const p=Spectrum.plan({source:Spectrum.generation(c),target:Spectrum.generation(i),sourcePoints:c.stats[k]||0,requested:q,remainingCap:Math.max(0,cap(i)-stat(i,k)),capacity:crystalCapacity(i)});q=p.received;used=p.used}if(!q)return;");
one('c.stats[k]-=q;if(crystalEmpty(c))','c.stats[k]-=used;if(crystalEmpty(c))');
one('<h3>Evolution</h3>${weaponRegistryUI(i)}','<h3>Evolution</h3>${growthUI(i)}${weaponRegistryUI(i)}');
one('// Reconcile existing nodes instead of replacing live controls on every tick.',read('growth-ui.cjs')+'\n// Reconcile existing nodes instead of replacing live controls on every tick.');
if(html.includes('everforge01'))throw Error('Production key reference');
const file=path.join(__dirname,'index.html');if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==html)throw Error('Stale build')}else fs.writeFileSync(file,html);console.log('PASS A4 build pinned A3c/d, isolated key');
