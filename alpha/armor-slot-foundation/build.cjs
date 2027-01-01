'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');let html=read('../donor-training-foundation/index.html');
if(crypto.createHash('sha256').update(html).digest('hex')!==read('parent.sha256').trim())throw Error('Parent changed');
function one(a,b){if(html.split(a).length!==2)throw Error('Missing/nonunique '+a);html=html.replace(a,()=>b)}
function all(a,b){if(!html.includes(a))throw Error('Missing '+a);html=html.split(a).join(b)}
const entry=(id,body)=>JSON.stringify(id)+':function(require,module,exports){\n'+body+'\n}';
const rewrite=s=>s.replaceAll('../equipment-foundation/','./').replaceAll('../tier-guardian-foundation/','./').replaceAll('../growth-spectrum-foundation/','./').replaceAll('../donor-training-foundation/','./');
one(entry('./account.cjs',rewrite(read('../donor-training-foundation/account.cjs'))),[entry('./account.cjs',rewrite(read('account.cjs'))),entry('./slots.cjs',read('slots.cjs')),entry('./armor-runtime-registry.json','module.exports='+read('armor-runtime-registry.json').trim()+';')].join(','));
one("Training:load('./training.cjs')}})();const {Account,WorldProgress,WorldTopology,EquipmentRegistry,Trial,RarityTrial,Growth,Spectrum,Training}=AlphaDomain;","Training:load('./training.cjs'),Slots:load('./slots.cjs')}})();const {Account,WorldProgress,WorldTopology,EquipmentRegistry,Trial,RarityTrial,Growth,Spectrum,Training,Slots}=AlphaDomain;");
all('everforge-alpha-donor-training-a4ef-v1','everforge-alpha-armor-slots-a5ab-v1');
one('A4e/f · Donor training trial','A5a/b · Armor slot trial');
one('Everforge — Allocation and donor training candidate','Everforge — Armor slot foundation candidate');
one('everforge-alpha-donor-training-save.json','everforge-alpha-armor-slots-save.json');
one('x.version===30006||x.version===30007','x.version===30006||x.version===30007||x.version===30008');
// Legacy armor effects are unchanged; only bounded pilot effects are separately added.
all("gear().filter(i=>i.cat==='armor')","gear().filter(i=>i.cat==='armor'&&!Slots.isPilot(i))");
one("return sumEffect(magic?'Ward':'Fortification')+(magic?15:12)","return Slots.effect(s,magic?'Ward':'Defense')+sumEffect(magic?'Ward':'Fortification')+(magic?15:12)");
one("function recovery(w,e){return 5+","function recovery(w,e){return Slots.effect(s,'Recovery')+5+");
one("function capSeconds(){return 21600+","function capSeconds(){return 60*Slots.effect(s,'Endurance')+21600+");
one("forms[w.family].interval/((1+gear().filter", "forms[w.family].interval/((1+Slots.effect(s,'SpeedPct')/100+gear().filter");
one("function gain(i,n,fromCombat=false){if(!Number.isFinite(n)","function gain(i,n,fromCombat=false){if(Slots.isPilot(i)){Slots.gain(i,n);return}if(!Number.isFinite(n)");
one("function masteryAtCap(i){return i.level>=10+i.grade*5}","function masteryAtCap(i){return !Slots.isPilot(i)&&i.level>=10+i.grade*5}");
one("function combatExperience(i,e){let n=","function combatExperience(i,e){if(Slots.isPilot(i)&&i.level>=Slots.pilot(i).cap)return 0;let n=");
one("function eta(i){let atCap=","function eta(i){if(Slots.isPilot(i)&&i.level>=Slots.pilot(i).cap)return 'Level max';let atCap=");
one("JSON.stringify([i.family,i.grade,i.stats,i.refinement,i.identity,i.traits,i.active,i.abilities,masteryRank(i)])","JSON.stringify([i.family,i.grade,i.stats,i.refinement,i.identity,i.traits,i.active,i.abilities,masteryRank(i),i.gearCatalogId,Slots.isPilot(i)?i.level:null])");
// Prevent ordinary powerful development actions on bounded pilots.
one("function armorPart(i){return i.part||(/Tunic|Torso/.test(i.name)?'Torso':'Legs')}","function armorPart(i){return Slots.part(i)}");
one("function equipArmor(j){if(Training.active(s))return;let i=s.items[j];","function equipArmor(j){if(Training.active(s))return;if(Slots.isPilot(s.items[j]))return equipPilot(j);let i=s.items[j];");
one("function evolve(j){let i=s.items[s.selected];","function evolve(j){let i=s.items[s.selected];if(Slots.isPilot(i))return false;");
one("function powder(n=1){let i=s.items[s.selected],q=","function powder(n=1){if(Slots.isPilot(s.items[s.selected]))return powderPilot(n);let i=s.items[s.selected],q=");
one("function refineBlock(i,k){let m=","function refineBlock(i,k){if(Slots.isPilot(i))return 'Pilot armor has fixed effects';let m=");
one("function abilityPlan(i,k,r){let a=","function abilityPlan(i,k,r){if(Slots.isPilot(i))return null;let a=");
one("function allowed(i,k){","function allowed(i,k){if(Slots.isPilot(i))return false;");
one("function donorBlock(j){let i=s.items[j];","function donorBlock(j){let i=s.items[j];if(Slots.isPilot(i))return 'Pilot armor cannot be consumed';");
one("function fusionOK(i,j,k){let b=s.items[j];return !s.running&&b&&","function fusionOK(i,j,k){let b=s.items[j];return !Slots.isPilot(i)&&!Slots.isPilot(b)&&!s.running&&b&&");
one("if(trainingProtected(s.items[j]))throw Error(\"Training weapon protected\");","if(Slots.isPilot(s.items[j]))throw Error('Pilot armor protected');if(trainingProtected(s.items[j]))throw Error(\"Training weapon protected\");");
one("function selectIdentity(j){let i=s.items[s.selected];","function selectIdentity(j){let i=s.items[s.selected];if(Slots.isPilot(i))return false;");
one("function teach(k){let i=s.items[s.selected];","function teach(k){let i=s.items[s.selected];if(Slots.isPilot(i))return false;");
// Existing preset indices remain one source of truth. No changes during training / running.
one("s.equipped=[...p];s.strategy=s.presetStrategies","try{Slots.loadout(s,p)}catch(e){notice=e.message;render();return false}s.equipped=[...p];s.strategy=s.presetStrategies");
// Explicit new slot overview + dedicated simplified pilot detail, no ordinary development controls.
one("aria-label=\"${safe(x.name)} +${x.level}","aria-label=\"${safe(itemLabel(x))} +${x.level}");
one("<b>${safe(x.name)}</b><small>${weaponTier(x)","<b>${safe(itemLabel(x))}</b><small>${weaponTier(x)");
one("<div class=\"gear-grid\">${s.items.map((_,j)=>bagView===s.equipped.includes(j)?'':gearCard(j))","\${!bagView?armorSlotUI():''}<div class=\"gear-grid\">${s.items.map((_,j)=>bagView===s.equipped.includes(j)?'':gearCard(j))".replace('\\$','$'));
one("<div class=\"detail\" ${bagView===s.equipped.includes(s.selected)?'hidden':''}><div class=\"gear-title","<div class=\"detail\" ${bagView===s.equipped.includes(s.selected)?'hidden':''}>${Slots.isPilot(i)?pilotDetail(i):\`<div class=\"gear-title".replace('\\`','`'));
one("(i.cat==='weapon'?rarityTrialUI(i):'Further evolution not implemented.')}</div></div></div></section>","(i.cat==='weapon'?rarityTrialUI(i):'Further evolution not implemented.')}</div>\`}</div></div></section>".replace('\\`','`'));
one("</div><h3>Materials</h3><div class=\"shop-group\">","</div>${pilotShopUI()}<h3>Materials</h3><div class=\"shop-group\">");
one('// Reconcile existing nodes instead of replacing live controls on every tick.',read('armor-ui.cjs')+'\n// Reconcile existing nodes instead of replacing live controls on every tick.');
if(html.includes('everforge01'))throw Error('Production storage key');
const file=path.join(__dirname,'index.html');if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==html)throw Error('Stale candidate')}else fs.writeFileSync(file,html);
console.log('PASS reproducible A5a/b build from pinned A4e/f gameplay and original verified pilot configs');
