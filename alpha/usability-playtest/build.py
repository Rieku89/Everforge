from pathlib import Path
import hashlib,sys,re,json
d=Path(__file__).resolve().parent
parent=(d/'../guardian-tier-playtest/index.html').read_bytes()
assert hashlib.sha256(parent).hexdigest()==(d/'parent.sha256').read_text().strip()
html=parent.decode()
def one(a,b):
 global html
 assert html.count(a)==1,(a[:200],html.count(a))
 html=html.replace(a,b,1)
def segment(start,end,new,offset=0):
 global html
 a=html.index(start,offset);b=html.index(end,a+len(start));html=html[:a]+new+html[b:]
one('</style>',(d/'ui.css').read_text()+'\n</style>')
one('let storageBlocked=false,batch=false,importing=false,lastRaw=null;','let storageBlocked=false,batch=false,importing=false,lastRaw=null;\n'+(d/'ui.cjs').read_text())
# Stable selectors: browser value is a property, not the selected attribute.
one("if(a.tagName==='SELECT'&&document.activeElement===a)continue;if(a.tagName==='INPUT'&&a.id==='farmChoice'&&document.activeElement!==a&&a.value!==b.value)a.value=b.value;", "if(a.tagName==='SELECT'){if(document.activeElement!==a){patch(a,b);if(a.value!==b.value)a.value=b.value}continue}if(a.tagName==='INPUT'&&['farmChoice','custom-share'].includes(a.id)&&document.activeElement!==a&&a.value!==b.value)a.value=b.value;")
# UI functions here only; never change underlying rules/actions.
one('function gearCard(j){','function gearCard(j){')
one("onclick=\"s.selected=${j};evolutionChoice='';render()\"","onclick=\"selectGear(${j})\"")
# Keep the actual allocation handler and use native compact selectors in combat.
a=html.index('function allocationUI(){');b=html.index('\n}',a)+2
html=html[:a]+'function allocationUI(){return compactAllocation()}'+html[b:]
a=html.index('function portalUI(){');b=html.index('\n}',a)+2
html=html[:a]+'function portalUI(){return compactPortal()}'+html[b:]
one("<div class=\"tabs strategy-tabs\">${['Adaptive','Aggressive','Defensive','Manual'].map(v=>`<button aria-pressed=\"${strategy()===v}\" onclick=\"setStrategy('${v}')\">${v}</button>`).join('')}</div>","${selectField('Combat strategy',strategy(),['Adaptive','Aggressive','Defensive','Manual'].map(v=>[v,v]),'setStrategy(this.value)',Training.active(s))}")
# Condense the initial choice and move secondary settings behind explicit disclosures.
a=html.index('${!s.chosen?`<div class="start-choice">');b=html.index('\n <div class="combat-actions">',a)
html=html[:a]+"${!s.chosen?compactStarter():''}"+html[b:]
one("${allocationUI()}${portalUI()}${guardianRewardPreview()}<button onclick=\"setTab('merchant')\">Tier II forge · ${Tier.unlocked(s)?'Components unlocked':'Unlock at floor 800'}</button>${combatUI(e)}","${compactCombatSettings(e)}${compactWorld()}")
# overview goal first, then actual stat bars and settings. Replace all 8 detail tabs with labeled selector.
a=html.index('<div class="tabs detail-tabs">');b=html.index('<div class="stats">',a)
html=html[:a]+"<div class=\"compact-detail\">${selectField('Equipment view',detailPage,detailViews.map(v=>[v,v]),'setDetail(this.value)')}</div><div ${detailPage==='Overview'?'':'hidden'}>${evolutionGoal(i,true)}"+html[b:]
# Replace old trait/identity repeats and all evolution controls with compact goal UI.
one('${identityUI(i)}${traitUI(i)}</div><div ${detailPage===\'Synthesis\'?\'\':\'hidden\'}>',"${disclosure('identity','Identity & traits',i.identity?statLabel(i.identity):'Unassigned',()=>compactIdentity(i)+compactTraits(i))}</div><div ${detailPage==='Synthesis'?'':'hidden'}>")
a=html.index("<div ${detailPage==='Synthesis'?'':'hidden'}>");b=html.index("<div ${detailPage==='Refinement'?'':'hidden'}>",a)
html=html[:a]+"<div ${detailPage==='Synthesis'?'':'hidden'}>${detailPage==='Synthesis'?synthesisPanel(i):''}</div>"+html[b:]
a=html.index("<div ${detailPage==='Evolution'?'':'hidden'}>");b=html.index('</div>`}</div></div></section><section id="panel-merchant"',a)
html=html[:a]+"<div ${detailPage==='Evolution'?'':'hidden'}>${detailPage==='Evolution'?evolutionScreen(i):''}"+html[b:]
# Preset selector and advanced slot catalog disclosure.
a=html.index('<div ${eqPage===\'presets\'?\'\':\'hidden\'}>');b=html.index("<div ${eqPage==='gear'?'':'hidden'}>",a)
html=html[:a]+"<div ${eqPage==='presets'?'':'hidden'}>${eqPage==='presets'?compactPresets():''}</div>"+html[b:]
one("${!bagView?armorSlotUI()+accessoryCatalogUI():''}","${!bagView?disclosure('catalogs','Equipment slots & design catalogs','13 slots · future designs included',()=>armorSlotUI()+accessoryCatalogUI()):''}")
one('showArmorSlots=true, openArmorSet=null','showArmorSlots=false, openArmorSet=null')
# Merchant: single selection and transaction, separate categories.
a=html.index('<div class="tabs" style="grid-template-columns:1fr 1fr">${[\'buy\',\'sell\']');b=html.index('</section><section id="panel-relics"',a)
html=html[:a]+"${tab==='merchant'?merchantUI():''}"+html[b:]
# Refinement quantity selector.
one("<div class=\"qty\">${[1,5,10,100,'max'].map(n=>`<button aria-pressed=\"${String(refineQty)===String(n)}\" onclick=\"refineQty='${n}';render()\">${n==='max'?'Max':n}</button>`).join('')}</div>","${selectField('Refinement quantity',refineQty,qtyItems(),'refineQty=this.value;render()')}")
# Powder controls (normal and bounded pilot).
a=html.index('function trainingUI(i){');b=html.index(' function stat(i,k)',a)
html=html[:a]+"function trainingUI(i){return compactTraining(i)}"+html[b:]
one("'<div class=\"tabs\">'+[1,5,'max'].map(n=>'<button '+(pilotPaused()&&s.powders&&i.level<p.cap?'':'disabled')+' onclick=\"powderPilot(\\''+n+'\\')\">Use '+n+' powder</button>').join('')+'</div></div>'","powderControls(i,true)+'</div>'") if "'<div class=\"tabs\">'+[1,5,'max'].map(n=>'<button '+(pilotPaused()" in html else None
# previous pilot HTML joins the quantity buttons in the same string; use exact span.
a=html.index('<div class="tabs">\'+[1,5,\'max\'].map(n=>\'<button \'+(pilotPaused()')
b=html.index("+'</div></div>'",a)
html=html[:a]+"'+powderControls(i,true)"+html[b:].replace("+'</div></div>'","+'</div>'",1)
one('Normal combat EXP, max +10. No SP, mastery, synthesis, evolution, refinement, or donor transfer.','Train to +10 with combat EXP or powder. This pilot has no rarity evolution, SP, synthesis, mastery, refinement or donor transfer.')
# Growth and archive selections.
a=html.index('<div class="tabs">\'+Growth.focuses.map');b=html.index("+'</div><small class=\"block\">Natural points:",a)
html=html[:a]+"'+selectField('Growth focus',focus,Growth.focuses.map(f=>[f,labels[f]]),'selectGrowthFocus(this.value)',s.running)"+html[b:].replace("+'</div><small class=\"block\">Natural points:","+'<small class=\"block\">Natural points:",1)
a=html.index('<div class="tabs">\'+f.variants.map');b=html.index("+'</div>'+[0,1,2,3,4,5,6,7,8].map",a)
html=html[:a]+"'+selectField('Lineage path',identity,f.variants.map(v=>[v.label,v.label]),'registryFamily='+JSON.stringify(i.family)+';registryBranch=this.value;render()')"+html[b:].replace("+'</div>'+[0,1,2,3,4,5,6,7,8].map","+[0,1,2,3,4,5,6,7,8].map",1)
a=html.index("return '<div class=\"tabs\">'+gradeNames.map");b=html.index("+'</div>'+q.members.map",a)
html=html[:a]+"return selectField('Design rarity',tierArmorGrade,gradeNames.map((g,j)=>[j,g]),'changeTierArmorGrade(Number(this.value))')"+html[b:].replace("+'</div>'+q.members.map","+q.members.map",1)
# Accessory archive category/tier.
a=html.index(' const tabs=[1,2,3].map(t=>');b=html.index(' const rows=AccessoryCatalog.entries',a)
html=html[:a]+""" const tabs=selectField('Design Tier',accessoryTier,[1,2,3].map(t=>[t,'Tier '+['','I','II','III'][t]]),'filterAccessoryCatalog(Number(this.value),accessoryCategory)');
 const types=selectField('Accessory category',accessoryCategory,['ring','amulet','cloak','talisman','brooch'].map(c=>[c,c]),'filterAccessoryCatalog(accessoryTier,this.value)');
"""+html[b:]
# Guarded Tier II forge families use select instead of row of six buttons.
a=html.index('<div class="tabs">\'+Tier.families.map');b=html.index("+'</div>'+x.stock.slice",a)
html=html[:a]+"'+selectField('Weapon family',tierFamily,Tier.families.map(f=>[f,f]),'tierFamily=this.value;render()')"+html[b:].replace("+'</div>'+x.stock.slice","+x.stock.slice",1)
# Correct early game inaccurate save copy and remove inert update buttons.
one('<button onclick="checkUpdate()">Check for update</button><button class="primary" id="updateButton" ${updateReady?\'\':\'hidden\'} onclick="applyUpdate()">Save &amp; Update</button>','<button class="primary" onclick="if(save())location.reload()">Save &amp; reload game</button>')
one('No production writes.</small></div><div class="save-group"><h3>Reset test account</h3><small class="block">Resets only the isolated candidate. Export a backup first.</small>','Your current alpha save is kept on this device.</small></div><div class="save-group"><h3>Reset alpha account</h3><small class="block">Resets this alpha save only. Export a backup first.</small>')
# Keep programmatic functions/rules; changes only UI strings and handlers.
html=html.replace('0.5.0-alpha.2','0.5.0-alpha.3')
if '--check' in sys.argv:assert (d/'index.html').read_text()==html
else:(d/'index.html').write_text(html)
print('PASS reproducible alpha.3 clarity pass from pinned alpha.2')
