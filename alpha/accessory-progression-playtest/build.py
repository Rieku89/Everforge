from pathlib import Path
import json, hashlib, shutil
P=Path(__file__).parent; parent=P.parent/'armor-set-playtest'; s=(parent/'index.html').read_text()
assert hashlib.sha1(b'blob '+str(len(s.encode())).encode()+b'\0'+s.encode()).hexdigest()=='dd7c7e82eed28457c2c8244f9ef9ce042a5eca24'
def edit(a,b):
 global s
 n=s.count(a)
 if n!=1: raise ValueError((n,a[:180]))
 s=s.replace(a,b,1)
def many(a,b,n):
 global s
 assert s.count(a)==n,(s.count(a),a)
 s=s.replace(a,b)
src=P.parents[1]/'design/reconstruction/2027-01-01/tier-i/CATALOG.json'
if not src.exists():src=P.parents[1]/'work/rename/tier-i/CATALOG.json'
d=json.loads(src.read_text())['accessories']
assert len(d)==18
fx=[('Gold',5,2,'% gold'),('Materials',5,2,'% ordinary material quantity'),('ABS',5,2,'% weapon EXP'),('offense',3,1,' base attack'),('recovery',2,1,' HP per kill'),('night',5,2,' min offline'),('ward',3,1,' magic defense'),('health',5,2,' max HP'),('crit',2,1,' pp critical chance'),('road',5,2,' min offline'),('farm',2,1,' pp direct material chance'),('ArmorXP',5,2,'% armor EXP'),('invoke',2,1,' pp eligible critical chance'),('opening',5,2,'% opening hit damage'),('weak',5,2,'% weaker hybrid identity contribution'),('craft',5,2,'% ordinary refinement conservation'),('donor',5,2,'% early secondary weapon EXP'),('delicate',8,2,'% accessory refinement conservation')]
order='RAC TB'.replace(' ','')
rows=[]
for letter in order:
 for x in [a for a in d if a['catalog_id'].split('-')[2]==letter]:
  rows.append(x)
assert [a['catalog_id'].split('-')[2] for a in rows]==list('RRRRRRAAAC CCTTTBBB'.replace(' ',''))
for a,(key,base,step,unit) in zip(rows,fx):
 a.update(effect_key=key,base=base,step=step,unit=unit,material={'ring':'CopperDust','amulet':'PolishedQuartz','cloak':'Fabric','talisman':'Fiber','brooch':'CopperDust'}[a['category']],gate={'ring':20,'amulet':45,'cloak':50,'talisman':55,'brooch':60}[a['category']])
(P/'accessory-runtime-registry.json').write_text(json.dumps(rows,indent=2,ensure_ascii=False)+'\n')
# Slot registry loaded inside module; no new account fields necessary.
edit("const data=require('./armor-runtime-registry.json');","const data=require('./armor-runtime-registry.json');\nconst accessories="+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+";\nconst namedById=Object.fromEntries(accessories.map(a=>[a.catalog_id,a]));\nfunction named(i){return i&&Object.hasOwn(namedById,i.accessoryDesignId)?namedById[i.accessoryDesignId]:null}\nfunction namedSlot(a){return 'accessory-'+(a.category==='ring'?'ring-1':a.category)}\nfor(const q of data.slots){const g={'accessory-ring-2':40,'accessory-amulet':45,'accessory-cloak':50,'accessory-talisman':55,'accessory-brooch':60}[q.id];if(g){q.released=true;q.gate=g;q.rule='Temporary lifetime floor gate'}}\n")
edit("if(i.cat==='accessory')return 'accessory-ring-1';", "if(i.cat==='accessory')return named(i)?namedSlot(named(i)):'accessory-ring-1';")
edit("let weapons=0;const map={};for(const j of list){const i=s.items[j],id=i.cat==='weapon'?'weapon-'+(++weapons===1?'primary':weapons===2?'secondary':'invalid'):slotFor(i);","let weapons=0,rings=0;const map={},signatures=new Set();for(const j of list){const i=s.items[j],a=named(i),base=slotFor(i),id=i.cat==='weapon'?'weapon-'+(++weapons===1?'primary':weapons===2?'secondary':'invalid'):base==='accessory-ring-1'?'accessory-ring-'+(++rings):base;if(a){if(signatures.has(a.catalog_id))throw Error('Duplicate signature');signatures.add(a.catalog_id)}if(id==='accessory-ring-2'&&!a)throw Error('Legacy ring belongs in Ring I');")
edit("if((isPilot(i)||catalog(i))&&!gate(s,id))throw Error('Armor slot before actual lifetime gate');","if((isPilot(i)||catalog(i)||i.cat==='accessory')&&!gate(s,id))throw Error('Equipment slot before actual lifetime gate');")
# Legacy existing saves can contain generic ring before gate? previous runtime permitted invalid crafted ring only from data; actual F20 always. Legacy historical prestige lifetime may be >=20.
edit(" for(const i of s.items){\n  if(i.armorDesignId!==undefined){"," for(const a of accessories){const n=s.materials[a.signature_ingredient_id];if(n!==undefined&&(!whole(n)||!gate(s,namedSlot(a))))throw Error('Invalid signature stock')}\n for(const i of s.items){\n  if(i.refinementSavings!==undefined&&(!i.refinementSavings||Array.isArray(i.refinementSavings)||Object.entries(i.refinementSavings).some(([k,n])=>!['Attack','Flame','Lightning','Chill','Beast','Smash','Cyclone','Exorcism','Vitality','Defense','Ward','Endurance','Gold','Materials','ABS','ArmorXP','AccessoryXP'].includes(k)||!whole(n)||!whole(i.refinement?.[k],1,100000))))throw Error('Invalid refinement savings');\n  if(i.accessoryDesignId!==undefined){const a=named(i);if(!a||i.name!==a.approved_name||i.cat!=='accessory'||!gate(s,namedSlot(a))||!whole(i.grade,0,4)||!whole(i.level,0,10+i.grade*5)||!whole(i.sp)||!Number.isFinite(i.xp)||i.xp<0||i.armorDesignId!==undefined||i.gearCatalogId!==undefined||i.family!==undefined||!i.stats||Array.isArray(i.stats)||Object.entries(i.stats).some(([k,n])=>!['Gold','Materials','ABS','ArmorXP','AccessoryXP'].includes(k)||!Number.isFinite(n)||n<0)||(i.grade?!['Gold','Materials','ABS'].includes(i.identity):i.identity!==undefined)||i.identityPending!==undefined||i.rarityTrial!==undefined)throw Error('Invalid named accessory');for(const g of [2,3,4])if(g<=i.grade&&!whole(i.traits?.[g],0,2))throw Error('Accessory trait missing');continue}\n  if(i.armorDesignId!==undefined){")
edit("module.exports={data,labels,lifetime","module.exports={data,accessories,namedById,named,namedSlot,labels,lifetime")
edit("30013,CAP=1000","30014,CAP=1000")
edit("function fromIntegrated(x){\n","function fromIntegrated(x){\n if(x.items?.some(i=>i.accessoryDesignId!==undefined||i.refinementSavings!==undefined)||Object.keys(x.materials||{}).some(k=>k.startsWith('EF-ING-')))throw Error('New accessories not supported in older export');\n if(x.version===30013){const s=clone(x);s.version=VERSION;return validate(s)}\n")
edit("[30010,30011,30012].includes(s.version)?fromIntegrated(s)","[30010,30011,30012,30013].includes(s.version)?fromIntegrated(s)")
# locate import version condition dynamically
import re
print('versions',[(m.start(),s[m.start()-50:m.start()+80]) for m in re.finditer('30012',s) if 'version' in s[m.start()-100:m.start()+100]][-10:])
edit("if(lastRaw&&JSON.parse(lastRaw).version===30012)localStorage.setItem(Account.KEY+'-pre-set-30012',lastRaw);","if(lastRaw&&JSON.parse(lastRaw).version===30012)localStorage.setItem(Account.KEY+'-pre-set-30012',lastRaw);\n  if(lastRaw&&JSON.parse(lastRaw).version===30013)localStorage.setItem(Account.KEY+'-pre-accessory-30013',lastRaw);")
edit("function exportPreSet(){","function exportPreAccessory(){const raw=localStorage.getItem(Account.KEY+'-pre-accessory-30013');if(raw)downloadRaw(raw,'everforge-pre-accessories-alpha6-save.json')}\nfunction exportPreSet(){")
edit("${localStorage.getItem(Account.KEY+'-pre-set-30012')?", """${localStorage.getItem(Account.KEY+'-pre-accessory-30013')?'<button onclick="exportPreAccessory()">Export pre-accessories alpha.6 backup</button>':''}${localStorage.getItem(Account.KEY+'-pre-set-30012')?""")
# rank-specific signatures, no signature branch replacement
edit('i.name="Greater "+i.name;', 'if(!Slots.named(i))i.name="Greater "+i.name;')
edit("i.name=ringBranches[j]+' Ring'","if(!Slots.named(i))i.name=ringBranches[j]+' Ring'")
edit("['Merchant Ring','Prospector Ring','Scholar Ring']}function migrateIdentity","(Slots.named(i)?['Gold training','Materials training','Weapon EXP training']:['Merchant Ring','Prospector Ring','Scholar Ring'])}function migrateIdentity")
# no extra Common gold for named items; ordinary bonuses use max for all equipped, fixed signature applied via max with ordinary.
edit("!r.grade&&k==='Gold'?3:0","!r.grade&&k==='Gold'&&!Slots.named(r)?3:0")
edit("function bonus(k){let r=gear().find(i=>i.cat==='accessory');return r?ringBonus(r,k):0}", """function signatureValue(i){const a=Slots.named(i);return a?a.base+a.step*i.grade:0}
function signature(k){return Math.max(0,...gear().filter(i=>Slots.named(i)?.effect_key===k).map(signatureValue))}
function bonus(k){return Math.max(signature(k),0,...gear().filter(i=>i.cat==='accessory').map(i=>ringBonus(i,k)))}
function critChance(w){return Math.min(1,.05+effect(w,'Critical')/100+(signature('crit')+(effect(w,'Critical')>0?signature('invoke'):0))/100)}
function disciplineContribution(w,k){const v=identityContribution(w,k),max=Math.max(...['Smash','Beast','Exorcism'].map(k=>identityContribution(w,k)));return v>0&&v<max?Math.min(max,v*(1+signature('weak')/100)):v}
function openingFactor(e){const first=e.accessoryFirstHitSpent===false;e.accessoryFirstHitSpent=true;return first?1+signature('opening')/100:1}
""")
edit("function vit(){return 125+","function vit(){return signature('health')+125+")
edit("function defense(magic){return setBonus","function defense(magic){return (magic?signature('ward'):0)+setBonus")
edit("function recovery(w,e){return setBonus","function recovery(w,e){return signature('recovery')+setBonus")
edit("function capSeconds(){return 60*setBonus","function capSeconds(){return 60*Math.min(30,signature('night')+signature('road'))+60*setBonus")
edit("mat:m[5],boss:b};rememberEnemy","mat:m[5],boss:b,accessoryFirstHitSpent:false};rememberEnemy")
edit("a=setBonus('attack')+f.base","a=signature('offense')+setBonus('attack')+f.base")
edit("*(1+(identityContribution(w,k)))","*(1+disciplineContribution(w,k))")
many("(.05+effect(w,'Critical')/100)","critChance(w)",2)
edit("Math.random()<.05+effect(w,'Critical')/100?1.5:1)","Math.random()<critChance(w)?1.5:1)*openingFactor(e)")
edit("if(Math.random()<.45*fortune)drop(e.mat,true);","if(Math.random()<Math.min(1,.45*fortune+(s.mode==='farm'&&actualFarmable(s.floor)?signature('farm')/100:0)))drop(e.mat,true);")
edit("e.xp*allocationWeight(i)*(1+bonus('ABS')/100)","e.xp*allocationWeight(i)*(1+bonus('ABS')/100)*(1+(i===weapons()[1]&&i.level<5?signature('donor')/100:0))")
edit("i.gearCatalogId,i.armorDesignId,Slots.isPilot(i)?i.level:null","i.gearCatalogId,i.armorDesignId,i.accessoryDesignId,Slots.isPilot(i)?i.level:null")
# material savings deterministic exact actual spend; max overlapping, discount only ordinary refinement materials.
edit("function refinePlan(i,k,n=refineQty){","function discountedRefineRange(i,rank,count){const c=refineRange(rank,count),p=Math.min(20,Math.max(signature('craft'),i.cat==='accessory'?signature('delicate'):0))/100;const saved=Math.floor(refineTotals(rank+count).mat*p)-Math.floor(refineTotals(rank).mat*p);return {...c,mat:c.mat-saved,saved}}\nfunction refinePlan(i,k,n=refineQty){")
edit("cost=refineRange(rank,mid);","cost=discountedRefineRange(i,rank,mid);")
edit("let cost=refineRange(rank,lo);","let cost=discountedRefineRange(i,rank,lo);")
edit("(i.refinement||={})[m[0]]=p.rank;save();","(i.refinement||={})[m[0]]=p.rank;if(p.saved)(i.refinementSavings||={})[m[0]]=(i.refinementSavings?.[m[0]]||0)+p.saved;save();")
edit("Math.floor(refineTotals(refinementRank(i,m[0])).mat/2)","Math.floor(Math.max(0,refineTotals(refinementRank(i,m[0])).mat-(i.refinementSavings?.[m[0]]||0))/2)")
# named accessory equip; deterministic placement of rings; Ring II can't stand alone; avoid replacing other accessories.
a=s.index('function equipRing(j){'); b=s.index('function buyWeapon',a)
edit(s[a:b],"""function buySignature(id){const a=Slots.namedById[id];if(!Object.hasOwn(Slots.namedById,id)||!pilotPaused()||!s.chosen||!Slots.gate(s,Slots.namedSlot(a))||s.gold<100)return false;return checkpointChange(()=>{s.gold-=100;s.materials[a.signature_ingredient_id]=(s.materials[a.signature_ingredient_id]||0)+1})}
function craftAccessory(id){const a=Slots.namedById[id];if(!Object.hasOwn(Slots.namedById,id)||!pilotPaused()||!s.chosen||!Slots.gate(s,Slots.namedSlot(a))||s.gold<100||(s.materials[a.signature_ingredient_id]||0)<1||(s.materials[a.material]||0)<2)return false;return checkpointChange(()=>{s.gold-=100;s.materials[a.signature_ingredient_id]--;s.materials[a.material]-=2;const i=item(a.approved_name,'accessory');i.accessoryDesignId=id;s.items.push(i);s.selected=s.items.length-1;bagView=true;detailPage='Overview';log('Crafted '+a.approved_name)})}
function equipAccessory(j,which=1){const i=s.items[j],a=Slots.named(i);if(!pilotPaused()||i?.cat!=='accessory'||!Slots.gate(s,a?Slots.namedSlot(a):'accessory-ring-1')||s.equipped.includes(j))return false;const m=Slots.loadout(s,s.equipped),base=Slots.slotFor(i),ring=base==='accessory-ring-1',target=ring?'accessory-ring-'+which:base;if(!Slots.gate(s,target)||ring&&(![1,2].includes(which)||which===2&&(!a||m['accessory-ring-1']===undefined)))return false;
 const old=m[target],other=ring?m['accessory-ring-'+(which===1?2:1)]:undefined;if(a&&other!==undefined&&Slots.named(s.items[other])?.catalog_id===a.catalog_id)return false;
 return checkpointChange(()=>{if(old!==undefined)s.equipped[s.equipped.indexOf(old)]=j;else s.equipped.push(j);s.hp=Math.min(s.hp,vit());bagView=false;clearRate()})}
function equipRing(j){return equipAccessory(j,1)}
function unequipAccessory(j){const i=s.items[j];if(!pilotPaused()||i?.cat!=='accessory'||!s.equipped.includes(j))return false;return checkpointChange(()=>{s.equipped=s.equipped.filter(k=>k!==j);s.hp=Math.min(s.hp,vit());bagView=true;clearRate()})}
function accessoryDetail(i){const a=Slots.named(i),j=s.selected,active=s.equipped.includes(j),ring=Slots.slotFor(i)==='accessory-ring-1',m=Slots.loadout(s,s.equipped),paused=pilotPaused(),button=(slot,label)=>'<button '+(!paused||active||!Slots.gate(s,slot)||slot==='accessory-ring-2'&&m['accessory-ring-1']===undefined?'disabled':'')+' onclick="equipAccessory('+j+','+(slot.endsWith('-2')?2:1)+')">'+label+'</button>';return '<div class="ability">'+(a?'<b>'+safe(a.ability_name||a.mechanical_function)+'</b><small class="block">'+safe(a.mechanical_function)+' · +'+signatureValue(i)+safe(a.unit)+' · fixed signature, temporary values</small><small>Signature: '+safe(a.signature_ingredient_approved_label)+'</small>':'<b>Legacy ring</b>')+'<div class="actions">'+(active?'<button '+(!paused?'disabled':'')+' onclick="unequipAccessory('+j+')">Unequip</button>':ring?button('accessory-ring-1','Equip Ring I')+(a?button('accessory-ring-2','Equip Ring II'):''):button(Slots.slotFor(i),'Equip '+safe(Slots.labels[Slots.slotFor(i)])))+'</div><small>Ordinary accessory stats use the strongest equipped value per stat; fixed signatures cannot be duplicated.</small></div>'}
""")
edit("""${i.cat==='accessory'?\`<button ${s.equipped.includes(s.selected)?'disabled':''} onclick="equipRing(${s.selected})">Equip ring</button><p><small>Ring bonuses: ${accessoryKeys.map(k=>statLabel(k)+' '+(Number(ringBonus(i,k).toFixed(2)))+'%').join(' · ')}</small></p>\`:''}""".replace('\\`','`'),"""${i.cat==='accessory'?accessoryDetail(i):''}""")
edit("'Materials','Equipment','Tier I armor','Training & ability coins'","'Materials','Equipment','Tier I armor','Tier I accessories','Training & ability coins'")
edit("else if(shopSection==='Armor workshop')body=pilotShopUI();","else if(shopSection==='Tier I accessories')body=accessoryShopUI();\n else if(shopSection==='Armor workshop')body=pilotShopUI();")
edit("function merchantUI(){","""let accessoryShopCategory='ring',accessoryShopId='';
function accessoryShopUI(){const list=Slots.accessories.filter(a=>a.category===accessoryShopCategory),a=list.find(a=>a.catalog_id===accessoryShopId)||list[0];if(!a)return '';const id=a.catalog_id,stock=s.materials[a.signature_ingredient_id]||0,unlocked=Slots.gate(s,Slots.namedSlot(a)),paused=pilotPaused()&&s.chosen,ordinary=s.materials[a.material]||0;
return '<h3>Tier I accessories</h3><small class="block">Temporary shop sources and recipes. Pause to craft. Original regional source classes retained for later.</small>'+selectField('Accessory slot',accessoryShopCategory,['ring','amulet','cloak','talisman','brooch'].map(k=>[k,k]),'accessoryShopCategory=this.value;accessoryShopId="";render()')+selectField('Design',id,list.map(x=>[x.catalog_id,x.approved_name]),'accessoryShopId=this.value;render()')+'<div class="ability"><b>'+safe(a.approved_name)+'</b><small class="block">'+safe(a.ability_name||a.mechanical_function)+' · '+safe(a.mechanical_function)+'</small><small class="block">'+(unlocked?'Slot unlocked':'Unlock at lifetime floor '+a.gate)+'</small><small class="block">'+safe(a.signature_ingredient_approved_label)+' · '+stock+' owned · original source: '+safe(a.signature_source_class)+'</small><button '+(!unlocked||!paused||s.gold<100?'disabled':'')+' onclick="buySignature(\\''+id+'\\')">Buy signature · 100g</button><small class="block">Recipe: 1 signature + 2 '+a.material+' ('+ordinary+' owned) + 100g</small><button '+(!unlocked||!paused||s.gold<100||stock<1||ordinary<2?'disabled':'')+' onclick="craftAccessory(\\''+id+'\\')">Craft Common · 100g</button></div>'}
function merchantUI(){""")
edit('54 future designs · Ring I only in gameplay','54 designs · 18 Tier I playable')
edit('Design only — not obtainable; no recipe or numeric effect assigned.',"""'+(x.generation===1?'Playable · temporary crafting and signature values.':'Design only — not obtainable.')+'""")
edit('Design archive only. Ring I: actual lifetime floor 20; Copper Ring remains 100 gold at the merchant. Other slots are reserved.','Tier I playable via Merchant → Tier I accessories. Ring I 20 · Ring II 40 · Amulet 45 · Cloak 50 · Talisman 55 · Brooch 60. Tier II–III are design-only.')
# UI display approved name and correct ingredient in design catalog.
edit("safe(x.signature.displayName)","safe(Slots.namedById[x.id]?.signature_ingredient_approved_label||x.signature.displayName)")
edit("Proposed ability: ","Signature ability: ")
edit("i.slotType!==undefined||i.armorDesignId!==undefined))throw Error('New catalog records", "i.slotType!==undefined||i.armorDesignId!==undefined||i.accessoryDesignId!==undefined||i.refinementSavings!==undefined))throw Error('New catalog records")
# version number all references (one or many)
edit('x.version===30011||x.version===30012))candidate','x.version===30011||x.version===30012||x.version===30013))candidate')
s=s.replace('0.5.0-alpha.6','0.5.0-alpha.7').replace('alpha.6</span>','alpha.7</span>')
# import list inspect and expand
for q in ['[30002,30003,30004,30005,30006,30007,30008,30009,30010,30011,30012]','[30010,30011,30012]']:
 if q in s: s=s.replace(q,q[:-1]+',30013]')
# Explicit independent Ring II index, carried into presets. Unsetting Ring I does not shift Ring II.
edit("function loadout(s,list){","function loadout(s,list,ring2=s.ring2){")
edit("let weapons=0,rings=0;","let weapons=0;")
edit("base==='accessory-ring-1'?'accessory-ring-'+(++rings):base","base==='accessory-ring-1'?(j===ring2?'accessory-ring-2':'accessory-ring-1'):base")
edit(" loadout(s,s.equipped);\n if(s.presets!==undefined)"," if(s.ring2!==undefined&&(!whole(s.ring2,0,s.items.length-1)||!s.equipped.includes(s.ring2)||named(s.items[s.ring2])?.category!=='ring'))throw Error('Invalid Ring II assignment');\n loadout(s,s.equipped);\n if(s.presetRing2!==undefined&&(!s.presetRing2||Array.isArray(s.presetRing2)||Object.entries(s.presetRing2).some(([k,j])=>!whole(j,0,s.items.length-1)||!s.presets?.[k]?.includes(j)||named(s.items[j])?.category!=='ring')))throw Error('Invalid preset Ring II assignment');\n if(s.presets!==undefined)")
edit("for(const p of Object.values(s.presets)){if(!Array.isArray(p))throw Error('Invalid preset');if(p.length)loadout(s,p)}","for(const [k,p] of Object.entries(s.presets)){if(!Array.isArray(p))throw Error('Invalid preset');if(p.length)loadout(s,p,s.presetRing2?.[k]??null)}")
edit("which===2&&(!a||m['accessory-ring-1']===undefined)","which===2&&!a")
edit("else s.equipped.push(j);s.hp=Math.min(s.hp,vit());bagView=false;clearRate()})}\nfunction equipRing","else s.equipped.push(j);if(target==='accessory-ring-2')s.ring2=j;s.hp=Math.min(s.hp,vit());bagView=false;clearRate()})}\nfunction equipRing")
edit("s.equipped=s.equipped.filter(k=>k!==j);s.hp=Math.min(s.hp,vit());bagView=true;clearRate()})}\nfunction accessoryDetail","s.equipped=s.equipped.filter(k=>k!==j);if(s.ring2===j)delete s.ring2;s.hp=Math.min(s.hp,vit());bagView=true;clearRate()})}\nfunction accessoryDetail")
edit("||slot==='accessory-ring-2'&&m['accessory-ring-1']===undefined","")
edit("s.presets[n]=[...s.equipped];(s.presetStrategies","s.presets[n]=[...s.equipped];if(s.ring2!==undefined)(s.presetRing2||={})[n]=s.ring2;else if(s.presetRing2)delete s.presetRing2[n];(s.presetStrategies")
edit("try{Slots.loadout(s,p)}catch(e)","try{Slots.loadout(s,p,s.presetRing2?.[n]??null)}catch(e)")
edit("s.equipped=[...p];s.strategy=","s.equipped=[...p];if(s.presetRing2?.[n]!==undefined)s.ring2=s.presetRing2[n];else delete s.ring2;s.strategy=")
edit("for(let p of Object.values(s.presets||{})){if(p.includes(j))p.length=0;else for(let n=0;n<p.length;n++)if(p[n]>j)p[n]--}","for(let [name,p] of Object.entries(s.presets||{})){if(p.includes(j)){p.length=0;if(s.presetRing2)delete s.presetRing2[name]}else {for(let n=0;n<p.length;n++)if(p[n]>j)p[n]--;if(s.presetRing2?.[name]>j)s.presetRing2[name]--}}if(s.ring2>j)s.ring2--;")
edit("if(x.items?.some(i=>i.accessoryDesignId!==undefined","if(x.ring2!==undefined||x.presetRing2!==undefined||x.items?.some(i=>i.accessoryDesignId!==undefined")
edit("if(Slots.catalog(i))return armorFormTitle(i.armorDesignId,g,i.name);","if(Slots.named(i))return itemLabel(i)+' · '+gradeNames[g];\n if(Slots.catalog(i))return armorFormTitle(i.armorDesignId,g,i.name);")
edit("Ordinary accessory stats use the strongest equipped value per stat; fixed signatures cannot be duplicated.</small></div>'","Ordinary accessory stats use the strongest equipped value per stat; fixed signatures cannot be duplicated.</small><small class=\"block\">Ordinary bonuses: '+accessoryKeys.map(k=>statLabel(k)+' '+Number(ringBonus(i,k).toFixed(2))+'%').join(' · ')+'</small></div>'")
(P/'index.html').write_text(s)
for n in ['assets','manifest.json','slots.css']:
 src=parent/n; dst=P/n
 if src.is_dir():shutil.copytree(src,dst,dirs_exist_ok=True)
 else:shutil.copy2(src,dst)
(P/'version.json').write_text(json.dumps(dict(version='0.5.0-alpha.7',revision=0,saveSchema=30014,channel='playtest'))+'\n')
