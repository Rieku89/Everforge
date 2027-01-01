'use strict';
const data=require('./armor-runtime-registry.json');
const typeNames={torso:'Torso',legs:'Legs',head:'Head',hands:'Hands',feet:'Feet'};
const labels={'weapon-primary':'Primary weapon','weapon-secondary':'Secondary weapon','armor-torso':'Torso','armor-legs':'Legs','armor-head':'Head','armor-hands':'Hands','armor-feet':'Feet','accessory-ring-1':'Ring I','accessory-ring-2':'Ring II','accessory-amulet':'Amulet','accessory-cloak':'Cloak','accessory-talisman':'Talisman','accessory-brooch':'Brooch'};
const whole=(n,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
function lifetime(s){return Math.max(s.prestige?.lifetime||0,Object.values(s.pilotWorld?.clearedThrough||{}).reduce((a,b)=>a+b,0))}
function defaults(){return {schema:1,nextId:1}}
function pilot(i){return i&&Object.hasOwn(data.pilots,i.gearCatalogId)?data.pilots[i.gearCatalogId]:null}
function isPilot(i){return !!pilot(i)}
function oldPart(i){return i.part||(/Tunic|Torso/.test(i.name)?'Torso':'Legs')}
function part(i){const p=pilot(i);return p?typeNames[p.slot]:oldPart(i)}
function slotFor(i){if(i.cat==='armor'){const p=pilot(i);if(p)return 'armor-'+p.slot;const a=oldPart(i);if(a==='Torso'||a==='Legs')return 'armor-'+a.toLowerCase();return null}if(i.cat==='accessory')return 'accessory-ring-1';return null}
function gate(s,id){const q=data.slots.find(x=>x.id===id);return !!q&&q.released&&q.gate!==null&&lifetime(s)>=q.gate}
function loadout(s,list){if(!Array.isArray(list)||!list.length||new Set(list).size!==list.length||list.some(j=>!whole(j,0,s.items.length-1))||s.items[list[0]].cat!=='weapon')throw Error('Invalid slot loadout');let weapons=0;const map={};for(const j of list){const i=s.items[j],id=i.cat==='weapon'?'weapon-'+(++weapons===1?'primary':weapons===2?'secondary':'invalid'):slotFor(i);if(!id||!Object.hasOwn(labels,id)||Object.hasOwn(map,id))throw Error('Duplicate or unsupported equipment slot');if(isPilot(i)&&!gate(s,id))throw Error('Pilot slot before actual lifetime gate');map[id]=j}return map}
function validate(s){
 const v=s.armorSlots;if(!v||v.schema!==1||!whole(v.nextId,1))throw Error('Invalid armor slot schema');
 let ids=new Set();
 for(const i of s.items){
  if(i.gearCatalogId===undefined){if(i.armorInstance!==undefined||i.slotType!==undefined||i.cat==='armor'&&!slotFor(i))throw Error('Unsupported legacy armor slot');continue}
  const p=pilot(i);
  if(!p||i.cat!=='armor'||i.name!==p.name||i.part!==typeNames[p.slot]||i.slotType!==p.slot||
    !whole(i.armorInstance,1,v.nextId-1)||ids.has(i.armorInstance)||!whole(i.level,0,p.cap)||i.grade!==0||i.sp!==0||
    !whole(i.xp,0,i.level===p.cap?0:xp(i.level)-1)||!i.stats||Array.isArray(i.stats)||Object.keys(i.stats).length||
    (i.natural!==undefined&&(!i.natural||Array.isArray(i.natural)||Object.keys(i.natural).length))||i.locked!==undefined&&typeof i.locked!=='boolean'||
    !gate(s,'armor-'+p.slot)||Object.keys(i).some(k=>!['name','cat','grade','level','xp','sp','stats','part','slotType','gearCatalogId','armorInstance','locked','natural'].includes(k)))throw Error('Invalid pilot armor record');
  ids.add(i.armorInstance);
 }
 loadout(s,s.equipped);
 if(s.presets!==undefined){if(!s.presets||typeof s.presets!=='object'||Array.isArray(s.presets))throw Error('Invalid preset map');for(const p of Object.values(s.presets)){if(!Array.isArray(p))throw Error('Invalid preset');if(p.length)loadout(s,p)}}
 return s
}
function install(s){if(s.armorSlots!==undefined||s.items.some(i=>i.gearCatalogId!==undefined||i.armorInstance!==undefined||i.slotType!==undefined))throw Error('New catalog records not supported in older alpha export');s.armorSlots=defaults();return s}
function xp(l){return Math.round(40*Math.pow(l+1,1.35))}
function canAcquire(s,id){const p=Object.hasOwn(data.pilots,id)?data.pilots[id]:null;return !!p&&gate(s,'armor-'+p.slot)&&s.gold>=p.gold&&Object.entries(p.materials).every(([k,n])=>(s.materials[k]||0)>=n)&&whole(s.armorSlots.nextId,1,Number.MAX_SAFE_INTEGER-1)}
function acquire(s,id){if(s.running||!canAcquire(s,id))throw Error('Pause and meet armor acquisition requirements');const p=data.pilots[id];s.gold-=p.gold;for(const [k,n] of Object.entries(p.materials))s.materials[k]-=n;const x={name:p.name,cat:'armor',grade:0,level:0,xp:0,sp:0,stats:{},part:typeNames[p.slot],slotType:p.slot,gearCatalogId:id,armorInstance:s.armorSlots.nextId++};s.items.push(x);return s.items.length-1}
function equip(s,j){const i=s.items[j],p=pilot(i);if(s.running||!p||!gate(s,'armor-'+p.slot))throw Error('Pause and unlock this slot');const id='armor-'+p.slot;s.equipped=s.equipped.filter(k=>slotFor(s.items[k])!==id);s.equipped.push(j);return loadout(s,s.equipped)}
function unequip(s,j){if(s.running||!isPilot(s.items[j])||!s.equipped.includes(j))throw Error('Pause and select equipped pilot armor');s.equipped=s.equipped.filter(k=>k!==j)}
function gain(i,n){const p=pilot(i);if(!p||!Number.isFinite(n)||n<=0||i.level>=p.cap)return;i.xp+=Math.floor(n);while(i.level<p.cap&&i.xp>=xp(i.level)){i.xp-=xp(i.level);i.level++}if(i.level===p.cap)i.xp=0}
function effects(i){const p=pilot(i);return p?Object.fromEntries(Object.entries(p.effects).map(([k,[base,step,div]])=>[k,base+step*Math.floor(i.level/div)])):{}}
function effect(s,k){return s.equipped.reduce((n,j)=>n+(effects(s.items[j])[k]||0),0)}
function membership(s){let map={};for(const j of s.equipped){const p=pilot(s.items[j]);if(p)(map[p.parentSet]||=[]).push(p.id)}return map}
function display(i){return pilot(i)?.displayName||i.name}
module.exports={data,labels,lifetime,defaults,pilot,isPilot,oldPart,part,slotFor,gate,loadout,validate,install,xp,canAcquire,acquire,equip,unequip,gain,effects,effect,membership,display}
