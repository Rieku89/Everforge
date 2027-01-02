from pathlib import Path
import hashlib,json,shutil,re
P=Path(__file__).parent; parent=P.parent/'accessory-progression-playtest';s=(parent/'index.html').read_text()
assert hashlib.sha1(b'blob '+str(len(s.encode())).encode()+b'\0'+s.encode()).hexdigest()=='8676da932d36dd67b16dc0c3badd9a8f1f14b508'
def edit(a,b):
 global s
 n=s.count(a)
 if n!=1: raise ValueError((n,a[:180]))
 s=s.replace(a,b,1)
def many(a,b,n):
 global s
 assert s.count(a)==n,(s.count(a),a)
 s=s.replace(a,b)
access=json.loads((parent/'accessory-runtime-registry.json').read_text())
src={
 'R01':{'kind':'merchant'},'R02':{'kind':'kill','floorRange':[1,200],'every':10,'label':'Every 10 ordinary Verdant Hollow kills'},
 'R03':{'kind':'milestone','category':'weapon','label':'Weapon development milestones (+5 level steps or rarity advances)'},
 'R04':{'kind':'merchant'},'R05':{'kind':'mineral','every':10,'label':'Every 10 direct ordinary mineral drops in expanded Realm I'},
 'R06':{'kind':'expedition','every':20,'label':'One per 20 actual Realm I floor clears'},'A01':{'kind':'craft','mat':'Quartz','qty':2,'gold':12},
 'A02':{'kind':'merchant'},'A03':{'kind':'kill','floorRange':[1,1000],'every':10,'label':'Every 10 ordinary Realm I kills'},
 'C01':{'kind':'merchant'},'C02':{'kind':'farm','floorRange':[1,200],'every':10,'label':'Every 10 ordinary kills farming cleared Verdant Hollow floors'},
 'C03':{'kind':'milestone','category':'armor','label':'Armor development milestones (+5 level steps or rarity advances)'},
 'T01':{'kind':'craft','mat':'Fiber','qty':2,'gold':12},'T02':{'kind':'kill','floorRange':[1,1000],'every':10,'label':'Every 10 ordinary Realm I kills'},
 'T03':{'kind':'challenge','floor':10,'label':'Win an introductory floor-10 challenge after the talisman slot unlocks'},
 'B01':{'kind':'merchant'},'B02':{'kind':'donor','label':'First completed donor-queue goal per distinct weapon; claim after brooch unlock'},
 'B03':{'kind':'craft','mat':'CopperDust','qty':2,'gold':12}}
def code(a):
 x=a['catalog_id'].split('-');return x[2]+x[-1]
assert len(access)==len(src)==18
for a in access:a['alternative_source']=src[code(a)]
# Runtime boss names from verified expanded source; no invented guardian placement.
bosses=[{'floor':10,'name':None,'kind':'intro'}, {'floor':200,'name':'Heartwood Guardian','kind':'gear'}, {'floor':400,'name':'Crystal Excavator','kind':'gear'}, {'floor':600,'name':'Cinder Tyrant','kind':'core'}, {'floor':700,'name':'Walking Bastion','kind':'gear'}, {'floor':800,'name':'Frostveil Sovereign','kind':'core'}, {'floor':1000,'name':'Hollow Monarch','kind':'gear'}]
for b in bosses:
 # exact JSON record in expanded table (not legacy object)
 matches=re.findall(r'"'+str(b['floor'])+r'":\["([^"]+)",\d+,\d+,\d+,\d+,"[^"]+"\]',s)
 assert len(matches)==1,(b,matches)
 assert b['name'] is None or b['name']==matches[0];b['name']=matches[0]
gear=[
 dict(id='G-W01',name="Excavator's Maul",cat='weapon',family='Hammer',identity='Smash',floor=400,stats={'Attack':40,'Smash':40},traits={'2':0,'3':2,'4':2}),
 dict(id='G-W03',name="Monarch's Oath",cat='weapon',family='Sword',identity='Exorcism',floor=1000,stats={'Attack':40,'Exorcism':40},traits={'2':1,'3':0,'4':2})]
for setid,name,weight,floor,identity,stats,traits in [
 ('G-ARM-HRT','Heartwood Regalia','medium',200,'Medium',{'Defense':10,'Ward':10,'Vitality':20,'Endurance':10},{'2':2,'3':2,'4':2}),
 ('G-ARM-BST','Bastion Plate','heavy',700,'Heavy',{'Defense':25,'Ward':5,'Vitality':15},{'2':0,'3':0,'4':0})]:
 for slot,label in [('head','Helm'),('torso','Torso'),('legs','Legs'),('hands','Gloves'),('feet','Boots')]:
  gear.append(dict(id=setid+'-'+slot.upper(),name=name+' '+label,cat='armor',parentSet=setid,setName=name,slot=slot,weight=weight,identity=identity,floor=floor,stats=stats,traits=traits,generation=1))
for id,name,category,floor,fx,base,unit,mechanic in [
 ('G-ACC-EXC','Excavator’s Signet','ring',400,'penetration',5,'% heavy-enemy damage','Penetration (temporary heavy-enemy damage proxy)'),
 ('G-ACC-MON','Monarch’s Seal','amulet',1000,'spiritBoss',5,'% spiritual boss damage','Against spiritual guardians'),
 ('G-ACC-HRT','Heartwood Talisman','talisman',200,'recovery',5,' HP per kill','Between-encounter recovery')]:
 gear.append(dict(id=id,catalog_id=id,name=name,approved_name=name,cat='accessory',category=category,floor=floor,effect_key=fx,base=base,step=0,unit=unit,mechanical_function=mechanic,ability_name=None,guardian=True,identity='Gold',stats={},traits={'2':0,'3':0,'4':0}))
assert len(gear)==15
reg={'status':'user-authorized provisional alpha fixtures; final values and source assignments deferred','sources':access,'challenges':bosses,'gear':gear}
(P/'acquisition-registry.json').write_text(json.dumps(reg,ensure_ascii=False,indent=2)+'\n')
# Data in Slots module; extra guardian armor kept out of merchant list and existing tier I registry.
edit("const namedById=Object.fromEntries(accessories.map(a=>[a.catalog_id,a]));","const acquisition="+json.dumps(reg,ensure_ascii=False,separators=(',',':'))+";\nconst guardianById=Object.fromEntries(acquisition.gear.map(a=>[a.id,a]));\nconst sourceById=Object.fromEntries(acquisition.sources.map(a=>[a.catalog_id,a]));\nconst challengeByFloor=Object.fromEntries(acquisition.challenges.map(b=>[b.floor,b]));\nconst namedById=Object.fromEntries([...accessories,...acquisition.gear.filter(a=>a.cat==='accessory')].map(a=>[a.catalog_id,a]));\nfunction guardian(i){return i&&Object.hasOwn(guardianById,i.guardianDesignId)?guardianById[i.guardianDesignId]:null}\nfunction actualClear(s,f){const i=Math.floor((f-1)/200),id='r01-b0'+(i+1);return Number.isSafeInteger(f)&&f>=1&&f<=1000&&(s.pilotWorld?.clearedThrough?.[id]||0)>=f-i*200}\nfunction rewardCredits(s,f){return (challengeByFloor[f]?.kind==='gear'&&actualClear(s,f)?1:0)+(s.acquisition?.wins?.[f]||0)-acquisition.gear.filter(g=>g.floor===f).reduce((n,g)=>n+(s.acquisition?.claims?.[g.id]||0),0)}\n")
edit("const catalogPieces=Object.fromEntries(data.pieces.filter(p=>p.generation===1).map(p=>[p.id,p]));","const catalogPieces=Object.fromEntries([...data.pieces.filter(p=>p.generation===1),...acquisition.gear.filter(g=>g.cat==='armor')].map(p=>[p.id,p]));")
# Validate optional ledger and fixed guardian records in same account checkpoint.
edit(" let ids=new Set();\n for(const a of accessories)", """ let ids=new Set();
 const ac=s.acquisition;
 if(ac!==undefined){
  if(!ac||Array.isArray(ac)||ac.schema!==1||Object.keys(ac).some(k=>!['schema','progress','milestones','donors','wins','claims'].includes(k)))throw Error('Invalid acquisition ledger');
  for(const k of ['progress','milestones','donors','wins','claims'])if(!ac[k]||typeof ac[k]!=='object'||Array.isArray(ac[k]))throw Error('Invalid acquisition map');
  for(const [id,n] of Object.entries(ac.progress)){const a=sourceById[id];if(!a||!['kill','farm','mineral'].includes(a.alternative_source.kind)||!whole(n,0,a.alternative_source.every-1)||!gate(s,namedSlot(a)))throw Error('Invalid signature progress')}
  for(const [id,n] of Object.entries(ac.milestones)){const a=sourceById[id];if(!a||!['milestone','expedition','donor'].includes(a.alternative_source.kind)||!whole(n)||!gate(s,namedSlot(a)))throw Error('Invalid milestone claim')}
  for(const [id,v] of Object.entries(ac.donors))if(!/^train-\\d+$/.test(id)||!whole(Number(id.slice(6)),1,s.donorTraining.nextId-1)||v!==true)throw Error('Invalid donor history');
  for(const [f,n] of Object.entries(ac.wins))if(!Object.hasOwn(challengeByFloor,f)||!whole(n)||!actualClear(s,Number(f)))throw Error('Invalid challenge win ledger');
  for(const [id,n] of Object.entries(ac.claims)){const g=guardianById[id];if(!g||!whole(n)||!actualClear(s,g.floor)||rewardCredits(s,g.floor)<0)throw Error('Invalid guardian claim')}
 }
 const owned={};
 for(const i of s.items)if(i.guardianDesignId!==undefined){const g=guardian(i);if(!g||!ac||!actualClear(s,g.floor)||i.name!==g.name||i.cat!==g.cat||i.grade!==4||i.identity!==g.identity||!whole(i.level,0,30)||!whole(i.sp)||!Number.isFinite(i.xp)||i.xp<0||i.rarityTrial!==undefined||i.gearCatalogId!==undefined||i.identityPending!==undefined||!i.stats||Array.isArray(i.stats)||Object.values(i.stats).some(v=>!Number.isFinite(v)||v<0)||i.traits?.[2]!==g.traits[2]||i.traits?.[3]!==g.traits[3]||i.traits?.[4]!==g.traits[4]||g.cat==='weapon'&&(i.family!==g.family||i.armorDesignId!==undefined||i.accessoryDesignId!==undefined)||g.cat==='armor'&&(i.armorDesignId!==g.id||i.accessoryDesignId!==undefined)||g.cat==='accessory'&&(i.accessoryDesignId!==g.id||i.armorDesignId!==undefined))throw Error('Invalid fixed guardian gear');
  owned[g.id]=(owned[g.id]||0)+1;if(owned[g.id]>(ac.claims[g.id]||0))throw Error('Unclaimed guardian gear');
 }
 for(const i of s.items)if((Object.hasOwn(guardianById,i.armorDesignId)||Object.hasOwn(guardianById,i.accessoryDesignId))&&!guardian(i))throw Error('Guardian identity missing');
 for(const a of accessories)""")
edit("module.exports={data,accessories,namedById","module.exports={data,acquisition,guardianById,sourceById,challengeByFloor,actualClear,rewardCredits,guardian,accessories,namedById")
# Migration and rollback
edit("30014,CAP=1000","30015,CAP=1000")
edit("function fromIntegrated(x){\n","function fromIntegrated(x){\n if(x.acquisition!==undefined||x.items?.some(i=>i.guardianDesignId!==undefined))throw Error('New acquisition ledger not supported in older export');\n if(x.version===30014){const s=clone(x);s.version=VERSION;return validate(s)}\n")
edit("[30010,30011,30012,30013].includes(s.version)?fromIntegrated(s)","[30010,30011,30012,30013,30014].includes(s.version)?fromIntegrated(s)")
edit("x.version===30012||x.version===30013))candidate","x.version===30012||x.version===30013||x.version===30014))candidate")
edit("if(lastRaw&&JSON.parse(lastRaw).version===30013)localStorage.setItem(Account.KEY+'-pre-accessory-30013',lastRaw);","if(lastRaw&&JSON.parse(lastRaw).version===30013)localStorage.setItem(Account.KEY+'-pre-accessory-30013',lastRaw);\n  if(lastRaw&&JSON.parse(lastRaw).version===30014)localStorage.setItem(Account.KEY+'-pre-acquisition-30014',lastRaw);")
edit("function exportPreAccessory(){","function exportPreAcquisition(){const raw=localStorage.getItem(Account.KEY+'-pre-acquisition-30014');if(raw)downloadRaw(raw,'everforge-pre-acquisition-alpha7-save.json')}\nfunction exportPreAccessory(){")
edit("${localStorage.getItem(Account.KEY+'-pre-accessory-30013')?", """${localStorage.getItem(Account.KEY+'-pre-acquisition-30014')?'<button onclick="exportPreAcquisition()">Export pre-acquisition alpha.7 backup</button>':''}${localStorage.getItem(Account.KEY+'-pre-accessory-30013')?""")
# No guardian item bypass through normal shops, upgrade, destruction or inheritance. Keep normal training/refinement/mastery.
edit("const p=Slots.catalogById(id);if(!p||!s.chosen", "const p=Slots.catalogById(id);if(!p||Object.hasOwn(Slots.guardianById,id)||!s.chosen")
many("if(!Object.hasOwn(Slots.namedById,id)||!pilotPaused()","if(!Object.hasOwn(Slots.sourceById,id)||!pilotPaused()",2)
edit("function itemLabel(i){\n if(!i)return '';if(Tier.isTier2(i))","function itemLabel(i){\n if(!i)return '';if(Slots.guardian(i))return i.name;if(Tier.isTier2(i))")
edit("function evolutionRequirements(i,j=0){\n if(!i||","function evolutionRequirements(i,j=0){\n if(!i||Slots.guardian(i)||")
edit("function evolutionGoal(i,overview=false){\n if(Slots.isPilot(i))","function evolutionGoal(i,overview=false){\n if(Slots.guardian(i))return '<div class=\"goal-card\"><b>Guardian-exclusive · fixed Unique form</b><small class=\"block\">Train, synthesize, refine and master this identity. No evolution tree; temporary values.</small></div>';\n if(Slots.isPilot(i))")
edit("function evolve(j){let i=s.items[s.selected];if(Tier.isTier2(i))","function evolve(j){let i=s.items[s.selected];if(Slots.guardian(i))return false;if(Tier.isTier2(i))")
edit("return !!r&&!!Slots.catalog(i)&&pilotPaused()", "return !!r&&!!Slots.catalog(i)&&!Slots.guardian(i)&&pilotPaused()")
edit("return !!r&&!s.running&&!storageBlocked&&!importing&&i.cat==='weapon'", "return !!r&&!Slots.guardian(i)&&!s.running&&!storageBlocked&&!importing&&i.cat==='weapon'")
edit("function rarityTrialUI(i){\n if(i.cat!=='weapon'", "function rarityTrialUI(i){\n if(Slots.guardian(i)||i.cat!=='weapon'")
edit("function tierWeaponPanel(i){if(Tier.isTier2(i))", "function tierWeaponPanel(i){if(Slots.guardian(i))return '';if(Tier.isTier2(i))")
edit("function donorBlock(j){let i=s.items[j];if(Slots.isPilot(i))","function donorBlock(j){let i=s.items[j];if(Slots.guardian(i))return 'Guardian-exclusive gear protected during playtest';if(Slots.isPilot(i))")
edit("function removeGear(j){if(Slots.isPilot(s.items[j]))", "function removeGear(j){if(Slots.guardian(s.items[j]))throw Error('Guardian-exclusive gear protected');if(Slots.isPilot(s.items[j]))")
edit("function sellGear(j){if(trainingProtected(s.items[j])", "function sellGear(j){if(Slots.guardian(s.items[j])||trainingProtected(s.items[j])")
edit("return !Slots.isPilot(i)&&!Slots.isPilot(b)&&!s.running", "return !Slots.isPilot(i)&&!Slots.isPilot(b)&&!Slots.guardian(b)&&!s.running")
# Absorb guard look up exact historical function fragment
p0=s.index('function absorbTier1(j)');p1=s.index('function ',p0+9)
frag=s[p0:p1];edit(frag,frag.replace("if(guardianChallenge", "if(Slots.guardian(d)||guardianChallenge",1))
# Guardian signature detail avoids undefined ingredients.
edit("temporary values</small><small>Signature: '+safe(a.signature_ingredient_approved_label)+'</small>'","temporary values</small><small>'+(a.guardian?'Guardian-exclusive signature · fixed identity':'Signature: '+safe(a.signature_ingredient_approved_label))+'</small>'")
# Generalized existing isolated rematch, keep Tier II signature challenge separate.
edit("function startGuardianChallenge(f){","function startGuardianChallenge(f){")
a=s.index('function challengeTick(dt)');b=s.index('function cancelGuardianChallenge',a)
edit(s[a:b],"""function acquisitionLedger(){return s.acquisition||={schema:1,progress:{},milestones:{},donors:{},wins:{},claims:{}}}
function startRewardChallenge(f){const def=Slots.challengeByFloor[f];if(!Number.isSafeInteger(f)||!Object.hasOwn(Slots.challengeByFloor,f)||guardianChallenge||!pilotPaused()||!s.chosen||!expanded()||!Slots.actualClear(s,f)||(def.kind==='intro'&&!Slots.gate(s,'accessory-talisman')))return false;const main=s,clone=JSON.parse(JSON.stringify(s));try{s=clone;s.floor=f;s.mode='push';s.count=requiredEncounters(f);s.wait=0;s.enemy=null;s.running=true;s.hp=vit();for(const i of gear())delete i.combatState;spawn();if(!s.enemy.boss||s.enemy.name!==def.name)throw Error('Guardian mismatch');guardianChallenge={clone,floor:f,reward:true,elapsed:0,outcome:null,maxHP:vit()}}finally{s=main}render();return true}
function awardRewardChallenge(q){const def=Slots.challengeByFloor[q.floor];if(!def||!Slots.actualClear(s,q.floor)||!expanded())throw Error('Challenge no longer eligible');const ledger=acquisitionLedger();ledger.wins[q.floor]=(ledger.wins[q.floor]||0)+1;if(def.kind==='core')s.cores++;else if(def.kind==='intro'){const a=Slots.sourceById['EF-ACC-T-T1-03'];if(!Slots.gate(s,Slots.namedSlot(a)))throw Error('Talisman locked');s.materials[a.signature_ingredient_id]=(s.materials[a.signature_ingredient_id]||0)+1}log('Challenge won: '+def.name)}
function claimGuardianGear(id){const g=Slots.guardianById[id];if(!Object.hasOwn(Slots.guardianById,id)||!pilotPaused()||guardianChallenge||!s.chosen||!Slots.actualClear(s,g.floor)||Slots.rewardCredits(s,g.floor)<1)return false;return checkpointChange(()=>{const l=acquisitionLedger();l.claims[id]=(l.claims[id]||0)+1;const i=item(g.name,g.cat,g.family);i.guardianDesignId=id;i.grade=4;i.identity=g.identity;i.stats={...g.stats};i.traits={...g.traits};if(g.cat==='armor'){i.armorDesignId=id;i.part=({head:'Head',torso:'Torso',legs:'Legs',hands:'Hands',feet:'Feet'})[g.slot]}else if(g.cat==='accessory')i.accessoryDesignId=id;s.items.push(i);s.selected=s.items.length-1;bagView=true;detailPage='Overview';log('Claimed '+g.name)})}
function challengeTick(dt){const q=guardianChallenge;if(!q)return;if(document.hidden||storageBlocked||importing||s.running){guardianChallenge=null;return}const main=s;try{s=q.clone;challengeSim=q;normalTick(dt);q.elapsed+=dt;if(q.elapsed>=600&&!q.outcome)q.outcome='timeout'}catch(e){q.outcome='error'}finally{challengeSim=null;s=main}if(q.outcome){guardianChallenge=null;if(q.outcome==='win'){const ok=checkpointChange(()=>{if(q.reward)awardRewardChallenge(q);else {const received=Tier.signature(s,q.f,Math.random);log(received?q.f+' guardian signature earned.':'Guardian challenge won · signature pity advanced.')}});if(ok)notice=q.reward?'Challenge won. Check guardian rewards.':'Guardian challenge won. Check the Tier II forge.'}else notice='Guardian challenge '+q.outcome+' · your expedition is unchanged.';render()}}
""")
edit("'<section class=\"combat-panel\"><h2>Hollow Monarch challenge</h2><p>'+safe(q.f)+' signature · '","'<section class=\"combat-panel\"><h2>'+safe(q.reward?Slots.challengeByFloor[q.floor].name:'Hollow Monarch')+' challenge</h2><p>'+safe(q.reward?'Regional reward':q.f+' signature')+' · '")
# Rewards UI with compact select; no reordering combat panel each kill.
a=s.index('function guardianRewardPreview(){');b=s.index('// Trial only:',a)
edit(s[a:b],"""let rewardFloor=200,rewardGear='';
function guardianRewardPreview(){const list=Slots.acquisition.challenges,b=Slots.challengeByFloor[rewardFloor]||list[1],completed=Slots.actualClear(s,b.floor),intro=b.kind==='intro',unlocked=completed&&(!intro||Slots.gate(s,'accessory-talisman')),options=Slots.acquisition.gear.filter(g=>g.floor===b.floor),g=options.find(x=>x.id===rewardGear)||options[0],credits=Slots.rewardCredits(s,b.floor);
return '<div class="ability"><h3>Guardian challenges & rewards</h3><small class="block">Clear the actual Realm I encounter first. Online isolated rematches give no ordinary loot, EXP or floor progress. First clear grants one gear choice where a recovered design exists. Each repeat win grants one more choice.</small>'+selectField('Encounter',b.floor,list.map(x=>[String(x.floor),x.name+' · F'+x.floor+(Slots.actualClear(s,x.floor)?' · Defeated':' · Locked')]),'rewardFloor=Number(this.value);rewardGear="";render()')+'<p>'+safe(completed?'First clear recorded':'Clear floor '+b.floor+' first')+(intro&&!Slots.gate(s,'accessory-talisman')?' · Talisman slot unlocks at lifetime 55':'')+'</p><small class="block">'+(b.kind==='gear'?credits+' reward choice(s) available':b.kind==='core'?'Repeat reward: 1 Core':'Repeat reward: Trifold Mineral')+'</small><button '+(!unlocked||!expanded()||!pilotPaused()?'disabled':'')+' onclick="startRewardChallenge('+b.floor+')">Challenge '+safe(b.name)+'</button>'+(g?selectField('Guardian gear',g.id,options.map(x=>[x.id,x.name]),'rewardGear=this.value;render()')+'<small class="block">Fixed Unique · '+safe(g.identity)+(g.mechanical_function?' · '+safe(g.mechanical_function):'')+' · temporary stats. No new set bonus or evolution tree.</small><button '+(credits<1||!pilotPaused()?'disabled':'')+' onclick="claimGuardianGear(\\''+g.id+'\\')">Claim '+safe(g.name)+'</button>':'')+'<small class="block">Tier II first-clear signature and Hollow Monarch family-signature challenge remain separate.</small></div>'}
""")
# Alternative source event + claim/craft implementation (existing merchant fallback remains).
edit("function buySignature(id){","""let regionalAwarded=false;
function regionalAdvance(id){const a=Slots.sourceById[id],q=a?.alternative_source;if(!a||!q||!Slots.gate(s,Slots.namedSlot(a)))return false;const l=acquisitionLedger(),n=(l.progress[id]||0)+1;if(n<q.every){l.progress[id]=n;return false}l.progress[id]=0;s.materials[a.signature_ingredient_id]=(s.materials[a.signature_ingredient_id]||0)+1;regionalAwarded=true;log('Found '+a.signature_ingredient_approved_label);return true}
function regionalKill(e,f,mode){if(e.boss||!expanded())return;for(const a of Slots.acquisition.sources){const q=a.alternative_source;if(!['kill','farm'].includes(q.kind)||f<q.floorRange[0]||f>q.floorRange[1]||q.kind==='farm'&&(mode!=='farm'||!Slots.actualClear(s,f)))continue;regionalAdvance(a.catalog_id)}}
function regionalMilestoneTotal(a){const q=a.alternative_source;if(q.kind==='expedition')return Math.floor(expandedTotal()/q.every);if(q.kind==='milestone')return Math.max(0,...s.items.filter(i=>i.cat===q.category&&!Slots.guardian(i)).map(i=>i.grade+Math.floor(i.level/5)));if(q.kind==='donor'){const ids=new Set([...Object.keys(s.acquisition?.donors||{}),...s.donorTraining.queue.filter(x=>x.status==='complete').map(x=>String(x.id))]);return ids.size}return 0}
function alternativeReady(a){if(!a||!pilotPaused()||guardianChallenge||!s.chosen||!Slots.gate(s,Slots.namedSlot(a)))return false;const q=a.alternative_source;if(q.kind==='craft')return s.gold>=q.gold&&(s.materials[q.mat]||0)>=q.qty;if(['milestone','expedition','donor'].includes(q.kind))return regionalMilestoneTotal(a)>(s.acquisition?.milestones?.[a.catalog_id]||0);return false}
function acquireAlternative(id){const a=Slots.sourceById[id];if(!Object.hasOwn(Slots.sourceById,id)||!alternativeReady(a))return false;return checkpointChange(()=>{const q=a.alternative_source;if(q.kind==='craft'){s.gold-=q.gold;s.materials[q.mat]-=q.qty}else {const l=acquisitionLedger();if(q.kind==='donor')for(const row of s.donorTraining.queue.filter(x=>x.status==='complete'))l.donors[row.id]=true;l.milestones[id]=(l.milestones[id]||0)+1}s.materials[a.signature_ingredient_id]=(s.materials[a.signature_ingredient_id]||0)+1;log('Acquired '+a.signature_ingredient_approved_label)})}
function alternativeUI(a){const q=Slots.sourceById[a.catalog_id].alternative_source;if(q.kind==='merchant')return '<small class="block">Original source class: merchant.</small>';const label=q.kind==='craft'?'Craft signature: '+q.qty+' '+q.mat+' + '+q.gold+'g':q.label;const progress=['kill','farm','mineral'].includes(q.kind)?' · '+(s.acquisition?.progress?.[a.catalog_id]||0)+'/'+q.every:['milestone','expedition','donor'].includes(q.kind)?' · '+Math.max(0,regionalMilestoneTotal(Slots.sourceById[a.catalog_id])-(s.acquisition?.milestones?.[a.catalog_id]||0))+' claimable':'';return '<small class="block">'+safe(label+progress)+'</small>'+(['craft','milestone','expedition','donor'].includes(q.kind)?'<button '+(!alternativeReady(Slots.sourceById[a.catalog_id])?'disabled':'')+' onclick="acquireAlternative(\\''+a.catalog_id+'\\')">'+(q.kind==='craft'?'Craft signature':'Claim signature')+'</button>':'')}
function buySignature(id){""")
edit("Temporary shop sources and recipes. Pause to craft. Original regional source classes retained for later.","Temporary regional sources and recipes; merchant fallback remains. Pause to craft or claim.")
edit("safe(a.ability_name||a.mechanical_function)+' · '+safe(a.mechanical_function)","safe(a.ability_name?a.ability_name+' · '+a.mechanical_function:a.mechanical_function)")
edit("safe(a.signature_source_class)+'</small><button '","safe(a.signature_source_class)+'</small>'+alternativeUI(a)+'<button '")
edit("function drop(k,direct=false){let n=credit", "function drop(k,direct=false){let n=credit")
edit("addEff(row.materials,k,n)}if(Math.random()<Math.min", "addEff(row.materials,k,n);if(n>0&&direct&&!e.boss&&expanded()&&mineralLoot.has(k))regionalAdvance('EF-ACC-R-T1-05')}if(Math.random()<Math.min")
edit("const tierChanged=Tier.eligible(s,floor,e.boss);","regionalAwarded=false;regionalKill(e,floor,s.mode);\n  const tierChanged=Tier.eligible(s,floor,e.boss);")
edit("else if(trainingChanged||tierChanged){Account.validate(s)","else if(trainingChanged||tierChanged||regionalAwarded){Account.validate(s)")
edit("if(Training.ready(i,row,trainingYield)){row.status='complete';", "if(Training.ready(i,row,trainingYield)){row.status='complete';acquisitionLedger().donors[row.id]=true;")
# 2 guardian accessories' distinct temporary signature hooks; recovery uses existing max signature.
edit("return (a*familyMult(w,e)+el+spec+(w.family==='Bracelet'?5:0)+special)/(e.boss?1.2:1)","return (a*familyMult(w,e)+el+spec+(w.family==='Bracelet'?5:0)+special)/(e.boss?1.2:1)*(1+(heavyEnemy(e)?signature('penetration')/100:0)+(e.boss&&profile(e).classes.includes('Exorcism')?signature('spiritBoss')/100:0))")
# Mark reward gear on inventory cards and matching set membership without unapproved bonuses.
edit("if(!q||!r)return '';\n return '<div class=\"set-row\">", "if(!q||!r){const g=Slots.acquisition.gear.find(g=>g.parentSet===id);return g?'<div class=\"set-row\"><b>'+safe(g.setName)+' · '+n+'/5</b><small>Guardian set · no provisional set bonus</small></div>':'';}\n return '<div class=\"set-row\">")
edit("function ringBonus(r,k){return (effectiveStat", "function ringBonus(r,k){if(Slots.guardian(r))return effectiveStat(r,k)*(1+masteryRate(r,'economy'));return (effectiveStat")
edit("function identityText(i,g=i.grade,id=i.identity){if(!id)","function identityText(i,g=i.grade,id=i.identity){if(Slots.guardian(i)&&i.cat==='accessory')return 'Fixed signature; ordinary synthesized attributes only';if(!id)")
edit("function traitUI(i){return [2,3,4]","function traitUI(i){if(Slots.guardian(i)&&i.cat==='accessory')return '<small>Guardian signature replaces ordinary rarity trait bonuses.</small>';return [2,3,4]")
edit("s.items.map((d,j)=>Tier.donorReason(s,i,d,j,trainingProtected)?'':'<div", "s.items.map((d,j)=>Slots.guardian(d)||Tier.donorReason(s,i,d,j,trainingProtected)?'':'<div")
# Version
s=s.replace('0.5.0-alpha.7','0.5.0-alpha.8').replace('alpha.7</span>','alpha.8</span>')
(P/'index.html').write_text(s)
for f in ['assets','manifest.json','slots.css']:
 if (parent/f).is_dir():shutil.copytree(parent/f,P/f,dirs_exist_ok=True)
 else:shutil.copy2(parent/f,P/f)
(P/'version.json').write_text(json.dumps(dict(version='0.5.0-alpha.8',revision=0,saveSchema=30015,channel='playtest'))+'\n')
