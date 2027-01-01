let registryFamily=null,registryBranch=null;
// Read-only catalog overview inside existing gear Evolution panel.
// Actual evolution actions and existing requirements stay separate below.
function weaponTier(i){return i.cat==='weapon'&&EquipmentRegistry.implementedWeapon(i)?EquipmentRegistry.tierLabel(EquipmentRegistry.generationOf(i)):''}
function statLabel(k){return EquipmentRegistry.statLabel(k)}
function needsIdentityChoice(i){return i.cat==='weapon'?EquipmentRegistry.needsIdentityChoice(i):!!i.identityPending}
function weaponRegistryUI(i){
 if(i.cat!=='weapon')return '';
 if(Trial.isTrial(i.family))return `<section class="ability"><h3>Temporary ${safe(i.family)} trial</h3><p>Only for playtesting. No finalized names, Tier I tree or acquisition rules. ${safe(Trial.pair(i.family).join(' / '))}.</p><p>Current variant: ${safe(i.identity||'Common · balanced test weights')}</p><small>Existing grades 0–4 only; higher grades and tiers not implemented.</small></section>`;
 const info=EquipmentRegistry.resolve(i);
 const current=info.node;
 const family=EquipmentRegistry.familyInfo(i.family);
 if(!family||!EquipmentRegistry.implementedWeapon(i))return '<p>Unsupported weapon record. No evolution path inferred.</p>';
 return `<section class="ability"><h3>${safe(weaponTier(i))} · ${safe(i.family)} evolution paths</h3><small class="block">Saved weapon names and combat requirements are unchanged. Atlas names for future forms are preliminary.</small>
 <p><b>Current: ${safe(i.name)}</b> · ${safe(EquipmentRegistry.data.grades[i.grade])}${info.status==='identity-unresolved'?' · Identity not resolved; no branch inferred.':current?' · '+safe(current.identity||'Common root'):''}</p>
 ${family.variants.map(v=>`<button aria-pressed="${(registryFamily===i.family?registryBranch:current?.identity||family.variants[0].label)===v.label}" onclick="registryFamily='${safe(i.family)}';registryBranch='${safe(v.label)}';render()">${safe(v.label)}</button>`).join('')}
 <div class="stack">${EquipmentRegistry.lineage(i.family,registryFamily===i.family?registryBranch:current?.identity||family.variants[0].label).map(n=>{
  const status=n.id===current?.id?'Current':n.grade>4?'Planned · not playable':i.grade===0&&n.grade===1?'Branch option':n.identity&&n.identity!==i.identity&&i.grade>0?'Alternate identity':n.grade<i.grade?'Earlier form':n.grade>i.grade?'Later form':'Catalog';
  return `<div class="entry"><div><b>${safe(n.grade<=1?n.legacyRuntimeName:n.proposedName)}</b><small>${safe(n.rarity)} · ${safe(status)}${n.grade>=2?' · proposed name':''}</small></div></div>`;
 }).join('')}</div>
 <small class="block">Ethereal, Mythical, Legendary and Deity are preview-only. Tier II–IV and final hybrid trees remain design-only.</small></section>`;
}

function isHybrid(i){return i?.cat==='weapon'&&Trial.isTrial(i.family)}
function identityContribution(i,k){return isHybrid(i)?i.grade*.1*Trial.weight(i.family,i.identity,k):i.identity===k?i.grade*.1:0}
function hybridRequirementMet(i,id,total){const req=Trial.requirements(i.family,id,total);return !!req&&Object.entries(req).every(([k,n])=>stat(i,k)>=n)}
function gradeRequirementMet(i,total){return isHybrid(i)?hybridRequirementMet(i,i.identity,total):stat(i,requirement(i))>=total}
function gradeRequirementText(i,total,id=i.identity){return isHybrid(i)?Object.entries(Trial.requirements(i.family,id,total)||{}).map(([k,v])=>k+' '+v).join(' / '):statLabel(requirement(i))+' '+total}
function commonRequirementMet(i,j){if(i.cat==='weapon'){if(isHybrid(i))return hybridRequirementMet(i,identities(i)[j],12);const f=forms[i.family],r=f.req[j];return stat(i,r[0])+(r[0]==='Attack'?f.base:0)>=r[1]}return i.cat==='accessory'?stat(i,identities(i)[j])>=5:true}
function commonRequirementText(i,j,n){return isHybrid(i)?gradeRequirementText(i,n,identities(i)[j]):statLabel(identities(i)[j])+' '+n}
function trialIdentityText(i,g,id){const pair=Trial.pair(i.family),w=Trial.weights(i.family,id);return pair.map((k,j)=>k+' '+Math.round(w[j]*100)+'% weight · identity contribution +'+(g*10*w[j]).toFixed(1)+'%').join(' / ')}
