// Presentation-only controls and requirements. Core gameplay functions remain authoritative.
let uiExpanded=Object.create(null),evoBranch=0,evoTrait=0,legacyIdentityDraft=0,legacyTraitDraft={},synthesisQty='1',powderQty='1',shopSection='Materials',shopItem='',presetName='Assault',starterFamily='Sword',portalTarget='',xpCustom=false;
const detailViews=['Overview','Evolution','Synthesis','Training','Refinement','Mastery','Abilities','Spectrum'];
const qtyItems=(values=[1,5,10,100,'max'])=>values.map(n=>[String(n),n==='max'?'Max':String(n)]);
function selectField(label,value,options,change,disabled=false){
 return '<label class="select-field"><span>'+safe(label)+'</span><select aria-label="'+safe(label)+'" '+(disabled?'disabled ':'')+'onchange="'+safe(change)+'">'+options.map(([v,n,off])=>'<option value="'+safe(v)+'" '+(String(v)===String(value)?'selected ':'')+(off?'disabled':'')+'>'+safe(n)+'</option>').join('')+'</select></label>'
}
function toggleUI(key){uiExpanded[key]=!uiExpanded[key];render()}
function disclosure(key,title,sub,content){const open=!!uiExpanded[key];return '<div class="disclosure"><button class="disclosure-toggle" aria-expanded="'+open+'" onclick="toggleUI(\''+key+'\')"><span><b>'+safe(title)+'</b>'+(sub?'<small>'+safe(sub)+'</small>':'')+'</span><span aria-hidden="true">'+(open?'−':'+')+'</span></button>'+(open?'<div class="disclosure-body">'+content()+'</div>':'')+'</div>'}
function setDetail(v){if(!detailViews.includes(v))return;detailPage=v;render()}
function selectGear(j){if(!Number.isSafeInteger(j)||!s.items[j])return;s.selected=j;evolutionChoice='';evoBranch=0;evoTrait=0;legacyIdentityDraft=0;legacyTraitDraft={};detailPage='Overview';render()}
function showEvolution(){setDetail('Evolution')}
function row(label,current,target,kind='number',source=''){const hints={'Equipment level':'Earn EXP from combat or use level-up powder.','Gold':'Earn gold from combat or sell spare materials.','Cores':'Earn cores from first boss clears, or buy them in the Merchant for 150g each.'};return {label,current,target,kind,source:source||hints[label]||'',ok:kind==='bool'?!!current:current>=target}}
function attrGoal(i,k,n,offset=0){const m=Object.entries(mats).find(([,v])=>v[0]===k),owned=m?(s.materials[m[0]]||0):0,raw=stat(i,k)+offset;const source=m&&raw<n?m[0]+' · '+owned+' owned · '+Math.ceil((n-raw)/m[1][1])+' synthesis uses needed · '+fmt(i.sp)+' SP available':'';return row(statLabel(k)+' (base)',raw,n,'number',source)}
function identityRows(i){const rows=[row('Permanent identity',!!i.identity,true,'bool','Choose an identity below.')];return rows}
function traitRows(i){return [2,3,4].filter(g=>g<=i.grade).map(g=>row(gradeNames[g]+' trait',Number.isInteger(i.traits?.[g]),true,'bool','Choose the missing trait below.'))}
function disciplineRows(i,total,id=i.identity){
 if(!id)return [];
 if(isHybrid(i))return Object.entries(Trial.requirements(i.family,id,total)||{}).map(([k,n])=>attrGoal(i,k,n));
 return [attrGoal(i,requirement(i),total)];
}
// All supported Tier I weapon families, normal torso/legs, and Ring I.
function evolutionRequirements(i,j=0){
 if(!i||Slots.isPilot(i)||Tier.isTier2(i)||i.grade>= (i.cat==='weapon'?8:4))return null;
 const g=i.grade,rs=[];
 if(g===0){
  rs.push(row('Equipment level',i.level,5),row('Gold',s.gold,250));
  if(i.cat==='weapon'){
   rs.push(row('Cores',s.cores,1));
   if(isHybrid(i))rs.push(...disciplineRows(i,12,identities(i)[j]));
   else {const f=forms[i.family],r=f.req[j];rs.push(attrGoal(i,r[0],r[1],r[0]==='Attack'?f.base:0))}
  }else if(i.cat==='accessory')rs.push(attrGoal(i,ringKeys[j],5));
 }else if(g===1){
  rs.push(row('Equipment level',i.level,8),row('Gold',s.gold,750),row('Cores',s.cores,1),...identityRows(i));
 }else if(g===2||g===3){
  rs.push(row('Equipment level',i.level,g===2?15:20),row('Gold',s.gold,g===2?1500:5000),row('Cores',s.cores,g===2?2:4),...identityRows(i),...traitRows(i),...disciplineRows(i,g===2?60:100));
  if(g===2&&i.cat==='weapon')rs.push(attrGoal(i,'Attack',90));
  if(g===3)rs.push(row('Lifetime floors cleared',lifetimeCleared(),60,'number','This is the existing lifetime-clear gate, not your current floor.'));
 }else{
  const r=RarityTrial.get(g+1);
  if(!r)return null;
  rs.push(row('Equipment level',i.level,r.requiredLevel),row('Gold',s.gold,r.gold),row('Cores',s.cores,r.cores),...identityRows(i),...traitRows(i),attrGoal(i,'Attack',r.requiredAttack),...disciplineRows(i,r.requiredDiscipline));
  if(!RarityTrial.valid(i,EquipmentRegistry,Trial))rs.push(row('Supported weapon form',false,true,'bool','Complete the existing identity/trait requirements.'));
 }
 rs.push(row('Combat paused',!s.running,true,'bool','Pause combat before evolving.'));
 return rs;
}
function goalTarget(i,j){const id=i.grade?i.identity:identities(i)[j],g=i.grade+1;
 if(i.cat==='weapon')return weaponTitle(i.family,id,g,gradeNames[g]);
 if(!i.grade)return i.cat==='armor'?identityNames(i)[j]+' '+armorPart(i):identityNames(i)[j];
 return (i.grade===1?'Greater ':'')+itemLabel(i)+' · '+gradeNames[g];
}
function goalRowUI(r){
 const value=r.kind==='bool'?(r.ok?'Ready':'Required'):(r.label==='Equipment level'?'+':'')+fmt(r.current)+' / '+(r.label==='Equipment level'?'+':'')+fmt(r.target);
 return '<div class="goal-row '+(r.ok?'met':'missing')+'"><div><b>'+safe(r.label)+'</b>'+(!r.ok&&r.source?'<small>'+safe(r.source)+'</small>':'')+'</div><div class="goal-value"><span class="goal-dot" aria-hidden="true">'+(r.ok?'✓':'○')+'</span> '+safe(value)+'</div></div>'
}
function evolutionGoal(i,overview=false){
 if(Slots.isPilot(i))return '';
 if(Tier.isTier2(i))return overview?'<div class="goal-card"><h3>Tier II evolution</h3><p>'+safe(gradeNames[i.grade])+' · '+(i.grade===4?'Current playtest cap':'Check the next form’s requirements')+'</p><button onclick="showEvolution()">View evolution</button></div>':'';
 const g=i.grade,rs=evolutionRequirements(i,evoBranch);
 if(!rs)return '<div class="goal-card"><h3>Current evolution cap</h3><b>'+safe(gradeNames[g])+'</b><small class="block">'+(i.cat==='weapon'?'Tier I complete. Continue training, mastering and refining or work toward the Tier II forge.':'Further rarity evolution is not implemented for this equipment.')+'</small></div>';
 const done=rs.filter(x=>x.ok).length,ready=done===rs.length&&!storageBlocked&&!importing,target=goalTarget(i,evoBranch);
 return '<section class="goal-card" aria-label="Next evolution"><div class="goal-head"><div><small>Next evolution · '+safe(gradeNames[g+1])+(g>=4?' (playtest)':'')+'</small><h3>'+safe(target)+'</h3></div><span class="goal-badge '+(ready?'ready':'')+'">'+(ready?'Ready':done+'/'+rs.length+' met')+'</span></div>'+
 (!g?selectField('Evolution path',evoBranch,identities(i).map((id,j)=>[j,goalTarget(i,j)+' — '+statLabel(id)]),'evoBranch=Number(this.value);render()')+'<small class="block">'+safe(identityText(i,1,identities(i)[evoBranch]))+'</small>':'')+
 '<div class="goal-list">'+rs.map(goalRowUI).join('')+'</div>'+
 (overview?'<div class="goal-actions"><button class="primary" onclick="showEvolution()">'+(ready?'Review evolution':'Evolution details')+'</button><button onclick="setDetail(\'Synthesis\')">Synthesis</button></div>':
 '<div class="goal-actions">'+((g>=1&&g<=3)?selectField('Trait on evolution',evoTrait,traitOptions(i,g+1).map(([n,t],j)=>[j,n]),'evoTrait=Number(this.value);render()')+'<small class="block">'+safe(traitOptions(i,g+1)[evoTrait]?.[1]||'')+'</small>':'')+
 evolutionAbility(i)+(g>=4?'<button class="primary" '+(ready&&rarityTrialReady(i)?'':'disabled')+' onclick="if(confirm(\'Advance with temporary rarity balance?\'))advanceRarityTrial()">Advance to '+safe(gradeNames[g+1])+'</button>':'<button class="primary" '+(ready?'':'disabled')+' onclick="if(confirm(\'Evolve this equipment? Level returns to +0; identity or trait is permanent.\'))evolve('+(!g?evoBranch:evoTrait)+')">Evolve to '+safe(gradeNames[g+1])+'</button>')+
 '<button onclick="setDetail(\'Synthesis\')">Go to synthesis</button></div>')+
 '<small class="block">Requirements use base synthesized/developed stats, not refinement, mastery or inherited bonuses. Evolution resets equipment level and EXP; developed attributes remain.</small></section>'
}
function evolutionAbility(i){if(i.grade>=(Tier.isTier2(i)||i.cat!=='weapon'?4:8))return '';const list=Object.keys(i.abilities||{}).filter(k=>i.abilities[k]<Math.min(5,i.grade+2));return list.length?selectField('Optional free ability rank',evolutionChoice,[['','None'],...list.map(k=>[k,k+' → Rank '+(i.abilities[k]+1)])],'evolutionChoice=this.value;render()',s.running):''}
function compactIdentity(i){const needed=needsIdentityChoice(i),ids=identities(i);return '<div class="ability"><b>Permanent identity: '+safe(statLabel(i.identity||'Unassigned'))+'</b>'+ (i.identity?'<small class="block">'+safe(identityText(i))+'</small>':'')+(needed?selectField('Choose legacy identity',legacyIdentityDraft,ids.map((id,j)=>[j,statLabel(id)]),'legacyIdentityDraft=Number(this.value);render()',s.running)+'<small>'+safe(identityText(i,i.grade,ids[legacyIdentityDraft]))+'</small><button '+(s.running?'disabled':'')+' onclick="if(confirm(\'Choose permanent identity?\'))selectIdentity(legacyIdentityDraft)">Choose identity</button>':'')+(i.special&&i.cat!=='accessory'?'<small class="block">Legacy specialization: '+safe(i.special)+'</small>':'')+'</div>'}
function compactTraits(i){return [2,3,4].filter(g=>g<=i.grade).map(g=>{const opts=traitOptions(i,g),j=i.traits?.[g],choice=legacyTraitDraft[g]??0,blocked=s.running||!i.identity||[2,3,4].some(k=>k<g&&!Number.isInteger(i.traits?.[k]));return '<div class="ability"><b>'+gradeNames[g]+' trait</b>'+(Number.isInteger(j)?'<small class="block">'+safe(opts[j]?.join(' · ')||'Selected')+'</small>':selectField('Choose '+gradeNames[g]+' trait',choice,opts.map(([n,t],j)=>[j,n]),'legacyTraitDraft['+g+']=Number(this.value);render()',blocked)+'<small>'+safe(opts[choice]?.[1])+'</small><button '+(blocked?'disabled':'')+' onclick="if(confirm(\'Choose permanent trait?\'))chooseTrait('+g+',legacyTraitDraft['+g+']??0)">Choose free trait</button>')+'</div>'}).join('')}
function evolutionScreen(i){return (Tier.isTier2(i)?evolutionAbility(i)+tierEvolutionUI(i):evolutionGoal(i))+compactIdentity(i)+compactTraits(i)+(i.cat==='weapon'?disclosure('growth','Natural growth','Optional development focus',()=>growthUI(i))+disclosure('lineage','Full weapon lineage','All rarity forms',()=>weaponRegistryUI(i)):'')}
function compactAllocation(){const a=s.donorTraining.allocation,disabled=s.running||Training.active(s),presets=[80,50,100,0],custom=xpCustom||!presets.includes(a.share);return '<div class="ability"><h3>Weapon EXP allocation</h3><small class="block">'+(weapons().length===1?'One weapon equipped: receives 100%.':'Choose which weapon receives the larger share.')+'</small>'+selectField('Distribution basis',a.mode,[['combat','Fighting / standby'],['slot','Primary / secondary']],'setAllocation(this.value,s.donorTraining.allocation.share)',disabled)+selectField('Weapon EXP split',custom?'custom':a.share,[...presets.map(v=>[v,v+' / '+(100-v)]),['custom','Custom split']],'chooseXPSplit(this.value)',disabled)+(custom?'<label class="select-field"><span>First weapon share (%)</span><input id="custom-share" aria-label="Custom Weapon EXP first share" type="number" inputmode="numeric" min="0" max="100" step="1" value="'+a.share+'" '+(disabled?'disabled':'')+' onchange="setAllocation(s.donorTraining.allocation.mode,this.value)"></label>':'')+(Training.active(s)?'<p>Training '+safe(itemLabel(Training.getItem(s,s.donorTraining.activeId)))+'</p><button onclick="stopTraining()">Stop queue and restore</button>':'')+'</div>'}
function chooseXPSplit(v){if(s.running||Training.active(s))return;if(v==='custom'){xpCustom=true;render()}else{xpCustom=false;setAllocation(s.donorTraining.allocation.mode,v)}}
function compactCombatSettings(e){const a=s.donorTraining.allocation;return disclosure('combat-setup','Combat settings',strategy()+' · '+(weapons().length===1?'100% EXP (one weapon)':a.share+'/'+(100-a.share)+' EXP')+(Training.active(s)?' · donor queue active':''),()=>compactAllocation()+combatUI(e))}
function compactWorld(){return disclosure('world','World travel & guardians',expandedTotal()+'/1000 actual clears',()=>portalUI()+guardianRewardPreview()+'<button onclick="openForge()">Tier II forge · '+(Tier.unlocked(s)?'Components unlocked':'Unlock at floor 800')+'</button>')}
function compactStarter(){return '<div class="start-choice"><h3>Choose a starting weapon</h3>'+selectField('Starting weapon',starterFamily,Object.keys(forms).map(f=>[f,starterTitle(f)+' — '+f+(Trial.isTrial(f)?' (hybrid trial)':'')]),'starterFamily=this.value;render()')+'<button class="primary" onclick="choose(starterFamily)">Begin expedition</button></div>'}
function compactPortal(){const cards=WorldProgress.portals(s.pilotWorld,Account.CAP).slice(0,Account.CAP/200+1),opts=cards.map(p=>[p.id,p.name+' · '+p.clearedThrough+'/200'+(!p.available?' · unavailable':!p.access?' · locked':p.legacyPermit?' · legacy access':''),!p.canTravel||!s.chosen]);const selected=opts.find(x=>x[0]===portalTarget&&!x[2])||opts.find(x=>!x[2]);return '<div class="ability"><h3>World travel</h3><small class="block">Shared equipment and resources; travel pauses combat.</small>'+selectField('Destination',selected?.[0]||'',[['','Choose a biome',true],...opts],'portalTarget=this.value;render()',!selected)+'<button '+(selected?'':'disabled')+' onclick="enterBiome(\''+safe(selected?.[0]||'')+'\')">Travel</button>'+(s.pilotWorld.legacyLifetime!==null?(expanded()?'<button onclick="returnLegacy()">Return to original expedition</button>':s.pilotWorld.position?'<button onclick="resumeExpanded()">Resume expanded expedition</button>':''):'')+'</div>'}
function compactPresets(){return '<div class="ability"><small class="block">Pause to save/load gear and strategy.</small>'+selectField('Preset',presetName,['Assault','Guardian','Sustain','Prospector','Specialist'].map(n=>[n,n+(s.presets?.[n]?.length?' · '+s.presets[n].length+' items':' · empty')]),'presetName=this.value;render()')+'<div class="goal-actions"><button '+(s.running||Training.active(s)?'disabled':'')+' onclick="preset(presetName,false)">Save preset</button><button '+(s.running||Training.active(s)||!s.presets?.[presetName]?.length?'disabled':'')+' onclick="preset(presetName,true)">Load preset</button></div></div>'}
function synthesisPanel(i){return '<h3>Synthesis</h3><small class="block">'+fmt(i.sp)+' SP available · 1 SP per material</small>'+selectField('Synthesis quantity',synthesisQty,qtyItems([1,5,10,'max']),'synthesisQty=this.value;render()')+'<div class="synth-grid">'+Object.entries(mats).filter(([k,m])=>allowed(i,m[0])).map(([k,m])=>{const count=Math.min(quantity(synthesisQty),synthCount(i,k));return '<div class="ability"><div class="stat-label"><b>'+safe(statLabel(m[0]))+'</b><strong>'+stat(i,m[0])+'/'+cap(i)+'</strong></div><progress aria-label="'+safe(m[0])+' synthesis progress" value="'+stat(i,m[0])+'" max="'+cap(i)+'"></progress><small class="block">'+safe(k)+' · '+fmt(s.materials[k]||0)+' owned · up to +'+m[1]+' per use</small><button class="full" '+(count?'':'disabled')+' onclick="synth(\''+k+'\',synthesisQty)">'+(count?'Synthesize '+count+' · +'+Math.min(count*m[1],cap(i)-stat(i,m[0])):safe(synthReason(i,k)||'Unavailable'))+'</button></div>'}).join('')+'</div>'}
function powderControls(i,pilot=false){const cap=pilot?Slots.pilot(i).cap:levelCap(i),can=Math.max(0,Math.min(quantity(powderQty),s.powders||0,cap-i.level)),disabled=!can||pilot&&!pilotPaused();return selectField('Powder quantity',powderQty,qtyItems([1,5,'max']),'powderQty=this.value;render()',pilot&&!pilotPaused())+'<button '+(disabled?'disabled':'')+' onclick="'+(pilot?'powderPilot':'powder')+'(powderQty)">Use '+can+' powder'+(can===1?'':'s')+'</button>'}
function compactTraining(i){return '<h3>Training</h3><p>Level-up powder · '+fmt(s.powders||0)+' owned</p><small class="block">One normal level per powder, up to the grade cap. Mastery requires combat XP.</small>'+powderControls(i)}
function openForge(){merchantTab='buy';shopSection='Tier II forge';shopItem='';setTab('merchant')}
function setMerchantMode(v){if(!['buy','sell'].includes(v))return;merchantTab=v;shopSection='Materials';shopItem='';render()}
function changeShopSection(v){shopSection=v;shopItem='';render()}
function merchantUI(){
 const buy=merchantTab==='buy',sections=buy?['Materials','Equipment','Training & ability coins','Armor workshop','Tier II forge']:['Materials','Spare weapons'];
 if(!sections.includes(shopSection))shopSection='Materials';
 let body='',qty=false;
 if(shopSection==='Materials'){
  const items=[...Object.keys(mats),'Core'];if(!items.includes(shopItem))shopItem=items[0];const k=shopItem,stock=k==='Core'?s.cores:s.materials[k]||0,price=k==='Core'?(buy?150:30):(buy?12:3);
  qty=true;body=selectField('Material',k,items.map(a=>[a,a+(a==='Core'?'': ' — '+statLabel(mats[a][0]))+' ('+fmt(a==='Core'?s.cores:s.materials[a]||0)+' owned)']),'shopItem=this.value;render()')+shopRow(k,stock,price,(buy?'buy':'sell')+'(\''+k+'\',shopQty)',buy);
 }else if(shopSection==='Training & ability coins'){
  const items=['Powder',...Object.keys(abilities)];if(!items.includes(shopItem))shopItem=items[0];const k=shopItem;
  qty=true;body=selectField('Training item',k,items.map(a=>[a,a==='Powder'?'Level-up powder':a+' coin']),'shopItem=this.value;render()')+shopRow(k==='Powder'?'Level-up powder':k+' coin',k==='Powder'?s.powders||0:coins()[k]||0,25,k==='Powder'?'buyPowder(shopQty)':"buyCoin('"+k+"',shopQty)",true)+'<small class="block">Temporary playtest purchases.</small>';
 }else if(shopSection==='Equipment'){
  const items=['Torso','Legs','Ring',...Object.keys(forms)];if(!items.includes(shopItem))shopItem=items[0];const k=shopItem,ring=k==='Ring',locked=ring&&!Slots.gate(s,'accessory-ring-1'),name=k==='Torso'?'Spare torso':k==='Legs'?'Spare legs':ring?'Copper Ring':starterTitle(k),action=ring?'buyRing()':k==='Torso'||k==='Legs'?"buyArmor('"+k+"')":"buyWeapon('"+k+"')";
  body=selectField('Equipment item',k,items.map(a=>[a,a==='Torso'?'Spare torso':a==='Legs'?'Spare legs':a==='Ring'?'Copper Ring':starterTitle(a)+' — '+a]),'shopItem=this.value;render()')+'<div class="entry"><div><b>'+safe(name)+'</b><small>100g · one item'+(locked?' · Ring I unlocks at lifetime floor 20':'')+'</small></div><button '+(s.gold<100||locked?'disabled':'')+' onclick="'+safe(action)+'">Buy · 100g</button></div>';
 }else if(shopSection==='Armor workshop')body=pilotShopUI();
 else if(shopSection==='Tier II forge')body=guardianForgeUI();
 else {
  const items=s.items.map((x,j)=>({x,j})).filter(({x,j})=>x.cat==='weapon'&&!s.equipped.includes(j)&&!x.locked&&!trainingProtected(x));if(!items.some(({j})=>String(j)===shopItem))shopItem=items.length?String(items[0].j):'';const selected=items.find(({j})=>String(j)===shopItem);
  body=selected?selectField('Spare weapon',shopItem,items.map(({x,j})=>[j,itemLabel(x)+' +'+x.level]),'shopItem=this.value;render()')+'<button class="danger" onclick="if(confirm(\'Sell this weapon permanently? Mastery and refined stats are lost. Spectrumization refunds half of refinement materials.\'))sellGear('+selected.j+')">Sell · '+25*(selected.x.grade+1)+'g</button>':'<p class="empty-state">No unlocked, unequipped spare weapons.</p>';
 }
 return '<div class="merchant-controls"><div class="tabs" style="grid-template-columns:1fr 1fr">'+['buy','sell'].map(v=>'<button aria-pressed="'+(v===merchantTab)+'" onclick="setMerchantMode(\''+v+'\')">'+(v==='buy'?'Buy':'Sell')+'</button>').join('')+'</div>'+selectField('Shop section',shopSection,sections.map(x=>[x,x]),'changeShopSection(this.value)')+(qty?selectField('Quantity',shopQty,qtyItems(),'shopQty=this.value;render()'):'')+'</div><div class="shop-selection">'+body+'</div>'
}
