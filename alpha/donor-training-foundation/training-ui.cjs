let trainingDraftKind='level',trainingDraftTarget=5,trainingDraftAttr='Attack';
function allocationWeight(i){return Training.weight(s.donorTraining.allocation,weapons().length,i===activeWeapon(),i===weapons()[0])}
function allocationText(i){return Math.round(allocationWeight(i)*100)+'% Weapon EXP'}
function setAllocation(mode,share){
 if(share===''||share===null)return false;share=Number(share);if(s.running||Training.active(s)||!Training.validAllocation({mode,share}))return false;
 return checkpointChange(()=>{s.donorTraining.allocation={mode,share};clearRate()})
}
function allocationUI(){
 const a=s.donorTraining.allocation,disabled=s.running||Training.active(s);
 return '<div class="ability"><h3>Weapon EXP allocation</h3><small class="block">'+(weapons().length===1?'Single weapon receives 100%. Split applies with two weapons.':a.mode==='combat'?'Fighting / standby split':'Primary / secondary split')+'</small><div class="tabs">'+Training.modes.map(m=>'<button aria-pressed="'+(a.mode===m)+'" '+(disabled?'disabled':'')+' onclick="setAllocation(\''+m+'\','+a.share+')">'+(m==='combat'?'Combat roles':'Equipment slots')+'</button>').join('')+'</div><div class="tabs">'+[80,50,100,0].map(v=>'<button aria-pressed="'+(a.share===v)+'" '+(disabled?'disabled':'')+' onclick="setAllocation(\''+a.mode+'\','+v+')">'+v+'/'+(100-v)+'</button>').join('')+'</div><label class="block">Custom first share (%) <input aria-label="Custom Weapon EXP first share" type="number" min="0" max="100" step="1" value="'+a.share+'" '+(disabled?'disabled':'')+' onchange="setAllocation(\''+a.mode+'\',this.value)"></label>'+(Training.active(s)?'<p>Training '+safe(Training.getItem(s,s.donorTraining.activeId)?.name||'donor')+'</p><button onclick="stopTraining()">Stop queue and restore</button>':'')+'</div>'
}
function trainingYield(i){return Object.values(donorYield(JSON.parse(JSON.stringify(i)))).reduce((a,b)=>a+b,0)}
function trainingProtected(i){return Training.protectedId(s,i?.trainingId)}
function addTraining(){
 if(s.running||Training.active(s))return false;
 const i=s.items[s.selected],q={kind:trainingDraftKind,target:Number(trainingDraftTarget),...(trainingDraftKind==='attribute'?{attribute:trainingDraftAttr}:{})};
 // Do not use checkpointChange for expected validation failures; it pauses game with generic notice.
 try{Training.objective(q);if(!Training.unlocked(s)||!i||i.cat!=='weapon'||i.locked||s.equipped.includes(s.selected)||trainingProtected(i))throw Error('Select an unlocked unequipped weapon.')}
 catch(e){notice=e.message;render();return false}
 return checkpointChange(()=>Training.add(s,i,q))
}
function removeTraining(id){if(s.running||Training.active(s)||!s.donorTraining.queue.some(q=>q.id===id))return false;return checkpointChange(()=>Training.remove(s,id))}
function moveTraining(id,delta){if(s.running||Training.active(s))return false;const j=s.donorTraining.queue.findIndex(q=>q.id===id);if(j<0||j+delta<0||j+delta>=s.donorTraining.queue.length)return false;return checkpointChange(()=>Training.move(s,id,delta))}
function toggleTrainingOffline(){if(s.running||Training.active(s))return false;return checkpointChange(()=>{s.donorTraining.offline=!s.donorTraining.offline})}
function startTraining(){
 const t=s.donorTraining;
 if(s.running||Training.active(s)||!Training.unlocked(s)||s.mode!=='farm'||!actualFarmable(s.floor)||t.allocation.share===100||!t.queue.some(q=>q.status==='pending'))return false;
 return checkpointChange(()=>{
  Training.setFallback(s);resetEncounter();
  const result=Training.rotate(s,trainingYield);s.running=result.status==='training';s.hp=Math.min(s.hp,vit());clearRate();
 })
}
function finishTraining(reason,pause=true){
 if(!Training.active(s))return false;
 Training.restore(s,reason);if(pause)s.running=false;
 // Restore only between encounters or when explicitly stopped; discard unfinished enemy without rewards.
 resetEncounter();s.hp=Math.min(s.hp,vit());return true
}
function stopTraining(){
 if(!Training.active(s))return false;
 return checkpointChange(()=>finishTraining('Stopped by player'))
}
// Called inside the reward transaction after baseReward, i.e. after XP and loot, before next spawn.
function trainingAfterKill(){
 if(!Training.active(s))return false;
 const t=s.donorTraining,row=t.queue.find(q=>q.id===t.activeId),i=Training.getItem(s,t.activeId);
 if(!i||i.locked||!row||s.mode!=='farm'||!actualFarmable(s.floor)){finishTraining('Unsafe training state; fallback restored');return true}
 if(Training.ready(i,row,trainingYield)){row.status='complete';const r=Training.rotate(s,trainingYield);if(r.status!=='training')s.running=false;s.hp=Math.min(s.hp,vit());clearRate();return true}
 if(Training.capacityReached(i)){finishTraining('Manual upgrade required: '+i.name.slice(0,170));return true}
 return false
}
function trainingObjectiveName(o){return o.kind==='level'?'Level +'+o.target:o.kind==='rarity'?gradeNames[o.target]:o.kind==='attribute'?o.attribute+' '+o.target:'Crystal stat yield '+o.target}
function donorTrainingUI(i){
 const t=s.donorTraining,active=Training.active(s),disabled=active||s.running;
 if(!Training.unlocked(s))return '<div class="ability"><h3>Donor training</h3><small class="block">Temporary playtest unlock: defeat the first miniboss (floor 10).</small></div>';
 const canAdd=!disabled&&i.cat==='weapon'&&!i.locked&&!s.equipped.includes(s.items.indexOf(i))&&!trainingProtected(i);
 const canStart=!disabled&&s.mode==='farm'&&actualFarmable(s.floor)&&t.allocation.share<100&&t.queue.some(q=>q.status==='pending');
 const entry=t.queue.map((q,j)=>{
  const w=Training.getItem(s,q.id),v=Training.value(w,q.objective,trainingYield);
  return '<div class="entry"><div><b>'+safe(w.name)+'</b><small>'+safe(trainingObjectiveName(q.objective))+' · '+fmt(v)+'/'+fmt(q.objective.target)+' · '+(q.status==='complete'?'Complete':q.id===t.activeId?'Training':'Pending')+'</small><small>'+fmt(q.kills)+' kills · '+fmt(q.xp)+' Weapon EXP · '+fmt(q.offlineXP)+' offline</small></div><button aria-label="Move donor up" '+(disabled||j===0?'disabled':'')+' onclick="moveTraining(\''+q.id+'\',-1)">↑</button><button aria-label="Move donor down" '+(disabled||j===t.queue.length-1?'disabled':'')+' onclick="moveTraining(\''+q.id+'\',1)">↓</button><button '+(disabled?'disabled':'')+' onclick="removeTraining(\''+q.id+'\')">Remove</button></div>'
 }).join('');
 return '<div class="ability"><h3>Donor training trial</h3><small class="block">Cleared farming floors only. Primary fights; queue rotates standby weapons, never consumes or evolves. Stop to restore your loadout.</small><p>'+safe(t.stopReason)+'</p><button '+(disabled?'disabled':'')+' onclick="toggleTrainingOffline()">Offline training: '+(t.offline?'On':'Off')+'</button><button '+(canStart?'':'disabled')+' onclick="startTraining()">Start queue</button><button '+(active?'':'disabled')+' onclick="stopTraining()">Stop and restore</button>'+entry+(canAdd?'<div class="ability"><b>Add '+safe(i.name)+'</b><label class="block">Objective <select aria-label="Training objective" onchange="trainingDraftKind=this.value;trainingDraftTarget=this.value===\'rarity\'?1:this.value===\'yield\'?20:this.value===\'attribute\'?30:5;render()">'+['level','rarity','attribute','yield'].map(k=>'<option value="'+k+'" '+(k===trainingDraftKind?'selected':'')+'>'+({level:'Weapon level',rarity:'Rarity (manual evolution)',attribute:'Raw attribute',yield:'Crystal stat yield'})[k]+'</option>').join('')+'</select></label>'+(trainingDraftKind==='attribute'?'<label class="block">Attribute <select onchange="trainingDraftAttr=this.value">'+Training.attrs.map(k=>'<option '+(k===trainingDraftAttr?'selected':'')+'>'+k+'</option>').join('')+'</select></label>':'')+'<label class="block">Target '+(trainingDraftKind==='rarity'?'(1 = Uncommon, 8 = Deity)':'')+'<input aria-label="Training target" type="number" min="1" step="1" value="'+trainingDraftTarget+'" onchange="trainingDraftTarget=this.value"></label><button onclick="addTraining()">Add to queue</button></div>':'<small class="block">Pause and select an unlocked weapon in your bag to add it.</small>')+'</div>'
}
