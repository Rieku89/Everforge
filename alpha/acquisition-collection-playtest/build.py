from pathlib import Path
import re,json,hashlib
P=Path(__file__).parent; parent=P.parent/'prestige-legacy-playtest'
s=(parent/'index.html').read_text()
assert hashlib.sha1(b'blob '+str(len(s.encode())).encode()+b'\0'+s.encode()).hexdigest()=='e2cc7b0eec7654e0234bb19a7035647a933a526f'
def edit(a,b):
 global s
 assert s.count(a)==1,(s.count(a),a[:120]);s=s.replace(a,b,1)
d=json.loads(re.search(r'const TierDisplay=(\{[^\n]*\});',s).group(1))
weapon={k:v['id'] for k,v in d['weapons'].items()}
module=r'''
'use strict';
const Slots=require('./slots.cjs'),Tier=require('./tier2.cjs');
const weaponIds=__WEAPONS__;
const groups=[
 {id:'t1-weapon',label:'Tier I weapons',thresholds:[5,25,75,150],mat:'Ore'},
 {id:'t1-armor',label:'Tier I armor',thresholds:[5,25,100,405],mat:'Fabric'},
 {id:'t1-accessory',label:'Tier I accessories',thresholds:[3,9,18,90],mat:'CopperDust'},
 {id:'guardian',label:'Guardian gear',thresholds:[1,5,15],mat:'Plating'},
 {id:'t2-weapon',label:'Tier II weapons',thresholds:[1,9,27,117],mat:'Ore'}
];
const defs=Object.create(null);
function add(id,group){if(Object.hasOwn(defs,id))throw Error('Duplicate collection identity');defs[id]=group}
for(const id of Object.values(weaponIds))add(id,'t1-weapon');
for(const p of Slots.data.pieces.filter(p=>p.generation===1))for(let g=0;g<=8;g++)add(p.id+'|'+g,'t1-armor');
for(const a of Slots.accessories)for(let g=0;g<=4;g++)add(a.catalog_id+'|'+g,'t1-accessory');
for(const a of Slots.acquisition.gear)add(a.id,'guardian');
for(const r of Tier.roots){add(r.id+'.base.g00','t2-weapon');for(const b of r.branches)for(const f of b.forms)if(f.grade<=4)add(f.id,'t2-weapon')}
const groupById=Object.fromEntries(groups.map(g=>[g.id,g]));
const totals=Object.fromEntries(groups.map(g=>[g.id,Object.values(defs).filter(x=>x===g.id).length]));
if(JSON.stringify(Object.values(totals))!==JSON.stringify([150,405,90,15,117]))throw Error('Unexpected released collection counts');
const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
const whole=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const blank=()=>({schema:1,discovered:{},claimed:{}});
const blankSalvage=()=>({schema:1,kills:0,issued:0,pending:{}});
function key(i){if(Slots.guardian(i))return i.guardianDesignId;if(Tier.isTier2(i))return Tier.form(i)?.id;if(i.cat==='weapon')return weaponIds[[i.family,i.grade===0?'base':i.identity,i.grade].join('|')];if(Slots.catalog(i))return i.armorDesignId+'|'+i.grade;if(Slots.named(i))return i.accessoryDesignId+'|'+i.grade;return null}
function capture(s){if(!s.chosen)return s.gearCollection;const a=s.gearCollection||blank(),discovered={...a.discovered};for(const i of s.items){const id=key(i);if(Object.hasOwn(defs,id))discovered[id]=true}return {schema:1,discovered,claimed:{...a.claimed}}}
function count(a,id){return Object.keys(a?.discovered||{}).filter(k=>defs[k]===id).length}
function milestone(id,n){const g=groupById[id];if(!Object.hasOwn(groupById,id)||!g.thresholds.includes(n))return null;const k=g.thresholds.indexOf(n)+1;return {id:id+':'+n,group:id,threshold:n,gold:25*k,mat:g.mat,qty:2*k}}
function recipe(p){if(!p||p.generation!==1||!['Crafted','Damaged'].includes(p.acquisition))return null;const pair={light:['Fabric','Fiber'],medium:['Leather','Fabric'],heavy:['Plating','Leather']}[p.weight];if(!pair)return null;const damaged=p.acquisition==='Damaged';return {gold:damaged?25:40,materials:{[pair[0]]:damaged?2:['torso','legs'].includes(p.slot)?3:2,[pair[1]]:2}}}
const damaged=id=>{const p=Slots.catalogById(id);return p&&p.generation===1&&p.acquisition==='Damaged'?p:null};
function validate(s){
 const a=s.gearCollection;
 if(a!==undefined){if(!record(a)||a.schema!==1||Object.keys(a).length!==3||!record(a.discovered)||!record(a.claimed))throw Error('Invalid equipment collection');
  for(const [id,v] of Object.entries(a.discovered))if(!Object.hasOwn(defs,id)||v!==true||defs[id]==='t2-weapon'&&!Tier.complete(s))throw Error('Invalid equipment discovery');
  for(const [id,v] of Object.entries(a.claimed)){const [g,n]=id.split(':'),m=milestone(g,Number(n));if(!m||m.id!==id||v!==true||count(a,g)<m.threshold)throw Error('Invalid collection reward')}
 }
 const l=s.armorRecovery,restored=s.items.filter(i=>i.restoredArmor!==undefined);
 if(l===undefined){if(restored.length)throw Error('Missing armor recovery ledger');return}
 if(!record(l)||l.schema!==1||Object.keys(l).length!==4||!whole(l.kills)||!whole(l.issued,0,Math.floor(l.kills/10))||!record(l.pending)||l.kills>(s.kills||0)||l.kills>0&&!Slots.actualClear(s,10))throw Error('Invalid armor recovery ledger');
 const serials=new Set();
 for(const [id,n] of Object.entries(l.pending)){if(!damaged(id)||!whole(n,1,l.issued)||serials.has(n))throw Error('Invalid damaged piece recovery');serials.add(n)}
 for(const i of restored){const n=i.restoredArmor;if(!damaged(i.armorDesignId)||Slots.guardian(i)||!whole(n,1,l.issued)||serials.has(n))throw Error('Invalid restored armor identity');serials.add(n)}
}
module.exports={groups,defs,totals,key,capture,count,milestone,recipe,damaged,blank,blankSalvage,validate};
'''.replace('__WEAPONS__',json.dumps(weapon,separators=(',',':')))
# load collection after account dependencies; lazy require
edit('},"./account.cjs":function(require,module,exports){','},"./collection.cjs":function(require,module,exports){'+module+'\n},"./account.cjs":function(require,module,exports){')
edit("VERSION=30017,CAP=1000","VERSION=30018,CAP=1000")
edit("const Tier=require('./tier2.cjs');\nconst supported","const Tier=require('./tier2.cjs'),Collection=require('./collection.cjs');\nconst supported")
edit("basic(s);Training.validate(s);Slots.validate(s);Tier.validate(s);","basic(s);Training.validate(s);Slots.validate(s);Tier.validate(s);Collection.validate(s);")
edit("function fromIntegrated(x){\n","function fromIntegrated(x){\n if(x.gearCollection!==undefined||x.armorRecovery!==undefined||x.items?.some(i=>i.restoredArmor!==undefined))throw Error('New collection or armor recovery state not supported in older export');\n if(x.version===30017){const s=clone(x);s.version=VERSION;return validate(s)}\n")
edit("function fromLegacy(raw,hash,bytes){\n const p=describeLegacySave(raw,hash,bytes),s=basic(JSON.parse(raw));","function fromLegacy(raw,hash,bytes){\n const p=describeLegacySave(raw,hash,bytes),s=basic(JSON.parse(raw));if(s.gearCollection!==undefined||s.armorRecovery!==undefined||s.items.some(i=>i.restoredArmor!==undefined))throw Error('Unsupported new collection fields');")
edit("function fromPilot(raw){\n const s=basic(JSON.parse(raw));","function fromPilot(raw){\n const s=basic(JSON.parse(raw));if(s.gearCollection!==undefined||s.armorRecovery!==undefined||s.items.some(i=>i.restoredArmor!==undefined))throw Error('Unsupported new collection fields');")
edit("[30010,30011,30012,30013,30014,30015,30016].includes(s.version)","[30010,30011,30012,30013,30014,30015,30016,30017].includes(s.version)")
edit("||x.version===30016))candidate","||x.version===30016||x.version===30017))candidate")
edit("Slots:load('./slots.cjs'),Tier:load('./tier2.cjs')","Slots:load('./slots.cjs'),Tier:load('./tier2.cjs'),Collection:load('./collection.cjs')")
edit("Training,Slots,Tier}=AlphaDomain","Training,Slots,Tier,Collection}=AlphaDomain")
# Capture legitimate form on every successful checkpoint, not on previews or uncommitted changes.
edit("const text=JSON.stringify({...s,savedAt:now,alphaRevision:rev});","const discovered=Collection.capture(s),next={...s,...(discovered?{gearCollection:discovered}:{}),savedAt:now,alphaRevision:rev};Collection.validate(next);const text=JSON.stringify(next);")
edit("if(lastRaw&&JSON.parse(lastRaw).version===30016)localStorage.setItem(Account.KEY+'-pre-prestige-30016',lastRaw);","if(lastRaw&&JSON.parse(lastRaw).version===30016)localStorage.setItem(Account.KEY+'-pre-prestige-30016',lastRaw);\n  if(lastRaw&&JSON.parse(lastRaw).version===30017)localStorage.setItem(Account.KEY+'-pre-collection-30017',lastRaw);")
edit("lastRaw=text;s.savedAt=now;s.alphaRevision=rev;return true","lastRaw=text;if(discovered)s.gearCollection=discovered;s.savedAt=now;s.alphaRevision=rev;return true")
edit("function exportPrePrestige(){","function exportPreCollection(){const raw=localStorage.getItem(Account.KEY+'-pre-collection-30017');if(raw)downloadRaw(raw,'everforge-pre-collection-alpha10-save.json')}\nfunction exportPrePrestige(){")
edit("${localStorage.getItem(Account.KEY+'-pre-prestige-30016')?","${localStorage.getItem(Account.KEY+'-pre-collection-30017')?'<button onclick=\"exportPreCollection()\">Export pre-collection alpha.10 backup</button>':''}${localStorage.getItem(Account.KEY+'-pre-prestige-30016')?")
# while rewards use current inventory snapshot, no inferred consumed history.
a=s.index('function buyCatalogArmor(id){');b=s.index('function equipCatalogArmor(j){',a)
s=s[:a]+r'''function namedArmorReady(p){return !!p&&!Object.hasOwn(Slots.guardianById,p.id)&&s.chosen&&pilotPaused()&&!guardianChallenge&&Slots.gate(s,'armor-'+p.slot)}
function createCatalogArmor(p,serial){const x=item(p.name,'armor');x.part=({head:'Head',torso:'Torso',legs:'Legs',hands:'Hands',feet:'Feet'})[p.slot];x.armorDesignId=p.id;if(serial!==undefined)x.restoredArmor=serial;s.items.push(x);s.selected=s.items.length-1;bagView=true;detailPage='Overview';log('Acquired '+itemLabel(x))}
function buyCatalogArmor(id){const p=Slots.catalogById(id);if(!namedArmorReady(p)||s.gold<CATALOG_ARMOR_PRICE)return false;return checkpointChange(()=>{s.gold-=CATALOG_ARMOR_PRICE;createCatalogArmor(p)})}
function recipeReady(r){return r&&s.gold>=r.gold&&Object.entries(r.materials).every(([k,n])=>(s.materials[k]||0)>=n)}
function payArmorRecipe(r){s.gold-=r.gold;for(const [k,n] of Object.entries(r.materials))s.materials[k]-=n}
function craftCatalogArmor(id){const p=Slots.catalogById(id),r=Collection.recipe(p);if(!namedArmorReady(p)||p.acquisition!=='Crafted'||!recipeReady(r))return false;return checkpointChange(()=>{payArmorRecipe(r);createCatalogArmor(p)})}
function recoveryCredits(){const l=s.armorRecovery;return l?Math.floor(l.kills/10)-l.issued:0}
function recoverDamagedArmor(id){const p=Collection.damaged(id);if(!namedArmorReady(p)||!expanded()||!Slots.actualClear(s,10)||recoveryCredits()<1||Object.hasOwn(s.armorRecovery?.pending||{},id))return false;return checkpointChange(()=>{const l=s.armorRecovery;l.issued++;l.pending[id]=l.issued;log('Recovered damaged '+armorFormTitle(id,0,p.name))})}
function restoreDamagedArmor(id){const p=Collection.damaged(id),r=Collection.recipe(p),serial=s.armorRecovery?.pending?.[id];if(!namedArmorReady(p)||!serial||!recipeReady(r))return false;return checkpointChange(()=>{payArmorRecipe(r);delete s.armorRecovery.pending[id];createCatalogArmor(p,serial)})}
function armorRecoveryKill(e,f,mode){if(e.boss||!expanded()||mode!=='farm'||!Slots.actualClear(s,10)||!Slots.actualClear(s,f))return false;const l=s.armorRecovery||=Collection.blankSalvage();if(l.kills>=Number.MAX_SAFE_INTEGER)return false;l.kills++;return l.kills%10===0}
''' +s[b:]
# Track recovery earned only in real reward transaction. s.kills is incremented by baseReward first.
edit("baseReward();\n  const companionChanged","baseReward();\n  const recoveredArmorCredit=armorRecoveryKill(e,floor,s.mode);\n  const companionChanged")
edit("else if(trainingChanged||tierChanged||regionalAwarded||companionChanged)","else if(trainingChanged||tierChanged||regionalAwarded||companionChanged||recoveredArmorCredit)")
# UI; fallback explicitly labelled on non-intact designs.
a=s.index('function catalogArmorShopUI(){');b=s.index('let accessoryShopCategory=',a)
s=s[:a]+r'''function armorRecipeUI(r){return '<small>Recipe: '+r.gold+'g · '+Object.entries(r.materials).map(([k,n])=>safe(k)+' '+(s.materials[k]||0)+'/'+n).join(' · ')+'</small>'}
function catalogArmorShopUI(){
 const sets=Slots.data.sets.filter(q=>q.generation===1);
 if(!sets.some(q=>q.id===armorShopSet))armorShopSet=sets[0].id;
 const set=sets.find(q=>q.id===armorShopSet),pieces=set.members.map(id=>Slots.catalogById(id));
 if(!pieces.some(p=>p.id===shopItem))shopItem=pieces[0].id;
 const p=Slots.catalogById(shopItem),slot=Slots.data.slots.find(x=>x.id==='armor-'+p.slot),unlocked=Slots.gate(s,slot.id),ready=namedArmorReady(p),can=ready&&s.gold>=CATALOG_ARMOR_PRICE,id=safe(JSON.stringify(p.id)),r=Collection.recipe(p);
 const primary=p.acquisition==='Intact'?'':p.acquisition==='Crafted'?'<div class="entry"><div><b>Craft piece</b>'+armorRecipeUI(r)+'</div><button '+(ready&&recipeReady(r)?'':'disabled')+' onclick="craftCatalogArmor('+id+')">Craft</button></div>':(()=>{
 const serial=s.armorRecovery?.pending?.[p.id];return '<div class="ability"><b>One-time restoration</b><small class="block">Farm cleared Realm I floors after actual F10. Every 10 ordinary farm kills earns one shared recovery opportunity. Available: '+recoveryCredits()+' · '+((s.armorRecovery?.kills||0)%10)+'/10 toward next.</small>'+(serial?'<div class="entry"><div><b>Damaged piece #'+serial+'</b>'+armorRecipeUI(r)+'</div><button '+(ready&&recipeReady(r)?'':'disabled')+' onclick="restoreDamagedArmor('+id+')">Restore</button></div>':'<button '+(ready&&expanded()&&Slots.actualClear(s,10)&&recoveryCredits()>0?'':'disabled')+' onclick="recoverDamagedArmor('+id+')">Recover damaged piece</button>')+'<small class="block">Restore once into the ordinary Common design. No durability or loss of existing progress.</small></div>'})();
 return '<h3>Tier I armor</h3>'+selectField('Armor set',armorShopSet,sets.map(q=>[q.id,armorSetTitle(q)+' — '+q.weight]),"armorShopSet=this.value;shopItem='';render()")+selectField('Armor piece',p.id,pieces.map(q=>[q.id,armorFormTitle(q.id,0,q.name)+' · '+q.acquisition]),'shopItem=this.value;render()')+
 '<div class="entry"><div><b>'+safe(armorFormTitle(p.id,0,p.name))+'</b><small>'+safe(p.weight)+' · '+safe(Slots.labels[slot.id])+' · Common · '+p.acquisition+'</small><small>'+(unlocked?'Slot unlocked':'Unlock at lifetime floor '+slot.gate)+'</small></div></div>'+primary+
 '<div class="entry"><div><b>'+(p.acquisition==='Intact'?'Buy intact':'Alpha merchant fallback')+'</b><small>'+CATALOG_ARMOR_PRICE+'g · ordinary Common item</small></div><button '+(can?'':'disabled')+' onclick="buyCatalogArmor('+id+')">Buy · '+CATALOG_ARMOR_PRICE+'g</button></div>'+
 '<small class="block">Provisional acquisition recipes and recovery opportunities. Existing armor stays unchanged. Pause combat to acquire or equip.</small>';
}
''' +s[b:]
# collection names are exact current labels, grouping and pagination
collection_ui=r'''
let collectionGroup='t1-weapon',collectionPage=0,collectionFilter='all';
function claimCollectionReward(group,n){const m=Collection.milestone(group,n),a=Collection.capture(s);if(!m||!a||!pilotPaused()||guardianChallenge||Collection.count(a,group)<n||a.claimed[m.id]||s.gold>Number.MAX_SAFE_INTEGER-m.gold||(s.materials[m.mat]||0)>Number.MAX_SAFE_INTEGER-m.qty)return false;return checkpointChange(()=>{s.gearCollection=a;a.claimed[m.id]=true;s.gold+=m.gold;s.materials[m.mat]=(s.materials[m.mat]||0)+m.qty;log('Collection milestone: '+n+' discoveries')})}
function collectionLabel(id,group){if(group==='t1-weapon'){return Object.values(TierDisplay.weapons).find(w=>w.id===id)?.name||id}if(group==='t1-armor'){const [k,g]=id.split('|');return armorFormTitle(k,Number(g),k)}if(group==='t1-accessory'){const [k,g]=id.split('|');return (TierDisplay.accessories[k]?.name||k)+' · '+gradeNames[Number(g)]}if(group==='guardian')return Slots.guardianById[id]?.name||id;for(const r of Tier.roots){if(id===r.id+'.base.g00')return r.name;for(const b of r.branches){const f=b.forms.find(f=>f.id===id);if(f)return f.name}}return id}
function collectionUI(){
 const a=Collection.capture(s)||Collection.blank(),groups=Collection.groups;
 const g=groups.find(x=>x.id===collectionGroup)||groups[0],locked=g.id==='t2-weapon'&&!Tier.complete(s),n=Collection.count(a,g.id),total=Collection.totals[g.id],next=g.thresholds.find(t=>!a.claimed[g.id+':'+t]);
 const all=Object.keys(Collection.defs).filter(k=>Collection.defs[k]===g.id&&(collectionFilter!=='earned'||a.discovered[k])),pages=Math.max(1,Math.ceil(all.length/25)),page=Math.min(collectionPage,pages-1);
 const choices=groups.map(t=>[t.id,t.label+(t.id==='t2-weapon'&&!Tier.complete(s)?' · Locked':' · '+Collection.count(a,t.id)+'/'+Collection.totals[t.id])]);
 return '<h3>Equipment Collection</h3><small class="block">Discover named obtainable equipment through acquisition or evolution. Existing owned forms are recorded; unavailable historical consumed items are not guessed. Duplicate copies and legacy pilots do not count. Rewards are one-time supply packs, not passive stat bonuses.</small>'+selectField('Collection group',g.id,choices,"collectionGroup=this.value;collectionPage=0;render()")+(locked?'<div class="ability">Tier II collection unlocks after all 1,000 actual Realm I floors are cleared.</div>':'<div class="ability"><b>'+n+'/'+total+' discovered</b><progress value="'+n+'" max="'+total+'" aria-label="Collection progress"></progress><small class="block">'+(next===undefined?'All current milestones claimed':n>=next?'Reward available':'Next reward at '+next+' discoveries')+'</small>'+g.thresholds.map(t=>{const m=Collection.milestone(g.id,t),claimed=a.claimed[m.id];return '<div class="entry"><div><b>'+t+' discoveries</b><small>'+m.gold+'g · '+m.qty+' '+safe(m.mat)+'</small></div><button '+(!claimed&&n>=t&&pilotPaused()?'':'disabled')+' onclick="claimCollectionReward(\''+g.id+'\','+t+')">'+(claimed?'Claimed':'Claim')+'</button></div>'}).join('')+'</div>'+selectField('Show',collectionFilter,[['all','All obtainable'],['earned','Discovered']],"collectionFilter=this.value;collectionPage=0;render()")+'<div class="action-group"><button '+(page>0?'':'disabled')+' onclick="collectionPage='+Math.max(0,page-1)+';render()">Previous</button><small>Page '+(page+1)+' / '+pages+'</small><button '+(page+1<pages?'':'disabled')+' onclick="collectionPage='+Math.min(page+1,pages-1)+';render()">Next</button></div>'+all.slice(page*25,page*25+25).map(id=>'<div class="entry"><div><b>'+safe(collectionLabel(id,g.id))+'</b><small>'+safe(id)+'</small></div><small>'+(a.discovered[id]?'Discovered':'Not discovered')+'</small></div>').join(''));
}
'''.replace("\\'","\\'") 
# Insert after TierDisplay; funcs only called during rendering, not during module init
edit("function tierWeaponPanel(i){",collection_ui+"\nfunction tierWeaponPanel(i){")
edit("${['Efficiency','Journal'].map(v=>","${['Efficiency','Journal','Collection'].map(v=>")
edit('grid-template-columns:1fr 1fr">${[\'Efficiency\',\'Journal\',\'Collection\']','grid-template-columns:repeat(3,minmax(0,1fr))">${[\'Efficiency\',\'Journal\',\'Collection\']')
edit("journalPage==='Efficiency'?efficiencyUI():`<div class=\"journal-list\">","journalPage==='Efficiency'?efficiencyUI():journalPage==='Collection'?collectionUI():`<div class=\"journal-list\">")
# Fix misleading prestige requirement copy while touching UI, no gameplay change.
s=s.replace('Prestige and discover your first artifact to get started.','Earn relics and discover your first artifact to get started.')
s=s.replace('0.5.0-alpha.10','0.5.0-alpha.11').replace('alpha.10</span>','alpha.11</span>')
(P/'index.html').write_text(s)
(P/'version.json').write_text(json.dumps({'version':'0.5.0-alpha.11','revision':0,'saveSchema':30018,'channel':'playtest'})+'\n')
