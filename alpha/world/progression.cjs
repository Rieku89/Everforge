'use strict';
// Alpha domain layer. No combat rewards, player stats, storage, UI or production code.
const {WORLD,biomes,getFloor,getMilestone}=require('./world.cjs');
const N=WORLD.floorsPerBiome;
const bounded=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const indexById=new Map(biomes.map((b,i)=>[b.id,i]));
const clone=s=>({...s,clearedThrough:{...s.clearedThrough},position:s.position?{...s.position}:null});
function fail(message){throw new RangeError(message)}
function cap(n){if(!bounded(n,1,WORLD.maxFloor))fail('Explicit playable content boundary required');return n}
function biomeIndex(id){if(!indexById.has(id))fail('Unknown biome');return indexById.get(id)}
function permitCount(lifetime){return lifetime===null?1:Math.min(10,Math.floor(lifetime/20)+1)}
function cleared(s,i){return s.clearedThrough[biomes[i].id]||0}
function unlocked(s,i){return i<permitCount(s.legacyLifetime)||(i>0&&cleared(s,i-1)===N)}
function frontier(s,i){const b=biomes[i];return Math.min(b.last,b.first+cleared(s,i))}
function assertWorld(s){
 if(!s||typeof s!=='object'||Array.isArray(s)||s.schema!==1||
    !(s.legacyLifetime===null||bounded(s.legacyLifetime,0,200))||
    !['legacy','expanded'].includes(s.route)||
    (s.route==='legacy'&&s.legacyLifetime===null)||
    !s.clearedThrough||typeof s.clearedThrough!=='object'||Array.isArray(s.clearedThrough))
   fail('Invalid expanded world state');
 for(const [id,n] of Object.entries(s.clearedThrough)){
  const i=biomeIndex(id);
  if(!bounded(n,1,N)||!unlocked(s,i))fail('Invalid or inaccessible biome progress');
 }
 if(s.position===null){if(s.route==='expanded')fail('Expanded route needs a position')}
 else{
  const p=s.position;
  if(!p||!bounded(p.floor,1,WORLD.maxFloor)||!['push','farm'].includes(p.mode))fail('Invalid position');
  const i=Math.floor((p.floor-1)/N),n=cleared(s,i),b=biomes[i];
  if(!unlocked(s,i))fail('Position in locked biome');
  if(p.mode==='push'&&(n===N||p.floor!==b.first+n))fail('Push must target its next uncleared floor');
  if(p.mode==='farm'&&p.floor>=b.first+n)fail('Cannot farm an uncleared expanded floor');
 }
 return s;
}
function createWorld(legacyLifetime=null){
 if(!(legacyLifetime===null||bounded(legacyLifetime,0,200)))fail('Invalid historical lifetime frontier');
 return {schema:1,legacyLifetime,route:legacyLifetime===null?'expanded':'legacy',
   clearedThrough:{},position:legacyLifetime===null?{floor:1,mode:'push'}:null};
}
function portals(s,availableThrough){
 assertWorld(s);cap(availableThrough);
 return biomes.map((b,i)=>({id:b.id,name:b.name,entry:b.first,
   access:unlocked(s,i),available:b.first<=availableThrough,
   legacyPermit:s.legacyLifetime!==null&&i<permitCount(s.legacyLifetime),
   clearedThrough:cleared(s,i),frontier:frontier(s,i),
   canTravel:unlocked(s,i)&&b.first<=availableThrough}));
}
function enterBiome(s,id,availableThrough){
 assertWorld(s);cap(availableThrough);
 const i=biomeIndex(id),b=biomes[i],n=cleared(s,i);
 if(!unlocked(s,i)||b.first>availableThrough)fail('Biome not unlocked or not playable');
 const next=clone(s);next.route='expanded';
 const f=frontier(s,i);
 if(f>availableThrough){
  if(n===0)fail('Biome not playable');
  next.position={floor:Math.min(b.first+n-1,availableThrough),mode:'farm'};
 }else next.position={floor:f,mode:n===N?'farm':'push'};
 return assertWorld(next);
}
function travel(s,f,mode,availableThrough){
 assertWorld(s);cap(availableThrough);
 if(!bounded(f,1,availableThrough)||!['farm','push'].includes(mode))fail('Unavailable floor or mode');
 const i=Math.floor((f-1)/N),b=biomes[i],n=cleared(s,i);
 if(!unlocked(s,i))fail('Biome locked');
 if(mode==='farm'&&f>=b.first+n)fail('Cannot farm an uncleared expanded floor');
 if(mode==='push'&&(n===N||f!==b.first+n))fail('Cannot skip an expanded floor');
 const next=clone(s);next.route='expanded';next.position={floor:f,mode};return assertWorld(next)
}
function returnLegacy(s){
 assertWorld(s);
 if(s.legacyLifetime===null)fail('No legacy expedition exists');
 const next=clone(s);next.route='legacy';return assertWorld(next)
}
// Internal, trusted combat-event boundary. Does not calculate or award loot.
// Returns a deterministic first-clear event only when a new clear is recorded.
function clearFloor(s,event,availableThrough){
 assertWorld(s);cap(availableThrough);
 if(s.route!=='expanded'||!event||!bounded(event.floor,1,availableThrough)||
    event.milestone!==getMilestone(event.floor))fail('Invalid combat completion event');
 const f=event.floor,i=Math.floor((f-1)/N),b=biomes[i],n=cleared(s,i);
 if(!unlocked(s,i))fail('Biome locked');
 if(f<b.first+n)return {state:s,firstClear:null,alreadyCleared:true};
 if(!s.position||s.position.mode!=='push'||s.position.floor!==f||f!==b.first+n)
   fail('Floor not the active push frontier');
 const next=clone(s);next.clearedThrough[b.id]=n+1;
 if(f<availableThrough&&f<WORLD.maxFloor){
  // Clearing a biome endpoint grants the next biome's portal, regardless of prestige.
  // Since progression within each biome can be grandfathered separately, an already
  // completed succeeding biome is entered in farm mode rather than re-cleared.
  const j=Math.floor(f/N);
  if(j===i)next.position={floor:f+1,mode:'push'};
  else {
   const target=frontier(next,j),done=cleared(next,j)===N;
   next.position=target<=availableThrough?{floor:target,mode:done?'farm':'push'}:
     {floor:Math.min(biomes[j].first+cleared(next,j)-1,availableThrough),mode:'farm'};
  }
 }else next.position={floor:f,mode:'farm'};
 const descriptor=getFloor(f);
 return {state:assertWorld(next),alreadyCleared:false,firstClear:Object.freeze({
  id:'expanded-floor-'+String(f).padStart(4,'0'),floor:f,biomeId:descriptor.biomeId,
  milestone:descriptor.milestone,isGuardian:['biome-guardian','realm-guardian'].includes(descriptor.milestone)
 })};
}
module.exports={createWorld,assertWorld,portals,enterBiome,travel,returnLegacy,clearFloor};
