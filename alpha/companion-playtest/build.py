from pathlib import Path
import hashlib,json,shutil
P=Path(__file__).parent; parent=P.parent/'regional-guardian-playtest'; s=(parent/'index.html').read_text()
assert hashlib.sha1(b'blob '+str(len(s.encode())).encode()+b'\0'+s.encode()).hexdigest()=='9ee55df43255a70d2ec27a9894c33994cc48cf64'
def edit(a,b):
 global s
 assert s.count(a)==1,(s.count(a),a[:180]);s=s.replace(a,b,1)
pets=[
 dict(id='EF-CMP-R1-01',name='Badger',historical='Flintback',region='Verdant Hollow',floor=10,role='Combat · Smash-class targets',effect='smash',description='Badger with mineral back plates.',discipline='Smash',element=None),
 dict(id='EF-CMP-R1-02',name='Orebeak',region='Ironroot Mines',floor=210,role='Gathering · direct mineral yield',effect='mineral',description='Ground bird with a copper wedge beak.',discipline=None,element=None),
 dict(id='EF-CMP-R1-03',name='Bastion Whelp',region='Frostveil Ruins',floor=700,role='Guardian · incoming damage reduction',effect='defense',description='Four-legged foldsteel construct with a blue mineral head.',discipline=None,element=None),
 dict(id='EF-CMP-R1-04',name='Crownling',region='Hollow Citadel',floor=1000,role='Guardian · Exorcism-class targets',effect='exorcism',description='Hovering silver mask with bronze supports and burgundy mantle.',discipline='Exorcism',element=None)]
(P/'companion-registry.json').write_text(json.dumps({'status':'user-approved four-concept provisional alpha pilot; thresholds and effects temporary; no elemental assignments finalized','pets':pets,'maxLevel':10,'killsPerLevel':25},indent=2)+'\n')
# Slot module ledger validation; all unlocks require actual expanded clears, never grandfathered progress.
edit("function rewardCredits(s,f){", "const companions="+json.dumps(pets,separators=(',',':'))+";\nconst companionById=Object.fromEntries(companions.map(p=>[p.id,p]));\nfunction validateCompanions(s){const c=s.companions;if(c===undefined)return; if(!c||Array.isArray(c)||c.schema!==1||Object.keys(c).some(k=>!['schema','active','owned'].includes(k))||!c.owned||typeof c.owned!=='object'||Array.isArray(c.owned)||!Object.hasOwn(c,'active'))throw Error('Invalid companion ledger');for(const [id,n] of Object.entries(c.owned)){const p=companionById[id];if(!Object.hasOwn(companionById,id)||!whole(n,0,225)||!actualClear(s,p.floor))throw Error('Invalid companion unlock or growth')}if(c.active!==null&&(!Object.hasOwn(c.owned,c.active)||typeof c.active!=='string'))throw Error('Invalid active companion')}\nfunction rewardCredits(s,f){")
edit("const ac=s.acquisition;","validateCompanions(s);\n const ac=s.acquisition;")
edit("module.exports={data,acquisition,guardianById","module.exports={data,acquisition,companions,companionById,guardianById")
# Exact-code migration and raw checkpoint
edit("30015,CAP=1000","30016,CAP=1000")
edit("function fromIntegrated(x){\n","function fromIntegrated(x){\n if(x.companions!==undefined)throw Error('New companion ledger not supported in older export');\n if(x.version===30015){const s=clone(x);s.version=VERSION;return validate(s)}\n")
edit("[30010,30011,30012,30013,30014].includes(s.version)","[30010,30011,30012,30013,30014,30015].includes(s.version)")
edit("x.version===30013||x.version===30014))candidate","x.version===30013||x.version===30014||x.version===30015))candidate")
edit("if(lastRaw&&JSON.parse(lastRaw).version===30014)localStorage.setItem(Account.KEY+'-pre-acquisition-30014',lastRaw);","if(lastRaw&&JSON.parse(lastRaw).version===30014)localStorage.setItem(Account.KEY+'-pre-acquisition-30014',lastRaw);\n  if(lastRaw&&JSON.parse(lastRaw).version===30015)localStorage.setItem(Account.KEY+'-pre-companion-30015',lastRaw);")
edit("function exportPreAcquisition(){","function exportPreCompanion(){const raw=localStorage.getItem(Account.KEY+'-pre-companion-30015');if(raw)downloadRaw(raw,'everforge-pre-companion-alpha8-save.json')}\nfunction exportPreAcquisition(){")
edit("${localStorage.getItem(Account.KEY+'-pre-acquisition-30014')?","${localStorage.getItem(Account.KEY+'-pre-companion-30015')?'<button onclick=\"exportPreCompanion()\">Export pre-companion alpha.8 backup</button>':''}${localStorage.getItem(Account.KEY+'-pre-acquisition-30014')?")
# Runtime functions isolated from equipment, resources, and guardian challenge rewards. Progress via normal realm combat only.
edit("let regionalAwarded=false;",'''function companionLevel(n){return 1+Math.floor(Math.min(225,n)/25)}
function activeCompanion(){const id=s.companions?.active;return expanded()&&id&&Object.hasOwn(s.companions.owned,id)?Slots.companionById[id]:null}
function companionPct(effect){const p=activeCompanion();if(!p||p.effect!==effect)return 0;const level=companionLevel(s.companions.owned[p.id]);return (effect==='mineral'?5+Math.floor((level-1)*5/9):2+Math.floor((level-1)*3/9))}
function companionDamage(e){return 1+(heavyEnemy(e)?companionPct('smash')/100:0)+(profile(e).classes.includes('Exorcism')?companionPct('exorcism')/100:0)}
function growCompanion(){const p=activeCompanion();if(!p||challengeSim)return false;const n=s.companions.owned[p.id];if(n>=225)return false;s.companions.owned[p.id]=n+1;if(companionLevel(n+1)!==companionLevel(n)){log(p.name+' reached level '+companionLevel(n+1));return true}return false}
function claimCompanion(id){const p=Slots.companionById[id];if(!Object.hasOwn(Slots.companionById,id)||!pilotPaused()||guardianChallenge||!expanded()||!s.chosen||!Slots.actualClear(s,p.floor)||Object.hasOwn(s.companions?.owned||{},id))return false;return checkpointChange(()=>{const c=s.companions||={schema:1,active:null,owned:{}};c.owned[id]=0;log('Companion recruited: '+p.name)})}
function selectCompanion(id){if(!pilotPaused()||guardianChallenge||!expanded()||!s.companions||id!==null&&!Object.hasOwn(s.companions.owned,id))return false;return checkpointChange(()=>{s.companions.active=id;clearRate()})}
function companionUI(){const active=activeCompanion();const count=Object.keys(s.companions?.owned||{}).length;return '<div class="ability"><h3>Companions · '+count+'/4</h3><small class="block">One active companion; no collection-wide bonuses. Earn growth alongside normal Realm I combat, including offline. Pause to recruit or switch. Temporary effects. Elemental assignments are not finalized.</small><p>Active: '+safe(active?active.name:'None')+'</p>'+Slots.companions.map(p=>{const owned=Object.hasOwn(s.companions?.owned||{},p.id),n=owned?s.companions.owned[p.id]:0,l=companionLevel(n),ready=Slots.actualClear(s,p.floor),selected=active?.id===p.id,b=p.effect==='mineral'?5+Math.floor((l-1)*5/9):2+Math.floor((l-1)*3/9);return '<div class="entry"><div><b>'+safe(p.name)+(selected?' · Active':'')+'</b><small>'+safe(p.region+' · '+p.role)+'</small><small>'+safe(p.description)+'</small><small>'+ (owned?'Level '+l+'/10 · '+(l===10?'Max growth':(n%25)+'/25 kills')+' · '+b+'% temporary effect':'Recruit after actual floor '+p.floor+' clear')+'</small></div><button '+(!pilotPaused()||!expanded()||!s.chosen||!owned&&!ready?'disabled':'')+' onclick="'+(owned?'selectCompanion('+(selected?'null':&quot;\'&quot;+p.id+&quot;\'&quot;)+')':'claimCompanion('+&quot;\'&quot;+p.id+&quot;\'&quot;+')')+'">'+(owned?(selected?'Rest':'Activate'):'Recruit')+'</button></div>'}).join('')+'</div>'}
let regionalAwarded=false;'''.replace('&quot;','"'))
edit("let n=credit('mat'+k,matYield*(1+setLootPct(k,e,direct)/100));","let n=credit('mat'+k,matYield*(1+setLootPct(k,e,direct)/100+(direct&&!e.boss&&mineralLoot.has(k)?companionPct('mineral')/100:0)));")
edit("*artifactDamage(e)*(1+masteryRate(w,'damage'))}function expectedDPS","*artifactDamage(e)*(1+masteryRate(w,'damage'))*companionDamage(e)}function expectedDPS")
edit("*incomingFactor(m),blocked=Math.min","*incomingFactor(m)*(1-companionPct('defense')/100),blocked=Math.min")
edit("baseReward();\n  const trainingChanged","baseReward();\n  const companionChanged=growCompanion();\n  const trainingChanged")
edit("else if(trainingChanged||tierChanged||regionalAwarded)","else if(trainingChanged||tierChanged||regionalAwarded||companionChanged)")
edit("JSON.stringify(s.prestige.artifacts),...s.equipped","JSON.stringify(s.prestige.artifacts),activeCompanion()?.id||'',activeCompanion()?companionLevel(s.companions.owned[activeCompanion().id]):0,...s.equipped")
# Management in Equipment, stable active status in Combat. Not an additional gear slot.
edit("${!bagView?disclosure('catalogs'","${!bagView&&eqPage==='gear'?disclosure('companions','Companions',activeCompanion()?.name||'Recruit and manage',()=>companionUI()):''}${!bagView?disclosure('catalogs'")
edit("<div class=\"floor-biome\">${biome(s.floor)} · ${advance?'Advancing':'Farming'}</div>","<div class=\"floor-biome\">${biome(s.floor)} · ${advance?'Advancing':'Farming'}</div><small>Companion: ${safe(activeCompanion()?.name||'None')}</small>")
s=s.replace('0.5.0-alpha.8','0.5.0-alpha.9').replace('alpha.8</span>','alpha.9</span>')
(P/'index.html').write_text(s)
for f in ['assets','manifest.json','slots.css']:
 if (parent/f).is_dir():shutil.copytree(parent/f,P/f,dirs_exist_ok=True)
 else:shutil.copy2(parent/f,P/f)
(P/'version.json').write_text(json.dumps({'version':'0.5.0-alpha.9','revision':0,'saveSchema':30016,'channel':'playtest'})+'\n')
