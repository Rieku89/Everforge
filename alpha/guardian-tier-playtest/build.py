from pathlib import Path
import hashlib,json,re,sys
d=Path(__file__).resolve().parent
parent=(d/'../playtest-t1/index.html').read_bytes()
assert hashlib.sha256(parent).hexdigest()==(d/'parent.sha256').read_text().strip()
html=parent.decode()
def one(a,b):
 global html
 assert html.count(a)==1,(a,html.count(a))
 html=html.replace(a,b,1)
def module(id,source):
 return json.dumps(id)+':function(require,module,exports){\n'+source+'\n},'
def rewrite(s):
 return re.sub(r"require\('\.\./(?:equipment-foundation|tier-guardian-foundation|growth-spectrum-foundation|donor-training-foundation|armor-slot-foundation|inheritance-legacy-foundation)/([^']+)'\)",r"require('./\1')",s)
a=html.index('"./account.cjs":function(');b=html.index('\n},',a)+3
html=html[:a]+module('./account.cjs',rewrite((d/'account.cjs').read_text()))+html[b:]
one('"./account.cjs":function',module('./tier2.cjs',rewrite((d/'tier2.cjs').read_text()))+module('./policy.json','module.exports='+json.dumps(json.loads((d/'policy.json').read_text()),ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';')+module('./reserve.cjs',(d/'../inheritance-legacy-foundation/reserve.cjs').read_text())+'"./account.cjs":function')
one("Slots:load('./slots.cjs')}})();const {Account,WorldProgress,WorldTopology,EquipmentRegistry,Trial,RarityTrial,Growth,Spectrum,Training,Slots}=AlphaDomain;","Slots:load('./slots.cjs'),Tier:load('./tier2.cjs')}})();const {Account,WorldProgress,WorldTopology,EquipmentRegistry,Trial,RarityTrial,Growth,Spectrum,Training,Slots,Tier}=AlphaDomain;\n"+(d/'runtime.cjs').read_text())
# training module cap extension (does not modify old implementation).
one('function capacityReached(i){return i.level>=10+i.grade*5}', 'function capacityReached(i){return i.level>=(i.generation===2?20+i.grade*5:10+i.grade*5)}')
# modify game only, not embedded modules nor runtime helper.
a=html.index('let storageBlocked=false');pre,html=html[:a],html[a:]
one('Account.validate(JSON.parse(lastRaw))','Account.load(JSON.parse(lastRaw))')
one('x.version===30009))candidate','x.version===30009||x.version===30010))candidate')
html=html.replace("RarityTrial.value(","tierValue(").replace("10+i.grade*5","levelCap(i)")
one('i.sp+=3+i.grade','i.sp+=spPerLevel(i)')
one('naturalWeaponGain(i)};log','naturalWeaponGain(i);Tier.awaken(i)};log')
one('function effectiveStat(i,k){return stat(i,k)+refinedPoints(i,k)}','function effectiveStat(i,k){return stat(i,k)+refinedPoints(i,k)+Tier.awake(i,k)}')
one("function itemLabel(i){\n if(!i)return '';","function itemLabel(i){\n if(!i)return '';if(Tier.isTier2(i))return i.name;")
one("function weaponTier(i){return","function weaponTier(i){if(Tier.isTier2(i))return 'Tier II';return")
one("function tierWeaponPanel(i){","function tierWeaponPanel(i){if(Tier.isTier2(i))return tier2PathUI(i);")
one('Tier II not active.','Tier II forge available after Realm I completion.')
one('function evolve(j){let i=s.items[s.selected];','function evolve(j){let i=s.items[s.selected];if(Tier.isTier2(i))return evolveTier2(j);')
one('function identityContribution(i,k){return isHybrid(i)?i.grade*.1*Trial.weight(i.family,i.identity,k):i.identity===k?i.grade*.1:0}',"function identityContribution(i,k){const v=Tier.isTier2(i)?Tier.value(i,'discipline'):i.grade*.1;return isHybrid(i)?v*Trial.weight(i.family,i.identity,k):i.identity===k?v:0}")
# Avoid Tier I evolution controls for Tier II.
start=html.index('${!i.grade?identityNames(i).map');end=html.index('Further evolution not implemented.',start)+len('Further evolution not implemented.')+3
html=html[:start]+'${Tier.isTier2(i)?tierEvolutionUI(i):('+html[start+2:end-1]+')}'+html[end:]
# challenge real combat loop and no rewards to the cloned account.
one('function tick(dt){if(!s.running','function tick(dt){if(guardianChallenge&&!batch){challengeTick(dt);return}normalTick(dt)}function normalTick(dt){if(!s.running')
one("if(s.hp<=0){addEff(effRow()", "if(s.hp<=0){if(challengeSim){challengeSim.outcome='loss';return}addEff(effRow()")
one('function reward(){\n const before','function reward(){\n if(challengeSim){challengeSim.outcome="win";return}\n const before')
one('  baseReward();\n  const trainingChanged','  const tierChanged=Tier.eligible(s,floor,e.boss);if(tierChanged)for(const drop of Tier.normal(s,floor,e.boss,Math.random))log("Found "+drop);\n  baseReward();\n  const trainingChanged')
one('}else if(trainingChanged){Account.validate(s);','}else if(trainingChanged||tierChanged){Account.validate(s);')
one("if(floor===1000)log('Hollow Monarch defeated. Realm II is not available in this candidate.');","if(floor===1000)log('Hollow Monarch defeated. Clear all Realm I floors for the flexible forge signature.');")
one("Higher Tier equipment and restoration are not available yet.","Tier II forge requires all five guardians. Realm II is not playable yet.")
one("function render(){if(storageBlocked)","function render(){if(guardianChallenge&&!storageBlocked){const t=document.createElement('template');t.innerHTML=challengeUI();patch(document.getElementById('app'),t.content);return}if(storageBlocked)")
one("&&s.running&&!importing&&!storageBlocked){tick(.2);render()}","&&(s.running||guardianChallenge)&&!importing&&!storageBlocked){tick(.2);render()}")
one("if(document.hidden)save();else{catchup(s.savedAt);save();render()}","if(document.hidden){guardianChallenge=null;save()}else{catchup(s.savedAt);save();render()}")
# forge access in merchant and guardian journal.
one('${pilotShopUI()}<h3>Materials','${pilotShopUI()}${guardianForgeUI()}<h3>Materials')
one('${guardianRewardPreview()}','''${guardianRewardPreview()}<button onclick="setTab('merchant')">Tier II forge · ${Tier.unlocked(s)?'Components unlocked':'Unlock at floor 800'}</button>''')
one(' · +\'+fmt(refinedPoints(i,m[0]))+\' refined\':\'\'}</small>', ' · +\'+fmt(refinedPoints(i,m[0]))+\' refined\':\'\'}${Tier.awake(i,m[0])?\' · +\'+Tier.awake(i,m[0])+\' inherited\':\'\'}</small>')
# correct spectrum cross-tier displayed quote, not just execution.
one("let q=allowed(i,k)?Math.max(0,Math.min(v,cap(i)-stat(i,k),crystalCapacity(i))):0;return", "let q=allowed(i,k)?Math.max(0,Math.min(v,cap(i)-stat(i,k),crystalCapacity(i))):0;if(q&&i.cat==='weapon')q=Spectrum.plan({source:Spectrum.generation(c),target:Spectrum.generation(i),sourcePoints:v,requested:q,remainingCap:Math.max(0,cap(i)-stat(i,k)),capacity:crystalCapacity(i)}).received;return")
html=pre+html
html=html.replace('0.5.0-alpha.1','0.5.0-alpha.2')
if '--check' in sys.argv:assert (d/'index.html').read_text()==html
else:(d/'index.html').write_text(html)
print('PASS A5d reproducible build')
