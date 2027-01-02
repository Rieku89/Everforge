from pathlib import Path
from hashlib import sha256
import json
here=Path(__file__).resolve().parent
parent=here.parent/'armor-progression-playtest'/'index.html'
assert sha256(parent.read_bytes()).hexdigest()==(here/'parent.sha256').read_text().strip()
s=parent.read_text()
def edit(old,new):
 global s
 assert s.count(old)==1,(old[:140],s.count(old))
 s=s.replace(old,new,1)
def allreplace(old,new,n):
 global s
 assert s.count(old)==n,(old,s.count(old))
 s=s.replace(old,new)
# Structural extension only for full catalog armor.
edit("VERSION=30012,CAP=1000","VERSION=30013,CAP=1000")
edit("i.grade<=(i.cat==='weapon'?8:4)","i.grade<=(i.cat==='weapon'||i.cat==='armor'&&i.armorDesignId!==undefined?8:4)")
edit("function fromIntegrated(x){\n if(x.version===30011)", """function fromIntegrated(x){
 if(x.version===30012){const s=clone(x);if(s.items?.some(i=>i.cat!=='weapon'&&i.grade>4))throw Error('Upper armor grades not supported in alpha.5 save');s.version=VERSION;return validate(s)}
 if(x.version===30011)""")
edit("return [30010,30011].includes(s.version)?","return [30010,30011,30012].includes(s.version)?")
edit("||x.version===30011))candidate","||x.version===30011||x.version===30012))candidate")
edit("!whole(i.grade,0,4)||!whole(i.level,0,10+i.grade*5)","!whole(i.grade,0,8)||!whole(i.level,0,10+i.grade*5)")
edit("i.identityPending!==undefined)throw Error('Invalid Tier I catalog armor record')","i.identityPending!==undefined||i.rarityTrial!==undefined)throw Error('Invalid Tier I catalog armor record')")
edit("const tierValue=(i,key)=>Tier.isTier2(i)?Tier.value(i,key):RarityTrial.value(i,key);","""const tierValue=(i,key)=>Tier.isTier2(i)?Tier.value(i,key):Slots.catalog(i)&&i.grade>4?(key==='retention'?RarityTrial.config.retention:key==='attack'?0:RarityTrial.get(i.grade)[{cap:'statCap',xp:'xpMultiplier'}[key]]):RarityTrial.value(i,key);""")
edit("if(lastRaw&&JSON.parse(lastRaw).version===30011)localStorage.setItem(Account.KEY+'-pre-armor-30011',lastRaw);","""if(lastRaw&&JSON.parse(lastRaw).version===30011)localStorage.setItem(Account.KEY+'-pre-armor-30011',lastRaw);
  if(lastRaw&&JSON.parse(lastRaw).version===30012)localStorage.setItem(Account.KEY+'-pre-set-30012',lastRaw);""")
edit("function exportPreArmor(){","function exportPreSet(){const raw=localStorage.getItem(Account.KEY+'-pre-set-30012');if(raw)downloadRaw(raw,'everforge-pre-set-alpha5-save.json')}\nfunction exportPreArmor(){")
edit("${localStorage.getItem(Account.KEY+'-pre-armor-30011')?", "${localStorage.getItem(Account.KEY+'-pre-set-30012')?'<button onclick=\"exportPreSet()\">Export pre-set alpha.5 backup</button>':''}${localStorage.getItem(Account.KEY+'-pre-armor-30011')?")
edit("i.grade>= (i.cat==='weapon'?8:4)","i.grade>= (i.cat==='weapon'||Slots.catalog(i)?8:4)")
edit("""  rs.push(row('Equipment level',i.level,r.requiredLevel),row('Gold',s.gold,r.gold),row('Cores',s.cores,r.cores),...identityRows(i),...traitRows(i),attrGoal(i,'Attack',r.requiredAttack),...disciplineRows(i,r.requiredDiscipline));
  if(!RarityTrial.valid(i,EquipmentRegistry,Trial))rs.push(row('Supported weapon form',false,true,'bool','Complete the existing identity/trait requirements.'));""","""  rs.push(row('Equipment level',i.level,r.requiredLevel),row('Gold',s.gold,r.gold),row('Cores',s.cores,r.cores),...identityRows(i),...traitRows(i),...disciplineRows(i,r.requiredDiscipline));
  if(!Slots.catalog(i)){rs.push(attrGoal(i,'Attack',r.requiredAttack));if(!RarityTrial.valid(i,EquipmentRegistry,Trial))rs.push(row('Supported weapon form',false,true,'bool','Complete the existing identity/trait requirements.'));}
  else rs.push(row('Available to evolve',pilotPaused()&&!guardianChallenge,true,'bool','Pause combat and stop the training queue.'));""")
edit("(ready&&rarityTrialReady(i)?'':'disabled')+' onclick=\"if(confirm(\\'Advance with temporary rarity balance?\\'))advanceRarityTrial()\">", "(ready&&(Slots.catalog(i)?armorTrialReady(i):rarityTrialReady(i))?'':'disabled')+' onclick=\"if(confirm(\\'Advance with temporary rarity balance?\\'))'+(Slots.catalog(i)?'advanceArmorTrial()':'advanceRarityTrial()')+'\">")
edit("i.cat==='weapon'?'Tier I complete. Continue training, mastering and refining or work toward the Tier II forge.':'Further rarity evolution is not implemented for this equipment.'","Slots.catalog(i)?'Tier I armor complete. Continue mastering and refining.':i.cat==='weapon'?'Tier I complete. Continue training, mastering and refining or work toward the Tier II forge.':'Further rarity evolution is not implemented for this equipment.'")
edit("function rarityTrialReady(i){","""function armorTrialReady(i){
 const r=RarityTrial.get(i?.grade+1);
 return !!r&&!!Slots.catalog(i)&&pilotPaused()&&!guardianChallenge&&i.identity===Slots.catalogClass(i)&&traitReady(i)&&i.level>=r.requiredLevel&&gradeRequirementMet(i,r.requiredDiscipline)&&s.gold>=r.gold&&s.cores>=r.cores;
}
function advanceArmorTrial(){
 const i=s.items[s.selected],r=RarityTrial.get(i?.grade+1);
 if(!armorTrialReady(i))return false;
 return checkpointChange(()=>{initNatural(i);s.gold-=r.gold;s.cores-=r.cores;i.grade=r.grade;i.level=0;i.xp=0;evolutionUpgrade(i);clearRate();log(itemLabel(i)+' reached '+r.rarity+' (armor trial)')});
}
function rarityTrialReady(i){""")
# No extra trait, no armed Attack threshold, no weapon inheritance, no new currency.
# Set rules derived from actual equipped ordinary named gear, not legacy pilots.
edit("function display(i){return pilot(i)?.displayName||i.name}","""const setRules={
 'EF-ARM-L-T1-01':{keys:['offline'],steps:[5,10,15],unit:'min offline'},
 'EF-ARM-L-T1-02':{keys:['ward'],steps:[3,4,5],unit:'magic defense'},
 'EF-ARM-L-T1-03':{keys:['xpPct'],steps:[2,3,5],unit:'% equipment EXP'},
 'EF-ARM-M-T1-01':{keys:['beastPct'],steps:[5,5,10],unit:'% Beast non-mineral direct loot'},
 'EF-ARM-M-T1-02':{keys:['defense','ward'],steps:[2,2,3],unit:'physical & magic defense each'},
 'EF-ARM-M-T1-03':{keys:['recovery'],steps:[1,2,3],unit:'HP per kill'},
 'EF-ARM-H-T1-01':{keys:['defense'],steps:[3,4,5],unit:'physical defense'},
 'EF-ARM-H-T1-02':{keys:['attack'],steps:[2,3,5],unit:'base attack'},
 'EF-ARM-H-T1-03':{keys:['mineralPct'],steps:[5,5,10],unit:'% mineral loot'}
};
function setMembership(s){const map={};for(const j of s.equipped){const p=catalog(s.items[j]);if(p){const a=map[p.parentSet]||=new Set();a.add(p.slot)}}return Object.fromEntries(Object.entries(map).map(([id,a])=>[id,a.size]))}
function setEffects(s){const out={};for(const [id,count] of Object.entries(setMembership(s))){const r=setRules[id];if(!r)continue;const n=r.steps.reduce((n,v,j)=>n+(count>=[2,3,5][j]?v:0),0);for(const k of r.keys)out[k]=(out[k]||0)+n}return out}
function display(i){return pilot(i)?.displayName||i.name}""")
edit("gain,effects,effect,membership,display}","gain,effects,effect,membership,setMembership,setEffects,setRules,display}")
edit("function recovery(w,e){return Slots.effect(s,'Recovery')", "function setBonus(k){return Slots.setEffects(s)[k]||0}\nfunction recovery(w,e){return setBonus('recovery')+Slots.effect(s,'Recovery')")
edit("function defense(magic){return Slots.effect(s,magic?'Ward':'Defense')","function defense(magic){return setBonus(magic?'ward':'defense')+Slots.effect(s,magic?'Ward':'Defense')")
edit("let f=forms[w.family],p=profile(e),a=f.base+effectiveStat(w,'Attack')","let f=forms[w.family],p=profile(e),a=setBonus('attack')+f.base+effectiveStat(w,'Attack')")
edit("function capSeconds(){return 60*Slots.effect(s,'Endurance')","function capSeconds(){return 60*setBonus('offline')+60*Slots.effect(s,'Endurance')")
edit("return n*(1+effect(i,'Wisdom')/100+", "return n*(1+(i.cat!=='accessory'?setBonus('xpPct')/100:0)+effect(i,'Wisdom')/100+")
edit("function drop(k){let n=credit('mat'+k,matYield);","""function drop(k,direct=false){let n=credit('mat'+k,matYield*(1+setLootPct(k,e,direct)/100));""")
edit("drop(e.mat);","drop(e.mat,true);")
edit("function baseReward(){", """const mineralLoot=new Set(['Ore','Stone','Quartz','CopperDust','PolishedQuartz','Gemstone']);
function setLootPct(k,e,direct){return mineralLoot.has(k)?setBonus('mineralPct'):direct&&profile(e).classes.includes('Beast')?setBonus('beastPct'):0}
function baseReward(){""")
edit("i.gearCatalogId,Slots.isPilot(i)?i.level:null","i.gearCatalogId,i.armorDesignId,Slots.isPilot(i)?i.level:null")
# Keep numeric effects visible; all named forms now playable, only future tiers reserved.
edit("Common through Unique use existing armor rules; future grades and individual set effects are not active.","Common through Deity are playable. Higher grades and matching-set bonuses use temporary fixtures.")
edit("(tierArmorGrade<=4?'Playable · '+(Slots.gate(s,'armor-'+Slots.catalogById(id).slot)?'slot unlocked':'slot locked'):'Design only')","('Playable · '+(Slots.gate(s,'armor-'+Slots.catalogById(id).slot)?'slot unlocked':'slot locked')+(tierArmorGrade>4?' · trial':''))")
edit("Common through Unique are playable; later grades and tiers are design-only. No set bonuses or collection rewards.","Common through Deity are playable for Tier I; later tiers are design-only. Set bonuses are temporary. No collection rewards.")
edit("' equipped · no bonus active</small>","' equipped · '+(Slots.setMembership(s)[id]||0)+' eligible for trial bonuses</small>")
# Fixed 13-slot anatomy grid, label and simplified slot-shaped CSS icons (not item art).
edit("function gearRole(j){", """const slotLayout=[
 ['accessory-amulet',1,1],['armor-head',2,1],['accessory-cloak',3,1],
 ['weapon-primary',1,2],['armor-torso',2,2],['weapon-secondary',3,2],
 ['armor-hands',1,3],['armor-legs',2,3],['accessory-brooch',3,3],
 ['accessory-ring-1',1,4],['armor-feet',2,4],['accessory-ring-2',3,4],['accessory-talisman',2,5]
];
function symbolFor(slot,i){
 if(slot.startsWith('weapon-'))return i?({Sword:'sword',Hammer:'hammer',Bracelet:'ring',Lance:'lance',Scythe:'scythe',Bow:'bow'}[i.family]||'sword'):'sword';
 return slot.startsWith('armor-')?slot.slice(6):slot.includes('ring')?'ring':slot.slice(10);
}
function slotSymbol(slot,i){return '<span aria-hidden="true" class="slot-symbol shape-'+symbolFor(slot,i)+'"></span>'}
function setBonusPanel(){
 const m=Slots.setMembership(s),rows=Object.entries(m).map(([id,n])=>{const q=Slots.data.sets.find(q=>q.id===id),r=Slots.setRules[id];if(!q||!r)return '';
 return '<div class="set-row"><b>'+safe(armorSetTitle(q))+' · '+n+'/5</b><div class="set-thresholds">'+[2,3,5].map((t,j)=>'<span class="'+(n>=t?'active':'inactive')+'">'+t+' pc: +'+r.steps[j]+(r.unit.startsWith('%')?'':' ')+safe(r.unit)+(n>=t?' ✓':'')+'</span>').join('')+'</div></div>'}).join('');
 return '<div class="set-panel"><h3>Matching set bonuses <small>Playtest</small></h3>'+(rows||'<small>Equip two named pieces from the same set to activate the first bonus.</small>')+'<small>Bonuses add together at 2, 3 and 5 pieces. Pilots and generic armor do not count.</small></div>';
}
function equipmentSlotsGrid(){
 const m=Slots.loadout(s,s.equipped);
 return '<div class="slot-board" aria-label="Equipped gear slots">'+slotLayout.map(([id,col,row])=>{
 const def=Slots.data.slots.find(q=>q.id===id),j=m[id],i=s.items[j],state=i?'':Slots.gate(s,id)?'Empty':def.released?'Floor '+def.gate:'Reserved',label=Slots.labels[id],body='<span class="slot-label">'+safe(label)+'</span>'+slotSymbol(id,i)+'<span class="slot-name">'+safe(i?itemLabel(i):state)+'</span><span class="slot-level">'+(i?safe(gradeNames[i.grade])+' · +'+i.level:'&nbsp;')+'</span>';
 const style=' style="grid-column:'+col+';grid-row:'+row+'"';
 return i?'<button class="equip-slot grade-'+i.grade+(s.selected===j?' selected':'')+'"'+style+' data-slot="'+id+'" aria-pressed="'+(s.selected===j)+'" aria-label="'+safe(label+': '+itemLabel(i)+' +'+i.level)+'" onclick="selectGear('+j+')">'+body+'</button>':'<div class="equip-slot empty '+(!Slots.gate(s,id)?'locked-slot':'')+'"'+style+' data-slot="'+id+'" aria-label="'+safe(label+': '+state)+'">'+body+'</div>';
 }).join('')+'</div>'+setBonusPanel();
}
function gearRole(j){""")
edit("${x.cat==='weapon'?'⚔':x.cat==='accessory'?'◇':'▣'}","${slotSymbol(x.cat==='weapon'?'weapon-primary':Slots.slotFor(x)||'accessory-ring-1',x)}")
edit("""<div class="gear-grid">${s.items.map((_,j)=>bagView===s.equipped.includes(j)?'':gearCard(j)).join('')||'<div class="empty-state">No equipment in this view.</div>'}</div>""","""${bagView?'<div class="gear-grid">'+(s.items.map((_,j)=>s.equipped.includes(j)?'':gearCard(j)).join('')||'<div class="empty-state">No equipment in this view.</div>')+'</div>':equipmentSlotsGrid()}""")
edit("""${!bagView?disclosure('catalogs','Equipment slots & design catalogs','13 slots · all Tier I armor included',()=>armorSlotUI()+accessoryCatalogUI()):''}""","")
# Put expandable catalog below slot board / above selected gear area, not above grid.
edit("${bagView?'<div class=\"gear-grid\">'+", "${bagView?'<div class=\"gear-grid\">'+") # sanity pin
edit("equipmentSlotsGrid()}<div class=\"detail\"", "equipmentSlotsGrid()}${!bagView?disclosure('catalogs','Design catalogs','Armor and accessories',()=>armorSlotUI()+accessoryCatalogUI()):''}<div class=\"detail\"")
# CSS standalone visual shapes, no new art assets.
css=(here/'slots.css').read_text()
edit('</style>',css+'</style>') if s.count('</style>')==1 else (_ for _ in ()).throw(Exception('style count'))
allreplace('0.5.0-alpha.5','0.5.0-alpha.6',2)
(here/'index.html').write_text(s)
(here/'version.json').write_text(json.dumps({'version':'0.5.0-alpha.6','revision':0,'saveSchema':30013,'channel':'playtest'},separators=(',',':'))+'\n')
