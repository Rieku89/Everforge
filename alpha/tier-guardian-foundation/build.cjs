'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
let html=read('../equipment-foundation/index.html');
const hash=crypto.createHash('sha256').update(html).digest('hex');
const expected=read('parent.sha256').trim();if(hash!==expected)throw Error('A3 parent changed');
function one(a,b){if(html.split(a).length!==2)throw Error('Missing/nonunique '+a);html=html.replace(a,()=>b)}
function all(a,b){if(!html.includes(a))throw Error('Missing '+a);html=html.split(a).join(b)}
const moduleEntry=(id,body)=>JSON.stringify(id)+':function(require,module,exports){\n'+body+'\n}';
const account=read('account.cjs').replaceAll('../equipment-foundation/','./');
const original=read('../equipment-foundation/account.cjs');
one(moduleEntry('./account.cjs',original),[moduleEntry('./account.cjs',account),moduleEntry('./rarity.cjs',read('rarity.cjs')),moduleEntry('./rarity-trial.json','module.exports='+JSON.stringify(JSON.parse(read('rarity-trial.json')))+';')].join(','));
one("Trial:load('./trial.cjs')}})();const {Account,WorldProgress,WorldTopology,EquipmentRegistry,Trial}=AlphaDomain;","Trial:load('./trial.cjs'),RarityTrial:load('./rarity.cjs')}})();const {Account,WorldProgress,WorldTopology,EquipmentRegistry,Trial,RarityTrial}=AlphaDomain;");
all('everforge-alpha-equipment-a3-v1','everforge-alpha-tier-guardian-a3cd-v1');
one('A3a/b · Equipment foundation','A3c/d · Rarity trial');
one('Everforge — Equipment foundation candidate','Everforge — Rarity trial candidate');
one('everforge-alpha-equipment-a3-save.json','everforge-alpha-rarity-trial-save.json');
one('x.version===30002||x.version===30003||x.version===30004','x.version===30002||x.version===30003||x.version===30004||x.version===30005');
one('[1,1.5,2.2,3.2,4.6][i.grade]||1',"RarityTrial.value(i,'xp')");
one('[0,10,30,50,85][w.grade]',"RarityTrial.value(w,'attack')");
one('[30,60,110,180,280][i.grade]',"RarityTrial.value(i,'cap')");
one('[.35,.4,.45,.5,.55][i.grade]',"RarityTrial.value(i,'retention')");
one('[0,10,25,40,65][i.grade]','([0,10,25,40,65][i.grade]??65)'); // tagged high grade imports require natural record
one("const gradeNames=['Common','Uncommon','Rare','Superior','Unique'];","const gradeNames=EquipmentRegistry.data.grades;");
one("i.cat==='weapon'&&EquipmentRegistry.implementedWeapon(i)?EquipmentRegistry.tierLabel","i.cat==='weapon'&&RarityTrial.valid(i,EquipmentRegistry,Trial)?EquipmentRegistry.tierLabel");
one("if(i.cat!=='weapon')return '';\n if(Trial.isTrial(i.family))","if(i.cat!=='weapon')return '';\n if(i.rarityTrial===true)return '<p>Tier I · '+safe(i.family)+' · '+safe(i.identity)+' · temporary rarity test. Original name retained.</p>';\n if(Trial.isTrial(i.family))");
one('Existing grades 0–4 only; higher grades and tiers not implemented.','Grades 5–8 available as deliberately temporary rarity trials. Higher Tiers not implemented.');
one('Planned · not playable','Temporary rarity trial available; name proposed');
one('Ethereal, Mythical, Legendary and Deity are preview-only. Tier II–IV and final hybrid trees remain design-only.','Ethereal through Deity have temporary playable balance; proposed names not applied. Tier II–IV and final hybrid trees remain design-only.');
one(":'Further evolution not implemented.'}",":(i.cat==='weapon'?rarityTrialUI(i):'Further evolution not implemented.')}");
const guardianRows=require('./guardians.cjs').guardians.filter(g=>g.actualPlayable).map(({id,name,floor,biomeId})=>({id,name,floor,biomeId}));
const view="function guardianRewardPreview(){const rows=GUARDIAN_ROWS;return '<div class=\"ability\"><h3>Guardian progress</h3><small class=\"block\">Higher Tier equipment and restoration are not available yet.</small>'+rows.map(g=>'<div class=\"entry\"><div><b>'+safe(g.name)+'</b><small>Floor '+g.floor+' \u00b7 '+(s.pilotWorld.clearedThrough[g.biomeId]===200?'Defeated':'Not defeated')+'</small></div></div>').join('')+'</div>'}\n".replace('GUARDIAN_ROWS',JSON.stringify(guardianRows));
one('// Reconcile existing nodes instead of replacing live controls on every tick.',view+read('rarity-ui.cjs')+'\n// Reconcile existing nodes instead of replacing live controls on every tick.');
one('${portalUI()}${combatUI(e)}','${portalUI()}${guardianRewardPreview()}${combatUI(e)}');
// Existing weapon grade label/level cap already follow i.grade, no armor/accessory progression changed.
if(html.includes('everforge01'))throw Error('Production storage key');
const target=path.join(__dirname,'index.html');if(process.argv.includes('--check')){if(fs.readFileSync(target,'utf8')!==html)throw Error('Stale rarity build')}else fs.writeFileSync(target,html);
console.log('PASS rarity trial reproducible build; pinned A3 parent and isolated key');
