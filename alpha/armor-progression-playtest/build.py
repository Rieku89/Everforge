"""Pinned alpha.4 → alpha.5 Tier I armor progression, no formula changes."""
from pathlib import Path
from hashlib import sha256
import json
here=Path(__file__).resolve().parent
parent=here.parent/'combat-tab-playtest'/'index.html'
assert sha256(parent.read_bytes()).hexdigest()==(here/'parent.sha256').read_text().strip()
s=parent.read_text()
def edit(old,new):
    global s
    assert s.count(old)==1,(old[:100],s.count(old))
    s=s.replace(old,new,1)
# Existing catalog data is authoritative for IDs, slots, classifications, and display names.
edit("const typeNames={torso:'Torso',legs:'Legs',head:'Head',hands:'Hands',feet:'Feet'};", """const typeNames={torso:'Torso',legs:'Legs',head:'Head',hands:'Hands',feet:'Feet'};
const catalogPieces=Object.fromEntries(data.pieces.filter(p=>p.generation===1).map(p=>[p.id,p]));
function catalogById(id){return Object.hasOwn(catalogPieces,id)?catalogPieces[id]:null}
function catalog(i){return i&&catalogById(i.armorDesignId)}
function catalogClass(i){const p=catalog(i);return p?p.weight[0].toUpperCase()+p.weight.slice(1):null}
function catalogClassIndex(i){return ['Light','Medium','Heavy'].indexOf(catalogClass(i))}
""")
edit("function part(i){const p=pilot(i);return p?typeNames[p.slot]:oldPart(i)}","function part(i){const p=pilot(i)||catalog(i);return p?typeNames[p.slot]:oldPart(i)}")
edit("if(i.cat==='armor'){const p=pilot(i);if(p)return 'armor-'+p.slot;", "if(i.cat==='armor'){const p=pilot(i)||catalog(i);if(p)return 'armor-'+p.slot;")
edit("if(isPilot(i)&&!gate(s,id))throw Error('Pilot slot before actual lifetime gate');","if((isPilot(i)||catalog(i))&&!gate(s,id))throw Error('Armor slot before actual lifetime gate');")
edit("  if(i.gearCatalogId===undefined){", """  if(i.armorDesignId!==undefined){
   const p=catalog(i),cls=catalogClass(i);
   if(!p||i.cat!=='armor'||i.gearCatalogId!==undefined||i.armorInstance!==undefined||i.slotType!==undefined||i.part!==typeNames[p.slot]||!gate(s,'armor-'+p.slot)||!whole(i.grade,0,4)||!whole(i.level,0,10+i.grade*5)||!whole(i.sp)||!Number.isFinite(i.xp)||i.xp<0||!i.stats||Array.isArray(i.stats)||Object.entries(i.stats).some(([k,v])=>!['Defense','Ward','Vitality','Endurance'].includes(k)||!Number.isFinite(v)||v<0)||(i.grade?i.identity!==cls:i.identity!==undefined)||i.identityPending!==undefined)throw Error('Invalid Tier I catalog armor record');
   for(const g of [2,3,4])if(g<=i.grade&&!whole(i.traits?.[g],0,2))throw Error('Catalog armor trait missing');
   continue;
  }
  if(i.gearCatalogId===undefined){""")
edit("s.items.some(i=>i.gearCatalogId!==undefined||i.armorInstance!==undefined||i.slotType!==undefined)", "s.items.some(i=>i.gearCatalogId!==undefined||i.armorInstance!==undefined||i.slotType!==undefined||i.armorDesignId!==undefined)")
edit("function membership(s){let map={};for(const j of s.equipped){const p=pilot(s.items[j]);", "function membership(s){let map={};for(const j of s.equipped){const p=pilot(s.items[j])||catalog(s.items[j]);")
edit("module.exports={data,labels,lifetime,defaults,pilot,isPilot,", "module.exports={data,labels,lifetime,defaults,pilot,isPilot,catalogById,catalog,catalogClass,catalogClassIndex,")
# Version migration: retain existing storage key, tier/route/queue, with byte-for-byte rollback checkpoint.
edit("VERSION=30011,CAP=1000","VERSION=30012,CAP=1000")
edit("function fromIntegrated(x){\n const s=clone(x),limit=", """function fromIntegrated(x){
 if(x.version===30011){const s=clone(x);if(s.items?.some(i=>i.armorDesignId!==undefined))throw Error('Catalog armor not supported in alpha.4 save');s.version=VERSION;return validate(s)}
 const s=clone(x);if(s.items?.some(i=>i.armorDesignId!==undefined))throw Error('Catalog armor not supported in older save');const limit=""")
edit("function load(s){return s.version===30010?fromIntegrated(s):validate(s)}","function load(s){return [30010,30011].includes(s.version)?fromIntegrated(s):validate(s)}")
edit("||x.version===30010))candidate", "||x.version===30010||x.version===30011))candidate")
edit("const text=JSON.stringify({...s,savedAt:now,alphaRevision:rev});localStorage.setItem(Account.KEY,text);", """const text=JSON.stringify({...s,savedAt:now,alphaRevision:rev});
  if(lastRaw&&JSON.parse(lastRaw).version===30011)localStorage.setItem(Account.KEY+'-pre-armor-30011',lastRaw);
  localStorage.setItem(Account.KEY,text);""")
edit("function exportOriginal(){", "function exportPreArmor(){const raw=localStorage.getItem(Account.KEY+'-pre-armor-30011');if(raw)downloadRaw(raw,'everforge-pre-armor-alpha4-save.json')}\nfunction exportOriginal(){")
edit("${s.alphaOrigin?'<button onclick=\"exportOriginal()\">Export original legacy backup</button>':''}", "${s.alphaOrigin?'<button onclick=\"exportOriginal()\">Export original legacy backup</button>':''}${localStorage.getItem(Account.KEY+'-pre-armor-30011')?'<button onclick=\"exportPreArmor()\">Export pre-armor alpha.4 backup</button>':''}")
# Full catalog pieces run the existing ordinary armor code path.
edit("if(Slots.isPilot(i))return armorFormTitle(i.gearCatalogId,i.grade,Slots.display(i));","if(Slots.catalog(i))return armorFormTitle(i.armorDesignId,i.grade,i.name);\n if(Slots.isPilot(i))return armorFormTitle(i.gearCatalogId,i.grade,Slots.display(i));")
edit("function goalTarget(i,j){const id=i.grade?i.identity:identities(i)[j],g=i.grade+1;", "function goalTarget(i,j){const id=i.grade?i.identity:identities(i)[j],g=i.grade+1;\n if(Slots.catalog(i))return armorFormTitle(i.armorDesignId,g,i.name);")
edit(" const g=i.grade,rs=evolutionRequirements(i,evoBranch);"," const g=i.grade,catalogIndex=Slots.catalogClassIndex(i),branch=catalogIndex>=0?catalogIndex:evoBranch,rs=evolutionRequirements(i,branch);")
edit("target=goalTarget(i,evoBranch);","target=goalTarget(i,branch);")
edit("(!g?selectField('Evolution path',evoBranch,identities(i).map((id,j)=>[j,goalTarget(i,j)+' — '+statLabel(id)]),'evoBranch=Number(this.value);render()')+'<small class=\"block\">'+safe(identityText(i,1,identities(i)[evoBranch]))+'</small>':'')", """(!g?(catalogIndex>=0?'<small class="block">Fixed '+safe(Slots.catalogClass(i))+' armor lineage · '+safe(armorSetTitle(Slots.data.sets.find(q=>q.id===Slots.catalog(i).parentSet)))+'</small>':selectField('Evolution path',evoBranch,identities(i).map((id,j)=>[j,goalTarget(i,j)+' — '+statLabel(id)]),'evoBranch=Number(this.value);render()'))+'<small class="block">'+safe(identityText(i,1,identities(i)[branch]))+'</small>':'')""")
edit("(!g?evoBranch:evoTrait)", "(!g?branch:evoTrait)")
# Preserve runtime class rules; prevent alternate class selection via direct calls.
edit("if(Slots.isPilot(i))return false;if(s.running||!Number.isInteger(j)||j<0||j>2)return;initNatural(i);", "if(Slots.isPilot(i))return false;if(s.running||!Number.isInteger(j)||j<0||j>2)return;if(Slots.catalog(i)&&(!pilotPaused()||(!i.grade&&j!==Slots.catalogClassIndex(i))))return false;initNatural(i);")
# Full gear has a transactional acquisition/equip path and explicit unequip.
edit("function armorPart(i){return Slots.part(i)}function equipArmor(j){if(Training.active(s))return;", """function armorPart(i){return Slots.part(i)}
const CATALOG_ARMOR_PRICE=100; // same existing ordinary armor merchant price; temporary acquisition fixture
function buyCatalogArmor(id){
 const p=Slots.catalogById(id);if(!p||!s.chosen||!pilotPaused()||!Slots.gate(s,'armor-'+p.slot)||s.gold<CATALOG_ARMOR_PRICE)return false;
 return checkpointChange(()=>{const x=item(p.name,'armor');x.part=({head:'Head',torso:'Torso',legs:'Legs',hands:'Hands',feet:'Feet'})[p.slot];x.armorDesignId=id;s.gold-=CATALOG_ARMOR_PRICE;s.items.push(x);s.selected=s.items.length-1;bagView=true;detailPage='Overview';log('Acquired '+itemLabel(x))})
}
function equipCatalogArmor(j){
 const i=s.items[j];if(!Slots.catalog(i)||!pilotPaused()||!Slots.gate(s,Slots.slotFor(i)))return false;
 return checkpointChange(()=>{const slot=Slots.slotFor(i);s.equipped=s.equipped.filter(k=>Slots.slotFor(s.items[k])!==slot);s.equipped.push(j);s.hp=Math.min(s.hp,vit());bagView=false;clearRate()})
}
function unequipCatalogArmor(j){
 if(!Slots.catalog(s.items[j])||!s.equipped.includes(j)||!pilotPaused())return false;
 return checkpointChange(()=>{s.equipped=s.equipped.filter(k=>k!==j);s.hp=Math.min(s.hp,vit());bagView=true;clearRate()})
}
function equipArmor(j){if(Slots.catalog(s.items[j]))return equipCatalogArmor(j);if(Training.active(s))return;""")
# Merchant keeps old generic armor and pilots; all nine sets use new picker.
edit("['Materials','Equipment','Training & ability coins','Armor workshop','Tier II forge']", "['Materials','Equipment','Tier I armor','Training & ability coins','Armor workshop','Tier II forge']")
edit("}else if(shopSection==='Armor workshop')body=pilotShopUI();", "}else if(shopSection==='Tier I armor')body=catalogArmorShopUI();\n else if(shopSection==='Armor workshop')body=pilotShopUI();")
edit("function merchantUI(){", """let armorShopSet='';
function catalogArmorShopUI(){
 const sets=Slots.data.sets.filter(q=>q.generation===1);
 if(!sets.some(q=>q.id===armorShopSet))armorShopSet=sets[0].id;
 const set=sets.find(q=>q.id===armorShopSet),pieces=set.members.map(id=>Slots.catalogById(id));
 if(!pieces.some(p=>p.id===shopItem))shopItem=pieces[0].id;
 const p=Slots.catalogById(shopItem),slot=Slots.data.slots.find(x=>x.id==='armor-'+p.slot),unlocked=Slots.gate(s,slot.id),can=s.chosen&&unlocked&&pilotPaused()&&s.gold>=CATALOG_ARMOR_PRICE;
 return '<h3>Tier I armor</h3>'+selectField('Armor set',armorShopSet,sets.map(q=>[q.id,armorSetTitle(q)+' — '+q.weight]),"armorShopSet=this.value;shopItem='';render()")+selectField('Armor piece',p.id,pieces.map(q=>[q.id,armorFormTitle(q.id,0,q.name)]),'shopItem=this.value;render()')+
 '<div class="entry"><div><b>'+safe(armorFormTitle(p.id,0,p.name))+'</b><small>'+safe(p.weight)+' · '+safe(Slots.labels[slot.id])+' · Common</small><small>'+CATALOG_ARMOR_PRICE+'g · '+(unlocked?'Slot unlocked':'Unlock at lifetime floor '+slot.gate)+'</small></div><button '+(can?'':'disabled')+' onclick="buyCatalogArmor('+safe(JSON.stringify(p.id))+')">Buy · '+CATALOG_ARMOR_PRICE+'g</button></div>'+
 '<small class="block">Temporary access for progression testing. Pause combat to buy or equip. Common through Unique use existing armor rules; future grades and individual set effects are not active.</small>';
}
function merchantUI(){""")
edit("Only nine marked pilot pieces can be acquired. No set bonuses or collection rewards.", "All nine Tier I sets can be acquired through Merchant → Tier I armor. Common through Unique are playable; later grades and tiers are design-only. No set bonuses or collection rewards.")
edit("(tierArmorGrade===0&&Object.hasOwn(Slots.data.pilots,id)?'Pilot':'Design only')", "(tierArmorGrade<=4?'Playable · '+(Slots.gate(s,'armor-'+Slots.catalogById(id).slot)?'slot unlocked':'slot locked'):'Design only')")
edit("Helmets and gloves use recovered pilot costs; boots use the temporary floor-35 trial. Pause before acquisition.", "Legacy bounded pilot items, preserved separately from full Tier I armor. Helmets and gloves retain recovered costs; boots retain the floor-35 trial. Pause before acquisition.")
# Armor line display and slot details; equip/unequip action appears on ordinary armor Overview.
edit("${i.cat==='armor'?`<button onclick=\"equipArmor(${s.selected})\">Equip ${armorPart(i)}</button>`:''}", """${i.cat==='armor'?(Slots.catalog(i)?`<button ${pilotPaused()?'':'disabled'} onclick="${s.equipped.includes(s.selected)?'unequipCatalogArmor':'equipCatalogArmor'}(${s.selected})">${s.equipped.includes(s.selected)?'Unequip':'Equip'} ${armorPart(i)}</button>`:`<button onclick="equipArmor(${s.selected})">Equip ${armorPart(i)}</button>`):''}""")
edit("function compactIdentity(i){const needed=needsIdentityChoice(i),ids=identities(i);", "function compactIdentity(i){const needed=needsIdentityChoice(i),ids=identities(i);")
# Replace the regular gear heading only, preserving legacy presentations.
edit("${gradeNames[i.grade]}</span> <span class=\"sp-badge\">", "${gradeNames[i.grade]}${Slots.catalog(i)?' · '+safe(Slots.catalogClass(i))+' · '+safe(armorPart(i)):''}</span> <span class=\"sp-badge\">")
edit("13 slots · future designs included","13 slots · all Tier I armor included")
# Preserve canonical approved item labels; identify the legacy bounded item by its status.
edit("${grade} · ${role}${masteryRank(x)?", "${grade} · ${role}${Slots.isPilot(x)?' · Pilot':''}${masteryRank(x)?")
# Version label and metadata.
assert s.count("0.5.0-alpha.4")==2
s=s.replace("0.5.0-alpha.4","0.5.0-alpha.5")
(here/'index.html').write_text(s)
(here/'version.json').write_text(json.dumps({'version':'0.5.0-alpha.5','revision':0,'saveSchema':30012,'channel':'playtest'},separators=(',',':'))+'\n')
