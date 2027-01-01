// Identity-safe presentation: never mutate historical item names or IDs.
const tierWeapon=(family,identity,grade)=>TierDisplay.weapons[[family,grade===0?'base':identity,grade].join('|')];
function weaponTitle(f,id,g,fallback){return tierWeapon(f,id,g)?.name||fallback}
function itemLabel(i){
 if(!i)return '';
 if(i.cat==='weapon'&&EquipmentRegistry.generationOf(i)===1)return weaponTitle(i.family,i.identity,i.grade,i.name);
 if(Slots.isPilot(i))return armorFormTitle(i.gearCatalogId,i.grade,Slots.display(i));
 return Slots.display(i);
}
function armorFormTitle(id,g,fallback){
 const p=TierDisplay.pieces[id+'|'+g];return p?(p.name||p.prefix+' · '+p.slot):fallback;
}
function armorSetTitle(q){return TierDisplay.sets[q.id]||q.displayName}
function starterTitle(f){return weaponTitle(f,null,0,names[f])}
function designAccessoryTitle(x){return TierDisplay.accessories[x.id]?.name||x.displayName}
function tierWeaponPanel(i){
 if(i.cat!=='weapon')return '';
 const f=EquipmentRegistry.familyInfo(i.family);if(!f)return '';
 const identity=registryFamily===i.family&&f.variants.some(v=>v.label===registryBranch)?registryBranch:i.identity||f.variants[0].label;
 return '<div class="ability"><h3>Tier I · '+safe(i.family)+' evolution paths</h3><p>Current: '+safe(itemLabel(i))+' · '+safe(gradeNames[i.grade])+'</p><small class="block">Approved names · '+(Trial.isTrial(i.family)?'temporary hybrid combat · ':'')+'upper four rarities use temporary balance. Tier II not active.</small><div class="tabs">'+f.variants.map(v=>'<button aria-pressed="'+(identity===v.label)+'" onclick="registryFamily=\''+i.family+'\';registryBranch=\''+v.label+'\';render()">'+safe(v.label)+'</button>').join('')+'</div>'+[0,1,2,3,4,5,6,7,8].map(g=>'<div class="entry"><div><b>'+safe(weaponTitle(i.family,identity,g,'Unknown form'))+'</b><small>'+safe(gradeNames[g])+(g===i.grade&&(g===0||identity===i.identity)?' · Current':g>4?' · Temporary balance':'')+'</small></div></div>').join('')+'</div>';
}
let tierArmorGrade=0;
function changeTierArmorGrade(g){if(Number.isInteger(g)&&g>=0&&g<=8){tierArmorGrade=g;render()}}
function tierArmorForms(q){
 if(!TierDisplay.sets[q.id])return null;
 return '<div class="tabs">'+gradeNames.map((g,j)=>'<button aria-pressed="'+(j===tierArmorGrade)+'" onclick="changeTierArmorGrade('+j+')">'+safe(g)+'</button>').join('')+'</div>'+q.members.map(id=>{
  const p=TierDisplay.pieces[id+'|'+tierArmorGrade];
  return '<div class="entry"><div><b>'+safe(armorFormTitle(id,tierArmorGrade,p.slot))+'</b><small>'+safe(p.visual||'Original individual visual description not recovered')+'</small></div><small>'+ (tierArmorGrade===0&&Object.hasOwn(Slots.data.pilots,id)?'Pilot':'Design only')+'</small></div>'
 }).join('');
}
