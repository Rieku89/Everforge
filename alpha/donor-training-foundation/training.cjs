'use strict';
// Explicitly temporary queue unlock and bounded safety policy. No destructive action.
const attrs=Object.freeze(['Attack','Flame','Lightning','Chill','Beast','Smash','Cyclone','Exorcism']);
const modes=['combat','slot'];
const whole=(v,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
const idNum=id=>typeof id==='string'&&/^train-[1-9][0-9]*$/.test(id)?Number(id.slice(6)):NaN;
const idValid=id=>whole(idNum(id),1);
function defaults(){return {schema:1,allocation:{mode:'combat',share:80},nextId:1,queue:[],offline:false,activeId:null,fallback:null,stopReason:'Not started'};}
function validAllocation(a){return !!a&&modes.includes(a.mode)&&whole(a.share,0,100)}
function weight(a,count,isFighting,isPrimary){
 if(!validAllocation(a))throw Error('Invalid Weapon EXP allocation');
 if(count===1)return 1;
 if(count!==2)throw Error('Unsupported weapon count');
 return (a.mode==='combat'?isFighting:isPrimary)?a.share/100:(100-a.share)/100;
}
function objective(o){
 if(!o||!['level','rarity','attribute','yield'].includes(o.kind)||!whole(o.target,o.kind==='rarity'?1:1,o.kind==='level'?50:o.kind==='rarity'?8:1000000000))throw Error('Invalid training objective');
 if(o.kind==='attribute'&&!attrs.includes(o.attribute))throw Error('Invalid attribute objective');
 if(o.kind!=='attribute'&&o.attribute!==undefined)throw Error('Unexpected attribute');
 return o;
}
function getItem(s,id){return s.items.find(i=>i.trainingId===id)||null}
function index(s,id){return s.items.findIndex(i=>i.trainingId===id)}
function weaponIndices(s){return s.equipped.filter(j=>s.items[j]?.cat==='weapon')}
function ensureId(s,i){
 if(i.trainingId!==undefined){if(!idValid(i.trainingId))throw Error('Invalid training ID');return i.trainingId}
 const t=s.donorTraining;
 if(!whole(t.nextId,1,Number.MAX_SAFE_INTEGER-1))throw Error('Training IDs exhausted');
 i.trainingId='train-'+t.nextId++;return i.trainingId
}
function unlocked(s){
 // Actual expanded first-biome prefix OR original legacy actual lifetime, not just
 // grandfathered permits. No use of floor position or legacy access mapping.
 return (s.pilotWorld?.clearedThrough?.['r01-b01']||0)>=10||
 (s.alphaOrigin!==null&&s.alphaOrigin!==undefined&&(s.prestige?.lifetime||0)>=10);
}
function active(s){return !!s.donorTraining?.fallback}
function protectedId(s,id){
 if(!id)return false;const t=s.donorTraining;
 return !!t&&(t.queue.some(q=>q.id===id)||t.fallback?.primary===id||t.fallback?.secondary===id)
}
function validate(s){
 const t=s.donorTraining;
 if(!t||t.schema!==1||!validAllocation(t.allocation)||!whole(t.nextId,1)||!Array.isArray(t.queue)||typeof t.offline!=='boolean'||typeof t.stopReason!=='string'||t.stopReason.length>300)throw Error('Invalid donor training state');
 const ids=s.items.filter(i=>i.trainingId!==undefined);
 if(ids.some(i=>i.cat!=='weapon'||!idValid(i.trainingId)||idNum(i.trainingId)>=t.nextId)||new Set(ids.map(i=>i.trainingId)).size!==ids.length)throw Error('Invalid/duplicate training IDs');
 if(weaponIndices(s).length<1||weaponIndices(s).length>2)throw Error('Unsupported weapon loadout');
 if(t.queue.length&&!unlocked(s))throw Error('Training queue before unlock');
 if(new Set(t.queue.map(q=>q.id)).size!==t.queue.length)throw Error('Duplicate training queue items');
 for(const q of t.queue){
  if(!getItem(s,q.id)||!['pending','complete'].includes(q.status)||!whole(q.kills)||!whole(q.xp)||!whole(q.offlineXP)||q.offlineXP>q.xp)throw Error('Invalid queue entry');
  objective(q.objective)
 }
 if(t.fallback===null){if(t.activeId!==null)throw Error('Active donor has no fallback');return s}
 const f=t.fallback,p=index(s,f.primary),sec=f.secondary===null?-1:index(s,f.secondary),a=index(s,t.activeId),row=t.queue.find(q=>q.id===t.activeId);
 if(!unlocked(s)||p<0||f.secondary!==null&&(sec<0||sec===p)||!whole(f.secondaryPosition,0,s.equipped.length)||f.secondary===null&&f.secondaryPosition!==0||f.secondary!==null&&f.secondaryPosition<1||
 !['legacy','expanded'].includes(f.route)||f.route!==s.pilotWorld.route||f.floor!==s.floor||s.mode!=='farm'||!row||row.status!=='pending'||a<0||a===p||a===sec||
 s.items[a].locked||weaponIndices(s).length!==2||s.equipped[0]!==p||!s.equipped.includes(a)||s.equipped.includes(sec)||t.allocation.share===100||s.enemy?.weapon!==undefined&&s.enemy.weapon!==p)throw Error('Invalid active donor/fallback loadout');
 // Actual clear, not portal entry permit or historical expanded route.
 if(f.route==='legacy'){
  if(s.floor>s.cleared)throw Error('Queue may only farm an actually cleared floor')
 }else{const b='r'+String(Math.floor((s.floor-1)/1000)+1).padStart(2,'0')+'-b'+String(Math.floor(((s.floor-1)%1000)/200)+1).padStart(2,'0');if((s.pilotWorld.clearedThrough[b]||0)<((s.floor-1)%200)+1)throw Error('Queue may only farm an actually cleared floor')}
 return s;
}
function add(s,i,o){
 const t=s.donorTraining,j=s.items.indexOf(i);
 if(!unlocked(s)||active(s)||s.running||i?.cat!=='weapon'||j<0||s.equipped.includes(j)||i.locked)throw Error('Select an unlocked, unequipped weapon while paused');
 objective(o);const id=ensureId(s,i);
 if(t.queue.some(q=>q.id===id))throw Error('Already in queue');
 t.queue.push({id,objective:{...o},status:'pending',kills:0,xp:0,offlineXP:0});return id;
}
function remove(s,id){if(s.running||active(s))throw Error('Stop the queue first');const t=s.donorTraining,j=t.queue.findIndex(q=>q.id===id);if(j<0)throw Error('Unknown queue entry');t.queue.splice(j,1)}
function move(s,id,delta){if(s.running||active(s)||![-1,1].includes(delta))throw Error('Stop queue first');const a=s.donorTraining.queue,j=a.findIndex(q=>q.id===id),k=j+delta;if(j<0||k<0||k>=a.length)throw Error('Invalid queue position');[a[j],a[k]]=[a[k],a[j]]}
function value(i,o,yieldFn){objective(o);if(o.kind==='level')return i.level;if(o.kind==='rarity')return i.grade;if(o.kind==='attribute')return i.stats[o.attribute]||0;return yieldFn(i)}
function ready(i,q,yieldFn){return value(i,q.objective,yieldFn)>=q.objective.target}
function capacityReached(i){return i.level>=10+i.grade*5}
function setFallback(s){
 if(active(s)||!unlocked(s)||s.running||s.mode!=='farm'||s.donorTraining.allocation.share===100)throw Error('Pause on a cleared farming floor, with nonzero donor EXP');
 const w=weaponIndices(s),p=s.items[w[0]],v=w.length===2?s.items[w[1]]:null;
 s.donorTraining.fallback={primary:ensureId(s,p),secondary:v?ensureId(s,v):null,secondaryPosition:v?s.equipped.indexOf(w[1]):0,route:s.pilotWorld.route,floor:s.floor};
}
function equipDonor(s,id){
 const t=s.donorTraining,f=t.fallback,i=getItem(s,id),p=index(s,f.primary),j=index(s,id);
 if(!i||i.locked||j<0||p<0||id===f.primary||id===f.secondary)throw Error('Unsafe donor rotation');
 const rest=s.equipped.filter(k=>s.items[k].cat!=='weapon');s.equipped=[p,...rest,j];t.activeId=id;
}
function restore(s,reason){
 const t=s.donorTraining,f=t.fallback;
 if(f){
  const p=index(s,f.primary),sec=f.secondary===null?-1:index(s,f.secondary);
  if(p<0||f.secondary!==null&&sec<0)throw Error('Fallback item missing');
  const rest=s.equipped.filter(j=>s.items[j].cat!=='weapon');
  const next=[p,...rest];if(sec>=0)next.splice(Math.min(f.secondaryPosition,next.length),0,sec);
  s.equipped=next;
 }
 t.fallback=null;t.activeId=null;t.stopReason=reason;
}
function rotate(s,yieldFn){
 const t=s.donorTraining;
 if(!active(s))throw Error('No queue fallback');
 for(const q of t.queue){
  if(q.status==='complete')continue;
  const i=getItem(s,q.id);
  if(!i||i.locked||q.id===t.fallback.primary||q.id===t.fallback.secondary){restore(s,'Donor locked, missing or equipped in fallback.');return {status:'stopped'}}
  if(ready(i,q,yieldFn)){q.status='complete';continue}
  if(capacityReached(i)){restore(s,'Manual upgrade required: '+i.name.slice(0,170));return {status:'stopped'}}
  equipDonor(s,q.id);t.stopReason='Training';return {status:'training',id:q.id}
 }
 restore(s,'Queue complete');return {status:'complete'};
}
function award(s,i,xp,offline){
 if(!active(s)||i.trainingId!==s.donorTraining.activeId)return;
 const q=s.donorTraining.queue.find(q=>q.id===i.trainingId);
 if(!q||!whole(xp)||q.xp>Number.MAX_SAFE_INTEGER-xp||q.kills===Number.MAX_SAFE_INTEGER||offline&&q.offlineXP>Number.MAX_SAFE_INTEGER-xp)throw Error('Training analytics overflow');
 q.kills++;q.xp+=xp;if(offline)q.offlineXP+=xp;
}
module.exports={attrs,modes,defaults,validAllocation,weight,objective,getItem,index,weaponIndices,ensureId,unlocked,active,protectedId,validate,add,remove,move,value,ready,capacityReached,setFallback,equipDonor,restore,rotate,award};
