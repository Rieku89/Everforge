// All new armor uses a bounded pilot, never generic full armor effects.
let showArmorCatalog=false, showArmorSlots=true, openArmorSet=null;
function toggleArmorSlots(){showArmorSlots=!showArmorSlots;render()}
function toggleArmorSet(id){openArmorSet=openArmorSet===id?null:id;render()}
function toggleArmorCatalog(){showArmorCatalog=!showArmorCatalog;render()}
function pilotPaused(){return !s.running&&!Training.active(s)&&!storageBlocked&&!importing}
function acquirePilot(id){
 if(!pilotPaused()||!Slots.canAcquire(s,id))return false;
 const ok=checkpointChange(()=>{s.selected=Slots.acquire(s,id);bagView=true;log('Acquired '+Slots.display(s.items[s.selected]))});
 return ok
}
function equipPilot(j){
 if(!pilotPaused()||!Slots.isPilot(s.items[j])||!Slots.gate(s,Slots.slotFor(s.items[j])))return false;
 return checkpointChange(()=>{Slots.equip(s,j);s.hp=Math.min(s.hp,vit());bagView=false;clearRate()})
}
function unequipPilot(j){
 if(!pilotPaused()||!Slots.isPilot(s.items[j])||!s.equipped.includes(j))return false;
 return checkpointChange(()=>{Slots.unequip(s,j);s.hp=Math.min(s.hp,vit());bagView=true;clearRate()})
}
function powderPilot(n){
 const i=s.items[s.selected],p=Slots.pilot(i);
 if(!p||!pilotPaused())return false;
 const q=Math.min(quantity(n),s.powders||0,p.cap-i.level);if(!q)return false;
 return checkpointChange(()=>{for(let j=0;j<q;j++){s.powders--;Slots.gain(i,Slots.xp(i.level)-i.xp)}clearRate()})
}
function itemLabel(i){return Slots.display(i)}
function pilotEffectText(x){return Object.entries(x).map(([k,n])=>({Defense:'Physical defense +',Ward:'Magic defense +',Endurance:'Offline minutes +',Recovery:'HP per kill +',SpeedPct:'Attack speed +'}[k]+n+(k==='SpeedPct'?'%':''))).join(' · ')}
function armorSlotUI(){
 const m=Slots.loadout(s,s.equipped),rows=Slots.data.slots.map(x=>{const j=m[x.id],i=s.items[j],state=i?itemLabel(i):Slots.gate(s,x.id)?'Empty':x.released?'Unlock at lifetime '+x.gate:'Reserved';return '<div class="entry"><div><b>'+safe(Slots.labels[x.id])+'</b><small>'+safe(state)+'</small></div>'+(i?'<button onclick="s.selected='+j+';bagView=false;render()">Inspect</button>':'')+'</div>'}).join('');
 const memberships=Slots.membership(s);
 const sets=Object.entries(memberships).map(([id,ids])=>{const set=Slots.data.sets.find(x=>x.id===id);return '<div class="entry"><div><b>'+safe(set.displayName)+'</b><small>'+ids.length+'/'+set.members.length+' equipped · no bonus active</small></div></div>'}).join('');
 return '<button aria-expanded="'+showArmorSlots+'" onclick="toggleArmorSlots()">Equipment slots</button>'+(showArmorSlots?'<div class="ability">'+rows+(sets?'<h3>Equipped set membership</h3>'+sets:'')+'</div>':'')+'<button aria-expanded="'+showArmorCatalog+'" onclick="toggleArmorCatalog()">Armor design catalog · 27 recovered sets</button>'+(showArmorCatalog?'<div class="ability"><small class="block">Historical design reference; later redesign proposals tracked separately. Only nine marked pilot pieces can be acquired. No set bonuses or collection rewards.</small>'+Slots.data.sets.map(q=>'<div class="entry"><div><b>'+safe(q.displayName)+'</b><small>Tier '+q.generation+' · '+safe(q.weight)+'</small></div><button aria-expanded="'+(openArmorSet===q.id)+'" onclick="toggleArmorSet(\''+q.id+'\')">Pieces</button></div>'+(openArmorSet===q.id?'<small>'+safe(q.purpose)+'</small>'+q.members.map(id=>{const piece=Slots.data.pieces.find(x=>x.id===id);return '<div class="entry"><small>'+safe(piece.displayName)+' · '+safe(piece.slot)+'</small><small>'+ (Object.hasOwn(Slots.data.pilots,id)?'Pilot':'Design only')+'</small></div>'}).join(''):'')).join('')+'</div>':'')

}
function pilotShopUI(){
 return '<h3>Armor workshop</h3><small class="block">Helmets and gloves use recovered pilot costs; boots use the temporary floor-35 trial. Pause before acquisition.</small>'+['head','hands','feet'].map(slot=>{const key='armor-'+slot,gate=Slots.data.slots.find(x=>x.id===key).gate;return '<div class="ability"><b>'+safe(Slots.labels[key])+' · lifetime '+gate+'</b>'+(Slots.gate(s,key)?Object.values(Slots.data.pilots).filter(p=>p.slot===slot).map(p=>'<div class="entry"><div><b>'+safe(p.displayName)+'</b><small>'+safe(p.weight)+' · '+safe(p.acquisition)+' · '+p.gold+'g'+Object.entries(p.materials).map(([k,n])=>' · '+n+' '+safe(k)+' ('+fmt(s.materials[k]||0)+' owned)').join('')+'</small><small>'+safe(pilotEffectText(Slots.effects({gearCatalogId:p.id,level:0})))+'</small></div><button '+(pilotPaused()&&Slots.canAcquire(s,p.id)?'':'disabled')+' onclick="acquirePilot(\''+p.id+'\')">'+(p.acquisition==='Crafted'?'Craft':'Buy')+'</button></div>').join(''):'<small class="block">Locked</small>')+'</div>'}).join('')
}
function pilotDetail(i){
 const p=Slots.pilot(i),set=Slots.data.sets.find(x=>x.id===p.parentSet),j=s.items.indexOf(i),eq=s.equipped.includes(j);
 return '<div class="gear-title"><h3>'+safe(p.displayName)+' <span class="level">+'+i.level+'/'+p.cap+'</span></h3><small>Tier I · '+safe(p.weight)+' · '+safe(Slots.labels['armor-'+p.slot])+' · bounded pilot</small></div><div class="gear-progress">'+(i.level===p.cap?'Level MAX · no mastery':'<progress value="'+i.xp+'" max="'+Slots.xp(i.level)+'"></progress><small>'+fmt(i.xp)+' / '+fmt(Slots.xp(i.level))+' EXP</small>')+'</div><div class="ability"><h3>Equipment effects</h3><p>'+safe(pilotEffectText(Slots.effects(i)))+'</p><small>'+safe(set.displayName)+' · set membership only, no synergy active</small></div><div class="action-group"><button '+(pilotPaused()?'':'disabled')+' onclick="'+(eq?'unequipPilot':'equipPilot')+'('+j+')">'+(eq?'Unequip':'Equip')+'</button><button onclick="toggleLock()">'+(i.locked?'Unlock equipment':'Lock equipment')+'</button></div><div class="ability"><h3>Training</h3><small>Normal combat EXP, max +10. No SP, mastery, synthesis, evolution, refinement, or donor transfer.</small><div class="tabs">'+[1,5,'max'].map(n=>'<button '+(pilotPaused()&&s.powders&&i.level<p.cap?'':'disabled')+' onclick="powderPilot(\''+n+'\')">Use '+n+' powder</button>').join('')+'</div></div>'
}
